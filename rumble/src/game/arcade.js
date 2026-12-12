// Arcade (single-player) ladder: pick a fighter, then beat every other fighter in roster order.
// Each fight happens at the next venue on the map, cycling through the venues.
import { BUILTIN_FIGHTERS, LOCKED_FIGHTERS } from "../components/game/CharacterSelect";

// continues per arcade run: losing a fight offers CONTINUE (replays that fight) until these are used up
export const ARCADE_CONTINUES = 3;

// x / y are percentages across the Des Moines map art (top-left is 0, 0), measured from the painted map.
export const VENUES = [
  { id: "leftys", name: "Lefty's Live Music", stage: "leftys", x: 74, y: 45 },
  { id: "gym", name: "The Gym Ring", stage: "arena", x: 48, y: 41 },
  { id: "lmnop", name: "LMNOP (Clive)", stage: "lmnop", x: 13, y: 36 },
  { id: "coop", name: "Chicken Coop", stage: "coop", x: 92, y: 49 },
];

// every playable fighter except the player's own, in roster order; each fight takes the next venue
export function buildLadder(player) {
  return BUILTIN_FIGHTERS.filter((id) => id !== player && !LOCKED_FIGHTERS.has(id)).map((opponent, i) => ({
    opponent,
    venue: VENUES[i % VENUES.length],
  }));
}
