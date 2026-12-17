// Arcade (single-player) ladder: pick a fighter, beat ARCADE_FIGHTS of the others in that fighter's own order, then the boss.
// Each fight happens at the opponent's own venue (FIGHTER_VENUE, below), so the fighter you face brings their level with them.
import { BUILTIN_FIGHTERS, LOCKED_FIGHTERS } from "../components/game/CharacterSelect";
import { BOSS_FIGHTERS } from "./bosses";
import { GAUNTLET_FIGHTER } from "./gauntlet";

// continues per arcade run: losing a fight offers CONTINUE (replays that fight) until these are used up
export const ARCADE_CONTINUES = 3;

// x / y are percentages across the Des Moines map art (top-left is 0, 0), measured from the painted map.
export const VENUES = [
  { id: "leftys", name: "Lefty's Live Music", stage: "leftys", x: 74, y: 45 },
  { id: "gym", name: "The Gym Ring", stage: "arena", x: 48, y: 41 },
  { id: "lmnop", name: "LMNOP (Clive)", stage: "lmnop", x: 13, y: 36 },
  { id: "coop", name: "Chicken Coop", stage: "coop", x: 92, y: 49 },
  // Crestwood Studios is the Crestwood Baptist Church spot, 3717 Forest Avenue, on the east bank just south of the river
  { id: "crestwood", name: "Crestwood Studios", stage: "crestwood", x: 57, y: 52 },
  // the pawn shop is in the south-side blocks at lower left
  { id: "pawn", name: "The Pawn Shop", stage: "pawn-shop", x: 26, y: 66 },
  // the train on the rail line along the bottom of the map
  { id: "train", name: "Downtown Train", stage: "train", x: 78, y: 92 },
  // best-guess spots on the map art (move them here if they should sit elsewhere)
  { id: "skywalk", name: "Des Moines Skywalk", stage: "skywalk", x: 58, y: 30 },
  { id: "cum", name: "Cum and Stay", stage: "cum-and-stay", x: 86, y: 26 },
  { id: "basement", name: "House Party", stage: "basement", x: 22, y: 27 },
  { id: "dojo", name: "The Dojo", stage: "dojo", x: 10, y: 52 },
  { id: "bar", name: "Lefty's Inside", stage: "indoor-bar", x: 78, y: 36 },
  // Trent's level (added last so the ladder order above stays the same). Best-guess pin on the map art.
  { id: "rooftop", name: "The Rooftop", stage: "rooftop", x: 86, y: 62 },
  // Sam's gig (added last, so the ladder order above stays the same). Best-guess pin on the map art (move it if it should sit elsewhere)
  { id: "boggs", name: "The Tavern", stage: "boggs-tavern", x: 40, y: 58 },
];

// drawn on the map but not in the ladder: their stages are not in the stage list yet (no thumbnail), so selectStage
// would fall back to the first stage. Crestwood's outside is the church lot beside the studio; Lefty's alley is the street by the bar's left door.
// The riverboat is J.E.D.'s level: it sits on the river as a pin only, so the ladder's venues stay as they are.
export const MAP_ONLY_VENUES = [
  { id: "crestwood-outside", name: "Crestwood Outside", stage: "crestwood-outside", x: 54, y: 56 },
  { id: "alley", name: "Lefty's Alley", stage: "lefty-alley", x: 66, y: 48 },
  { id: "riverboat", name: "The Riverboat", stage: "riverboat", x: 60, y: 63 },
];

// the final fight: Halvorsen, on the Rider Way bridge. Beating him is what ends the run (the victory scene plays after it)
// and what unlocks him in the roster.
export const BOSS_OPPONENT = "Halvorsen";
// the secret 12th fight: after Halvorsen is beaten, Don Yeti steps up at the Stadium (the pin sits at the arena on the map). The map hides
// it, and the fight count, until then. Don Yeti has no path of his own to it: he is not in anyone's ladder until this fight.
export const SECRET_OPPONENT = "Don Yeti";
export const SECRET_VENUE = { id: "stadium", name: "The Stadium", stage: "stadium", x: 76, y: 13 };
// the hidden 13th fight, after Don Yeti: Ronny (Donny's evil twin) at a hidden level. Placeholder until that level is made: the
// Dojo's stage and a best-guess pin (move it if it should sit elsewhere). Hidden on the map until the player reaches him.
export const RONNY_OPPONENT = "Ronny";
export const RONNY_VENUE = { id: "back-office", name: "The Back Office", stage: "dojo", x: 40, y: 12 };
export const BOSS_VENUE = { id: "bridge", name: "Rider Way Bridge", stage: "bridge", x: 67, y: 70 };

