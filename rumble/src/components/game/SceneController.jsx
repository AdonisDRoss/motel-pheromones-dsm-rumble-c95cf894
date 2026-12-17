import { useEffect, useState } from "react";
import { playMusic } from "../../game/audio/music";
import { getHost, hasStreamGuest, hostScene, hostStreamCanvas, stopHost } from "../../game/net";
import { CharacterSelect } from "./CharacterSelect";
import { GauntletRound, GauntletLose, GauntletWin } from "./GauntletScreens";
import { ArcadeMap } from "./ArcadeMap";
import { ARCADE_CONTINUES, BOSS_OPPONENT, buildLadder } from "../../game/arcade";
import { markBossBeaten } from "../../game/bosses";
import { GAUNTLET_FIGHTER, GAUNTLET_ROUNDS, GAUNTLET_STAGE, isBossRound, markGauntletWon, roundNames, roundRoster } from "../../game/gauntlet";
import { ContinueScreen } from "./ContinueScreen";
import { InviteScene } from "./InviteScene";
import { ControlsScreen } from "./ControlsScreen";
import { GameCanvas } from "./GameCanvas";
import { HostLobby, JoinScreen, WaitForGuest } from "./Multiplayer";
import { OptionsScreen } from "./OptionsScreen";
import { StageSelect } from "./StageSelect";
import { VersusIntro } from "./VersusIntro";
import { TitleScreen } from "./TitleScreen";
import { VictoryScene } from "./VictoryScene";
import { VictoryPicker } from "./VictoryPicker"; // TEST ONLY: remove with VictoryPicker.jsx

