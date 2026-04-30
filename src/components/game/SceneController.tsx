import { useState } from "react";
import { TitleScreen } from "./TitleScreen";
import { CharacterSelect } from "./CharacterSelect";
import { GameCanvas, Roster } from "./GameCanvas";
import { ControlsScreen } from "./ControlsScreen";

type Scene = "title" | "controls" | "select" | "fight";

export function SceneController() {
  const [scene, setScene] = useState<Scene>("title");
  const [p1, setP1] = useState<Roster>(["JT", "Hew", "Donny"]);
  const [p2, setP2] = useState<Roster>(["Bird", "Amber", "Stan Lee"]);

  if (scene === "title") {
    return (
      <TitleScreen
        onStart={() => setScene("select")}
        onControls={() => setScene("controls")}
      />
    );
  }
  if (scene === "controls") {
    return <ControlsScreen onBack={() => setScene("title")} />;
  }
  if (scene === "select") {
    return (
      <CharacterSelect
        onBack={() => setScene("title")}
        onConfirm={(a, b) => {
          setP1(a);
          setP2(b);
          setScene("fight");
        }}
      />
    );
  }
  return (
    <GameCanvas
      p1Roster={p1}
      p2Roster={p2}
      onExit={() => setScene("select")}
    />
  );
}