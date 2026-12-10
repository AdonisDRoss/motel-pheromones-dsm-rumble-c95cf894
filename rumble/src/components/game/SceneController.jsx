import { useEffect, useState } from "react";
import { playMusic } from "../../game/audio/music";
import { getHost, hasStreamGuest, hostScene, hostStreamCanvas, stopHost } from "../../game/net";
import { CharacterSelect } from "./CharacterSelect";
import { ControlsScreen } from "./ControlsScreen";
import { GameCanvas } from "./GameCanvas";
import { HostLobby, JoinScreen, WaitForGuest } from "./Multiplayer";
import { OptionsScreen } from "./OptionsScreen";
import { StageSelect } from "./StageSelect";
import { TitleScreen } from "./TitleScreen";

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
  // title theme everywhere outside a fight; the stage starts its own track
  useEffect(() => {
    if (scene !== "fight") {
      playMusic("title");
    }
  }, [scene]);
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
  }, [scene, mode, stageId]);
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
      }} onControls={() => setScene("controls")} onOptions={() => setScene("options")} />;
  }
  if (scene === "options") {
    return <OptionsScreen onBack={() => setScene("title")} />;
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
          setScene("stage");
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
        setScene("fight");
      }} />;
  }
  return <GameCanvas p1Roster={p1} p2Roster={p2} stageId={stageId} training={mode === "training"} spectate={spectate} aiOpponent={!versus} onExit={() => setScene("select")} />;
}