// regular fights before the boss
export const ARCADE_FIGHTS = 10;

// the playable roster: no locked fighters, no bosses (bosses only come at the end, below)
const LADDER_POOL = BUILTIN_FIGHTERS.filter((id) => !LOCKED_FIGHTERS.has(id) && !BOSS_FIGHTERS.includes(id) && id !== SECRET_OPPONENT && id !== RONNY_OPPONENT && id !== GAUNTLET_FIGHTER);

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

// the venue each fighter's level is, by venue id (MAP_VENUES, below). The fight takes place at the opponent's venue.
// A fighter's own stage notes say where they belong (Jackson's Skywalk, J.E.D.'s Riverboat, Trent's Rooftop, Sam's Tavern,
// Stan's Pawn Shop); the rest come from their victory scenes. The guesses (no clear level in the notes) are marked.
export const FIGHTER_VENUE = {
  JT: "crestwood", // victory: back at Crestwood Studios
  Hew: "train", // guess: "Out of town, NOW LEAVING DES MOINES"
  Donny: "bar", // guess: "the bar, then the boxcar"; the bar is where his story starts
  "Stan Lee": "pawn", // his shop: Stan stands behind the counter
  Jackson: "skywalk", // Jackson's stage
  Bird: "coop", // the Chicken coop scene
  Zach: "cum", // guess: a road-trip stop, the gas station on the highway
  Greg: "lmnop", // LMNOP, the band
  Johnny: "lmnop", // LMNOP, leaving
  Amber: "lmnop", // LMNOP, the toast
  Dummy: "dojo", // the dojo
  "Buddy Harley": "bar", // guess: the jukebox in the bar
  Phil: "basement", // guess: the bonfire on the backyard deck
  Sam: "boggs", // Sam's gig at the Tavern
  Trent: "rooftop", // Trent's level
  "J.E.D.": "riverboat", // J.E.D.'s home ground (a map-only venue)
  "Don Yeti": "stadium", // Don Yeti's level (the secret fight)
  Halvorsen: "bridge", // the boss bridge
};

// the venue an opponent's fight is at: their own, or (a fighter with no entry) the next venue in the rotation
function venueFor(opponent, i) {
  const home = FIGHTER_VENUE[opponent];
  return MAP_VENUES.find((v) => v.id === home) ?? VENUES[i % VENUES.length];
}

// the player's path: ARCADE_FIGHTS fights against other playable fighters in that player's order, each at the opponent's venue,
// then the boss. Every playable fighter is on at least one other fighter's path (checked when these orders were set).
export function buildLadder(player) {
  const pool = LADDER_POOL.filter((id) => id !== player);
  const fights = orderFor(player, pool).slice(0, ARCADE_FIGHTS).map((opponent, i) => ({
    opponent,
    venue: venueFor(opponent, i),
  }));
  if (player !== BOSS_OPPONENT) {
    fights.push({ opponent: BOSS_OPPONENT, venue: BOSS_VENUE, boss: true });
  }
  if (player !== SECRET_OPPONENT) {
    fights.push({ opponent: SECRET_OPPONENT, venue: SECRET_VENUE, boss: true, secret: true });
  }
  if (player !== RONNY_OPPONENT) {
    fights.push({ opponent: RONNY_OPPONENT, venue: RONNY_VENUE, boss: true, secret: true });
  }
  return fights;
}

// every venue the map draws, the bridge included
export const MAP_VENUES = [...VENUES, ...MAP_ONLY_VENUES, BOSS_VENUE, SECRET_VENUE, RONNY_VENUE];
