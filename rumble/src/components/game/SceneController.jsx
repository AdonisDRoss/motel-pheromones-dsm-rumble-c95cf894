import { useEffect, useState } from "react";
import { playMusic } from "../../game/audio/music";
import { CharacterSelect } from "./CharacterSelect";
import { ControlsScreen } from "./ControlsScreen";
import { GameCanvas } from "./GameCanvas";
import { OptionsScreen } from "./OptionsScreen";
import { StageSelect } from "./StageSelect";
import { TitleScreen } from "./TitleScreen";

export function SceneController() {
  const [scene, setScene] = useState("title");
  const [mode, setMode] = useState("3v3");
  const [spectate, setSpectate] = useState(false);
  const [p1, setP1] = useState(["JT", "Hew", "Donny"]);
  const [p2, setP2] = useState(["Bird", "Amber", "Stan Lee"]);
  const [stageId, setStageId] = useState("leftys");
  // title theme everywhere outside a fight; the stage starts its own track
  useEffect(() => {
    if (scene !== "fight") {
      playMusic("title");
    }
  }, [scene]);
  return scene === "title" ? <TitleScreen onStart={(m, watch = false) => {
      setMode(m);
      setSpectate(watch);
      setScene("select");
    }} onControls={() => setScene("controls")} onOptions={() => setScene("options")} /> : scene === "options" ? <OptionsScreen onBack={() => setScene("title")} /> : scene === "controls" ? <ControlsScreen onBack={() => setScene("title")} /> : scene === "select" ? <CharacterSelect mode={mode === "training" ? "1v1" : mode} training={mode === "training"} spectate={spectate} onBack={() => setScene("title")} onConfirm={(a, b) => {
      setP1(a);
      setP2(b);
      setScene("stage");
    }} /> : scene === "stage" ? <StageSelect initial={stageId} onBack={() => setScene("select")} onConfirm={(id) => {
      setStageId(id);
      setScene("fight");
    }} /> : <GameCanvas p1Roster={p1} p2Roster={p2} stageId={stageId} training={mode === "training"} spectate={spectate} onExit={() => setScene("select")} />;
}
