// The gauntlet: a single-player run of ten rounds. Round n is n ninjas, fought one after another. A loss ends the run on the
// lose screen (restart, main menu or character select). Winning every ninja unlocks Ninja as a roster fighter.
export const GAUNTLET_FIGHTER = "Ninja";
export const GAUNTLET_ROUNDS = 10;
// the Dojo stage (the training stage)
export const GAUNTLET_STAGE = "dojo";

// every ninja in the gauntlet is named at random from this pool when its fight starts
export const NINJA_NAMES = [
  "Shadow Fang", "Ember Viper", "Crimson Thorn", "Silent Wolf", "Ghost Kite",
  "Iron Lotus", "Night Reed", "Ashen Crane", "Jade Serpent", "Smoke Hollow",
  "Blade Moth", "Ronin Frost", "Paper Lantern", "Viper Dusk", "Mist Talon",
  "Hollow Dragon", "Bamboo Wraith", "Scarlet Kage", "Obsidian Moon", "Thunder Mute",
];

// a random name from the pool, never the one just used (so two fights in a row never share a name)
export function randomNinjaName(avoid) {
  const pool = NINJA_NAMES.filter((n) => n !== avoid);
  return pool[Math.floor(Math.random() * pool.length)];
}

// every fight in order: round r has r ninjas, so the gauntlet is 55 fights. `ninja` is the ninja's number in its round, and `boss` marks the final fight
export const GAUNTLET_FIGHTS = (() => {
  const list = [];
  for (let round = 1; round <= GAUNTLET_ROUNDS; round++) {
    for (let i = 0; i < round; i++) {
      list.push({ round, ninja: i + 1, boss: round === GAUNTLET_ROUNDS && i === round - 1 });
    }
  }
  return list;
})();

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

// the final fight of the gauntlet is the White Ninja: a final boss with a fixed name and boosted stats (moves.js, types.js)
export const GAUNTLET_BOSS = "White Ninja";
export const GAUNTLET_BOSS_NAME = "WHITE NINJA";

// the fighter a fight plays against
export const opponentFor = (fight) => (fight.boss ? GAUNTLET_BOSS : GAUNTLET_FIGHTER);

// the name shown for a fight: the boss keeps his name, a ninja gets a random one (never the one before it)
export const fightName = (fight, avoid) => (fight.boss ? GAUNTLET_BOSS_NAME : randomNinjaName(avoid));
