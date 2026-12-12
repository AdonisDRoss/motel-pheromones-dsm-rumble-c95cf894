// Bosses are kept off the character select screen until the player beats them in arcade mode.
export const BOSS_FIGHTERS = ["Halvorsen"];

const beatenKey = (id) => `mpr-boss-beaten-${id}`;

export function isBossBeaten(id) {
  try {
    return localStorage.getItem(beatenKey(id)) === "1";
  } catch {
    return false;
  }
}

// call when an arcade run beats this boss
export function markBossBeaten(id) {
  try {
    localStorage.setItem(beatenKey(id), "1");
  } catch {
    // storage unavailable: the boss stays hidden
  }
}

// hidden entirely (no card, no greyed placeholder) until beaten
export function isBossHidden(id) {
  return BOSS_FIGHTERS.includes(id) && !isBossBeaten(id);
}
