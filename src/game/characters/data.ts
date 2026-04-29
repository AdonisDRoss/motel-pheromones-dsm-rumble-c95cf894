// Reusable fighter data for cards: select screen, versus, story intros, pause menu.
import jtPortrait from "@/assets/characters/jt-portrait.png";

export type PowerUpType = "Rage" | "Groove" | "Charge" | "Queso";

export interface ComboCommand {
  name: string;
  inputs: string; // e.g. "→ → X"
  button?: "X" | "Y" | "A" | "B";
}

export interface FighterStats {
  power: number;     // 1-10
  speed: number;
  defense: number;
  technique: number;
  range: number;
}

export interface FighterCardData {
  id: string;        // matches FighterId in the engine
  name: string;
  title: string;     // "The Drummer"
  faction: string;
  powerUp: PowerUpType;
  passive: { name: string; description: string };
  bio: string;
  quote: string;
  weapon?: string;
  combos: ComboCommand[];
  stats: FighterStats;
  portrait: string;
  // Theme (HSL strings, no hsl() wrapper) for the card accent.
  theme: { primary: string; secondary: string; accent: string };
}

export const FIGHTERS: Record<string, FighterCardData> = {
  JT: {
    id: "JT",
    name: "JT",
    title: "The Drummer",
    faction: "Motel Pheromones",
    powerUp: "Rage",
    passive: {
      name: "Lefty's Block",
      description:
        "Perfect blocks fill Groove faster and reduce incoming damage briefly.",
    },
    bio: "Once the heartbeat of Motel Pheromones, JT rules the chaos with rhythm and riot. His drums aren't just beats — they're weapons. Every hit shakes the floor, every fill fuels the fight.",
    quote: "Locked in. Let's rumble.",
    weapon: "Drumsticks",
    combos: [
      { name: "Light Attack", inputs: "→ → X", button: "X" },
      { name: "Heavy Attack", inputs: "↓ ↗ Y", button: "Y" },
      { name: "Kick", inputs: "↓ ↘ B", button: "B" },
      { name: "Snare Tap", inputs: "→ ↘ ↓ X", button: "X" },
      { name: "Cymbal Crash", inputs: "↓ ↘ → Y", button: "Y" },
      { name: "Drum Roll", inputs: "Hold X", button: "X" },
      { name: "Power Chord Slash", inputs: "→ ↓ ↘ + Y", button: "Y" },
      { name: "Mic Scream", inputs: "→ ← → + B", button: "B" },
      { name: "Stage Dive (Air)", inputs: "↓ ↘ → A", button: "A" },
      { name: "Encore Riot (Dash)", inputs: "Dash → → + Y", button: "Y" },
      { name: "Ultimate: See The Light", inputs: "↓ ↙ ← + B (Hold)", button: "B" },
    ],
    stats: { power: 8, speed: 6, defense: 7, technique: 7, range: 5 },
    portrait: jtPortrait,
    theme: {
      primary: "330 95% 58%",     // hot pink
      secondary: "280 75% 55%",   // purple
      accent: "90 80% 55%",       // acid green
    },
  },
};

export function getFighter(id: string): FighterCardData | undefined {
  return FIGHTERS[id];
}

export function listFighters(): FighterCardData[] {
  return Object.values(FIGHTERS);
}