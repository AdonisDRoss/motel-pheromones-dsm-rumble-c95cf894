// Arcade (single-player) ladder: pick a fighter, then beat every other fighter in roster order.
// Each fight happens at the next venue on the map, cycling through the venues.
import { BUILTIN_FIGHTERS, LOCKED_FIGHTERS } from "../components/game/CharacterSelect";
import { BOSS_FIGHTERS } from "./bosses";

// continues per arcade run: losing a fight offers CONTINUE (replays that fight) until these are used up
export const ARCADE_CONTINUES = 3;

// x / y are percentages across the Des Moines map art (top-left is 0, 0), measured from the painted map.
export const VENUES = [
  { id: "leftys", name: "Lefty's Live Music", stage: "leftys", x: 74, y: 45 },
  { id: "gym", name: "The Gym Ring", stage: "arena", x: 48, y: 41 },
  { id: "lmnop", name: "LMNOP (Clive)", stage: "lmnop", x: 13, y: 36 },
  { id: "coop", name: "Chicken Coop", stage: "coop", x: 92, y: 49 },
];

// the final fight: Halvorsen, on the Rider Way bridge. Beating him is what ends the run (the victory scene plays after it)
// and what unlocks him in the roster.
export const BOSS_OPPONENT = "Halvorsen";
export const BOSS_VENUE = { id: "bridge", name: "Rider Way Bridge", stage: "bridge", x: 67, y: 70 };

// every playable fighter except the player's own, in roster order; each fight takes the next venue. The boss comes last.
export function buildLadder(player) {
  // bosses are not regular ladder fights: they only come at the end (below)
  const fights = BUILTIN_FIGHTERS.filter((id) => id !== player && !LOCKED_FIGHTERS.has(id) && !BOSS_FIGHTERS.includes(id)).map((opponent, i) => ({
    opponent,
    venue: VENUES[i % VENUES.length],
  }));
  if (player !== BOSS_OPPONENT) {
    fights.push({ opponent: BOSS_OPPONENT, venue: BOSS_VENUE, boss: true });
  }
  return fights;
}

// venues drawn on the map but not in the ladder yet (their stages are still being built, so the ladder keeps cycling VENUES):
// Crestwood Studios is the Crestwood Baptist Church spot, 3717 Forest Avenue, on the east bank just south of the river;
// the pawn shop is in the south-side blocks at lower left
export const MAP_ONLY_VENUES = [
  { id: "crestwood", name: "Crestwood Studios", stage: "crestwood", x: 57, y: 52 },
  { id: "pawn", name: "The Pawn Shop", stage: "pawn", x: 26, y: 66 },
];

// every venue the map draws, the bridge included
export const MAP_VENUES = [...VENUES, ...MAP_ONLY_VENUES, BOSS_VENUE];
