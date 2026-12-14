// Arcade (single-player) ladder: pick a fighter, beat ARCADE_FIGHTS of the others in that fighter's own order, then the boss.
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

// regular fights before the boss
export const ARCADE_FIGHTS = 10;

// the playable roster: no locked fighters, no bosses (bosses only come at the end, below)
const LADDER_POOL = BUILTIN_FIGHTERS.filter((id) => !LOCKED_FIGHTERS.has(id) && !BOSS_FIGHTERS.includes(id));

// small seeded random number source (mulberry32), so the same name always gives the same numbers
function seededRandom(seed) {
  let s = 0;
  for (const ch of seed) s = (Math.imul(s, 31) + ch.charCodeAt(0)) | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// a Fisher-Yates shuffle seeded by the player's name: each fighter gets its own order, and it is the same every run
function orderFor(player, pool) {
  const rand = seededRandom(player);
  const order = [...pool];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// the player's path: ARCADE_FIGHTS fights against other playable fighters in that player's order, each at the next venue,
// then the boss. Every playable fighter is on at least one other fighter's path (checked when these orders were set).
export function buildLadder(player) {
  const pool = LADDER_POOL.filter((id) => id !== player);
  const fights = orderFor(player, pool).slice(0, ARCADE_FIGHTS).map((opponent, i) => ({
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
