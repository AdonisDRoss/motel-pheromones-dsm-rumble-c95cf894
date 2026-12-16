// Player options: CPU difficulty plus music / sound-effect volume.
// Saved in the browser when it can be (private windows may refuse, that's fine).
import { setMusicVolume } from "./audio/music";
import { setSfxVolume, setVoiceOn } from "./audio/sfx";

// How the CPU plays at each level.
//   react:    multiplier on its block / anti-air / punish chances
//   delay:    frames it needs to notice an attack before it can block it
//   patience: multiplier on the pause between decisions (higher = slower)
//   aggro:    multiplier on how often it presses forward
//   ult:      chance it fires a full ultimate when it can
//   slip:     chance per decision that it just stands there a moment
export const DIFFICULTIES = [
  { id: "easy", label: "EASY", react: 0.25, delay: 14, patience: 2.1, aggro: 0.55, ult: 0.15, slip: 0.3, chase: 0.4 },
  { id: "normal", label: "NORMAL", react: 0.6, delay: 7, patience: 1.4, aggro: 0.85, ult: 0.35, slip: 0.12, chase: 0.75 },
  { id: "hard", label: "HARD", react: 1, delay: 2, patience: 1, aggro: 1, ult: 0.6, slip: 0, chase: 0.95 },
  { id: "veryhard", label: "VERY HARD", react: 1.45, delay: 0, patience: 0.55, aggro: 1.2, ult: 0.9, slip: 0, chase: 1 },
];

const KEY = "mpr-settings";
const state = { difficulty: "normal", music: 8, sfx: 8, voice: true };
const listeners = new Set();

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
  if (DIFFICULTIES.some((d) => d.id === saved.difficulty)) {
    state.difficulty = saved.difficulty;
  }
  for (const k of ["music", "sfx"]) {
    if (Number.isFinite(saved[k])) {
      state[k] = Math.max(0, Math.min(10, Math.round(saved[k])));
    }
  }
  if (typeof saved.voice === "boolean") {
    state.voice = saved.voice;
  }
} catch {
  // no storage available, keep defaults
}
setMusicVolume(state.music / 10);
setSfxVolume(state.sfx / 10);
setVoiceOn(state.voice);

export function getSettings() {
  return { ...state };
}

export function difficultyProfile() {
  return DIFFICULTIES.find((d) => d.id === state.difficulty) ?? DIFFICULTIES[1];
}

export function updateSettings(patch) {
  Object.assign(state, patch);
  setMusicVolume(state.music / 10);
  setSfxVolume(state.sfx / 10);
  setVoiceOn(state.voice);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn(getSettings()));
}

// the VOICE switch: flips the spoken lines on and off (title menu, options)
export function toggleVoice() {
  updateSettings({ voice: !state.voice });
}

// step difficulty left (-1) or right (+1), clamped at the ends
export function stepDifficulty(dir) {
  const i = DIFFICULTIES.findIndex((d) => d.id === state.difficulty);
  const n = Math.max(0, Math.min(DIFFICULTIES.length - 1, i + dir));
  updateSettings({ difficulty: DIFFICULTIES[n].id });
}

export function onSettingsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
