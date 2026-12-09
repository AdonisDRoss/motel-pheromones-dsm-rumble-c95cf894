import "./game/sprites/sheets";
import { startGamepads } from "./game/gamepad";
startGamepads();
import { createRoot } from "react-dom/client";
import { Game } from "./App";

createRoot(document.getElementById("root")).render(<Game />);
