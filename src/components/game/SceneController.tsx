import { useState } from "react";
import { TitleScreen } from "./TitleScreen";
import { CharacterSelect } from "./CharacterSelect";
import { GameCanvas, Roster } from "./GameCanvas";

type Scene = "title" | "select" | "fight";

export function SceneController() {
  const [scene, setScene] = useState<Scene>("title");
  const [p1, setP1] = useState<Roster>(["JT", "Hew", "Donny"]);
  const [p2, setP2] = useState<Roster>(["Bird", "Amber", "Stan Lee"]);

  if (scene === "title") {
    return <TitleScreen onStart={() => setScene("select")} />;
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