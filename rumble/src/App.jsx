import { useEffect } from "react";
import { SceneController } from "./components/game/SceneController";
import { GAME_CSS } from "./styles/gameCss";

export function Game() {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Bangers&family=Special+Elite&display=swap";
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
  return <div className="mpr-root bg-night" style={{ minHeight: "100%" }}>
    <style>
      {GAME_CSS}
    </style>
    <SceneController />
  </div>;
}
