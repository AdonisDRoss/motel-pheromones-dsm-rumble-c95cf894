import { useState } from "react";
import { CharacterSelect } from "./CharacterSelect";
import { ControlsScreen } from "./ControlsScreen";
import { GameCanvas } from "./GameCanvas";
import { TitleScreen } from "./TitleScreen";

export function SceneController() {
  const [scene, setScene] = useState("title");
  const [mode, setMode] = useState("3v3");
  const [p1, setP1] = useState(["JT", "Hew", "Donny"]);
  const [p2, setP2] = useState(["Bird", "Amber", "Stan Lee"]);
  return scene === "title" ? <TitleScreen onStart={(m) => {
      setMode(m);
      setScene("select");
    }} onControls={() => setScene("controls")} /> : scene === "controls" ? <ControlsScreen onBack={() => setScene("title")} /> : scene === "select" ? <CharacterSelect mode={mode === "training" ? "1v1" : mode} training={mode === "training"} onBack={() => setScene("title")} onConfirm={(a, b) => {
      setP1(a);
      setP2(b);
      setScene("fight");
    }} /> : <GameCanvas p1Roster={p1} p2Roster={p2} training={mode === "training"} onExit={() => setScene("select")} />;
}
