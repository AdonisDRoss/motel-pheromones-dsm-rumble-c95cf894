// Arcade (single-player) ladder: pick a fighter, then beat every other fighter in roster order.
// Each fight happens at the next venue on the map, cycling through the venues.
import { BUILTIN_FIGHTERS, LOCKED_FIGHTERS } from "../components/game/CharacterSelect";

// x / y are percentages across the Des Moines map (top-left is 0, 0). Positions are placeholders until the map art lands.
export const VENUES = [
  { id: "leftys", name: "Lefty's Live Music", stage: "leftys", x: 56, y: 62 },
  { id: "gym", name: "The Gym Ring", stage: "arena", x: 34, y: 46 },
  { id: "lmnop", name: "LMNOP (Clive)", stage: "lmnop", x: 13, y: 30 },
  { id: "coop", name: "Chicken Coop", stage: "coop", x: 80, y: 54 },
];

// every playable fighter except the player's own, in roster order; each fight takes the next venue
export function buildLadder(player) {
  return BUILTIN_FIGHTERS.filter((id) => id !== player && !LOCKED_FIGHTERS.has(id)).map((opponent, i) => ({
    opponent,
    venue: VENUES[i % VENUES.length],
  }));
}
