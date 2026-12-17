// The gauntlet: a single-player run of ten rounds. Round r has r fighters, fought one after another with the usual tag-in: each
// ninja that falls is replaced by the next. Round 10 ends with the White Ninja as the final boss. A loss ends the run on the lose
// screen (restart, main menu or character select). Clearing it unlocks Ninja as a roster fighter.
export const GAUNTLET_FIGHTER = "Ninja";
export const GAUNTLET_ROUNDS = 10;
// the Dojo stage (the training stage)
export const GAUNTLET_STAGE = "dojo";
// the final boss: the White Ninja, with a fixed name and boosted stats (moves.js, types.js)
export const GAUNTLET_BOSS = "White Ninja";
export const GAUNTLET_BOSS_NAME = "WHITE NINJA";

// every ninja in the gauntlet is named at random from this pool when its round starts
export const NINJA_NAMES = [
  "Shadow Fang", "Ember Viper", "Crimson Thorn", "Silent Wolf", "Ghost Kite",
  "Iron Lotus", "Night Reed", "Ashen Crane", "Jade Serpent", "Smoke Hollow",
  "Blade Moth", "Ronin Frost", "Paper Lantern", "Viper Dusk", "Mist Talon",
  "Hollow Dragon", "Bamboo Wraith", "Scarlet Kage", "Obsidian Moon", "Thunder Mute",
];

export const isBossRound = (round) => round === GAUNTLET_ROUNDS;

// the ninjas in a round before its boss: round r has r ninjas, and round 10's last fighter is the boss
export const roundNinjas = (round) => (isBossRound(round) ? round - 1 : round);

// the fighter ids for a round, in the order they fight (the boss last)
export function roundRoster(round) {
  const ninjas = Array.from({ length: roundNinjas(round) }, () => GAUNTLET_FIGHTER);
  return isBossRound(round) ? [...ninjas, GAUNTLET_BOSS] : ninjas;
}

// the names for a round's fighters, in fight order: distinct random ninja names (shuffled from the pool), and the boss keeps his name
export function roundNames(round) {
  const pool = [...NINJA_NAMES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const names = pool.slice(0, roundNinjas(round));
  return isBossRound(round) ? [...names, GAUNTLET_BOSS_NAME] : names;
}

const wonKey = "mpr-gauntlet-won";

export function isGauntletWon() {
  try {
    return localStorage.getItem(wonKey) === "1";
  } catch {
    return false;
  }
}

// call when the gauntlet is cleared
export function markGauntletWon() {
  try {
    localStorage.setItem(wonKey, "1");
  } catch {
    // storage unavailable: Ninja stays hidden
  }
}

// Ninja is hidden from the select screens until the gauntlet is won
export function isNinjaHidden(id) {
  return id === GAUNTLET_FIGHTER && !isGauntletWon();
}