export function SceneController() {
  const [scene, setScene] = useState("title");
  const [mode, setMode] = useState("3v3");
  const [spectate, setSpectate] = useState(false);
  // versus: a second human is P2 (same screen, a phone controller or an online player)
  const [versus, setVersus] = useState(false);
  // online: P2 is playing on their own phone from a video stream and picks on their device
  const [online, setOnline] = useState(false);
  const [p1, setP1] = useState(["JT", "Hew", "Donny"]);
  const [p2, setP2] = useState(["Jackson", "Amber", "Johnny"]);
  const [stageId, setStageId] = useState("leftys");
  // single-player arcade run: the player's fighter, the position on the ladder, and how the last fight ended
  const [arcade, setArcade] = useState(null);
  // the gauntlet run: the fighter (the player's, or a CPU's when spectating), the round number, the names of its fighters in fight order, who beat the player (set on a loss), and whether it is spectated
  const [gauntlet, setGauntlet] = useState(null);
  // the gauntlet opened from the spectate menu: the CPU plays the fighter picked on character select
  const [gauntletPick, setGauntletPick] = useState(false);
  const gauntletStart = (player, watch) => setGauntlet({ player, watch, round: 1, names: roundNames(1), beatenBy: null });
  const gauntletNext = () => setGauntlet((g) => ({ ...g, round: g.round + 1, names: roundNames(g.round + 1), beatenBy: null }));
  // the last fight (the boss) is won: the screen fades to black before the victory scene
  const [clearing, setClearing] = useState(false);
  // TEST ONLY: the fighter whose victory scene is being watched from the options screen (null during a real run)
  const [victoryTest, setVictoryTest] = useState(null);
  // the versus intro (stage preview, VS, taunts) plays between picking and the round
  const [introOn, setIntroOn] = useState(false);
  const startFight = () => {
    setIntroOn(true);
    setScene("fight");
  };
  const arcadeLadder = arcade ? buildLadder(arcade.player) : [];
  const arcadeVenue = arcade && arcadeLadder[arcade.index] ? arcadeLadder[arcade.index].venue : null;
  // title theme everywhere outside a fight; the stage starts its own track
  useEffect(() => {
    // a spectated gauntlet plays its own track from the round card to the end; a player's fight plays its stage track
    if (gauntlet?.watch && scene.startsWith("gauntlet") && scene !== "gauntletSelect") {
      playMusic("gauntlet");
    } else if (scene !== "fight" && scene !== "gauntletFight") {
      playMusic("title");
    }
  }, [scene, gauntlet?.watch]);
  // keep room guests in step with the host's screen, and stream the fight canvas
  useEffect(() => {
    if (!getHost()) {
      return;
    }
    if (scene === "fight") {
      hostScene("fight", { mode, stage: stageId });
      const t = setTimeout(() => hostStreamCanvas(document.querySelector("canvas.game-canvas")), 120);
      return () => clearTimeout(t);
    }
    // the online player keeps their own fighter select open until they lock in
    hostScene(scene === "select" || scene === "wait" ? "select" : scene === "stage" ? "wait" : "lobby", { mode, fresh: scene === "select" });
  }, [scene, mode, stageId, introOn]);
  const toTitle = () => {
    stopHost();
    setVersus(false);
    setOnline(false);
    setScene("title");
  };
  // leaving the fighter select goes back to the room lobby while hosting
  const backFromSelect = () => (getHost() ? setScene("host") : toTitle());
  if (scene === "title") {
    return <TitleScreen onStart={(m, watch = false) => {
        stopHost();
        setVersus(false);
        setOnline(false);
        setMode(m);
        setSpectate(watch);
        setScene("select");
      }} onMulti={(kind) => {
        setSpectate(false);
        setOnline(false);
        if (kind === "local3v3" || kind === "local1v1") {
          stopHost();
          setVersus(true);
          setMode(kind === "local3v3" ? "3v3" : "1v1");
          setScene("select");
        } else {
          setScene(kind);
        }
      }} onGauntlet={(watch = false) => {
        stopHost();
        setVersus(false);
        setOnline(false);
        setGauntletPick(watch);
        setGauntlet(null);
        setScene("gauntletSelect");
      }} onArcade={() => {
        stopHost();
        setVersus(false);
        setOnline(false);
        setArcade(null);
        setScene("arcadeSelect");
      }} onControls={() => setScene("controls")} onOptions={() => setScene("options")} />;
  }
  if (scene === "arcadeSelect") {
    return <CharacterSelect mode="1v1" solo onBack={() => setScene("title")} onConfirm={(picked) => {
        setArcade({ player: picked[0], index: 0, status: "map", continues: ARCADE_CONTINUES });
        setScene("arcadeInvite");
      }} />;
  }
  // the arcade invite plays once per run, after character select, and then the map opens
  if (scene === "arcadeInvite") {
    return <InviteScene onDone={() => setScene("arcadeMap")} />;
  }
  if (scene === "arcadeMap" && arcade && arcade.status === "lose") {
    // a lost fight: CONTINUE replays the same fight (ARCADE_CONTINUES per run); TITLE, or the countdown running out, ends the run
    const foe = arcadeLadder[arcade.index];
    return <ContinueScreen opponent={foe.opponent} venueName={foe.venue.name} continuesLeft={arcade.continues} onContinue={() => {
        setArcade((a) => ({ ...a, status: "map", continues: a.continues - 1 }));
        startFight();
      }} onTitle={() => {
        setArcade(null);
        setScene("title");
      }} />;
  }
  if (scene === "arcadeMap" && arcade) {
    return <ArcadeMap player={arcade.player} ladder={arcadeLadder} index={arcade.index} status={arcade.status} onFight={() => {
        setArcade((a) => ({ ...a, status: "map" }));
        startFight();
      }} onQuit={() => {
        setArcade(null);
        setScene("title");
      }} />;
  }
  // gauntlet: pick a fighter, then ten rounds of ninjas (round r has r of them). The final fight is the White Ninja
  if (scene === "gauntletSelect") {
    return <CharacterSelect mode="1v1" solo opponent={GAUNTLET_FIGHTER} onBack={() => setScene("title")} onConfirm={(picked) => {
        gauntletStart(picked[0], gauntletPick);
        setScene("gauntletRound");
      }} />;
  }
  if (scene === "gauntletRound" && gauntlet) {
    const roster = roundRoster(gauntlet.round);
    return <GauntletRound round={gauntlet.round} fighters={roster.length} boss={isBossRound(gauntlet.round)} names={gauntlet.names} watch={gauntlet.watch} onFight={() => setScene("gauntletFight")} />;
  }
  if (scene === "gauntletFight" && gauntlet) {
    // a round is one match: its fighters tag in one after another, and the round is won when the last one falls
    return <GameCanvas key={`gauntlet-${gauntlet.round}`} p1Roster={[gauntlet.player]} p2Roster={roundRoster(gauntlet.round)} p2Names={gauntlet.names} roundsToWin={1} untimed stageId={GAUNTLET_STAGE} training={false} spectate={gauntlet.watch} aiOpponent music={gauntlet.watch ? "gauntlet" : undefined} gauntletTier={gauntlet.round - 1} onExit={() => {
        setGauntlet(null);
        setScene("title");
      }} onMatchEnd={(side, beatenBy) => {
        if (side !== "P1") {
          setGauntlet((g) => ({ ...g, beatenBy }));
          setScene("gauntletLose");
        } else if (gauntlet.round < GAUNTLET_ROUNDS) {
          gauntletNext();
          setScene("gauntletRound");
        } else {
          if (!gauntlet.watch) {
            markGauntletWon();
          }
          setScene("gauntletWin");
        }
      }} />;
  }
  if (scene === "gauntletLose" && gauntlet) {
    const roster = roundRoster(gauntlet.round);
    return <GauntletLose round={gauntlet.round} fighters={roster.length} boss={isBossRound(gauntlet.round)} beatenBy={gauntlet.beatenBy} watch={gauntlet.watch} onRestart={() => {
        gauntletStart(gauntlet.player, gauntlet.watch);
        setScene("gauntletRound");
      }} onMainMenu={() => {
        setGauntlet(null);
        setScene("title");
      }} onCharacterSelect={() => {
        setGauntlet(null);
        setScene("gauntletSelect");
      }} />;
  }
  if (scene === "gauntletWin") {
    return <GauntletWin watch={!!gauntlet?.watch} onDone={() => {
        setGauntlet(null);
        setScene("title");
      }} />;
  }
  if (scene === "options") {
    return <OptionsScreen onBack={() => setScene("title")} onVictoryTest={() => setScene("victoryPicker")} />;
  }
  if (scene === "victoryPicker") {
    // TEST ONLY: pick a victory scene to watch (see VictoryPicker.jsx)
    return <VictoryPicker onBack={() => setScene("options")} onPick={(id) => {
        setVictoryTest(id);
        setScene("victory");
      }} />;
  }
  if (scene === "controls") {
    return <ControlsScreen onBack={() => setScene("title")} />;
  }
  if (scene === "host") {
    return <HostLobby onBack={toTitle} onStart={(m) => {
        setMode(m);
        setVersus(true);
        setOnline(hasStreamGuest());
        setScene("select");
      }} />;
  }
  if (scene === "join") {
    return <JoinScreen onBack={() => setScene("title")} />;
  }
  if (scene === "select") {
    return <CharacterSelect key={online ? "solo" : "both"} mode={mode === "training" ? "1v1" : mode} training={mode === "training"} spectate={spectate} solo={online} onBack={backFromSelect} onConfirm={(a, b) => {
        setP1(a);
        if (online) {
          setScene("wait");
        } else {
          setP2(b);
          if (mode === "training") {
            // training has no stage picker: it always runs in the dojo
            setStageId("dojo");
            startFight();
          } else {
            setScene("stage");
          }
        }
      }} />;
  }
  if (scene === "wait") {
    return <WaitForGuest onBack={() => setScene("host")} onRoster={(ids) => {
        setP2(ids);
        setScene("stage");
      }} />;
  }
  if (scene === "stage") {
    return <StageSelect initial={stageId} onBack={() => setScene("select")} onConfirm={(id) => {
        setStageId(id);
        startFight();
      }} />;
  }
  if (scene === "fight" && introOn) {
    // every mode goes through the intro: arcade fights the next opponent at the next venue
    const inArcade = !!(arcade && arcadeVenue);
    return <VersusIntro p1={inArcade ? arcade.player : p1[0]} p2={inArcade ? arcadeLadder[arcade.index].opponent : p2[0]} stageId={inArcade ? arcadeVenue.stage : stageId} onDone={() => setIntroOn(false)} />;
  }
  if (scene === "victory" && (arcade || victoryTest)) {
    // the arcade ending: the winner's room fades up while the title theme plays (the music effect above starts it).
    // A test preview (victoryTest) goes back to the picker instead of the title.
    return <VictoryScene player={arcade ? arcade.player : victoryTest} doneLabel={victoryTest ? "BACK TO PICKER" : "BACK TO TITLE"} onDone={() => {
        if (victoryTest) {
          setVictoryTest(null);
          setScene("victoryPicker");
          return;
        }
        setArcade(null);
        setClearing(false);
        setScene("title");
      }} />;
  }
  if (arcade && arcadeVenue) {
    // each arcade fight: the player's fighter against the next opponent, at the next venue
    return <>
      <GameCanvas key={`arcade-${arcade.index}`} p1Roster={[arcade.player]} p2Roster={[arcadeLadder[arcade.index].opponent]} stageId={arcadeVenue.stage} training={false} spectate={false} aiOpponent onExit={() => {
          setArcade(null);
          setScene("title");
        }} onMatchEnd={(side) => {
          if (side === "P1" && arcadeLadder[arcade.index].opponent === BOSS_OPPONENT) {
            markBossBeaten(BOSS_OPPONENT);
          }
          if (side === "P1" && arcadeLadder[arcade.index].secret) {
            markBossBeaten(arcadeLadder[arcade.index].opponent); // a hidden fight beaten: Don Yeti's win joins the Stadium to the stage picker
          }
          setArcade((a) => {
            if (side === "P1") {
              const next = a.index + 1;
              return { ...a, index: next, status: next >= buildLadder(a.player).length ? "clear" : "win" };
            }
            return { ...a, status: "lose" };
          });
          if (side === "P1" && arcade.index + 1 >= arcadeLadder.length) {
            // the boss was the last fight: fade to black, then the victory scene
            setClearing(true);
            setTimeout(() => setScene("victory"), 1100);
          } else {
            setScene("arcadeMap");
          }
        }} />
      {clearing && <div className="fixed inset-0 z-50 bg-black pointer-events-none" style={{ animation: "mpr-fade-to-black 1s ease-in forwards" }} />}
    </>;
  }
  return <GameCanvas p1Roster={p1} p2Roster={p2} stageId={stageId} training={mode === "training"} spectate={spectate} aiOpponent={!versus} onExit={() => setScene("select")} />;
}
