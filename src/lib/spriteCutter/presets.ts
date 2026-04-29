import type { GridSettings } from "./detect";

const KEY = "sprite-cutter:presets:v1";

type PresetMap = Record<string, GridSettings>;

function presetKey(w: number, h: number) {
  return `${w}x${h}`;
}

function load(): PresetMap {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function getPreset(w: number, h: number): GridSettings | null {
  return load()[presetKey(w, h)] ?? null;
}

export function savePreset(w: number, h: number, g: GridSettings) {
  const all = load();
  all[presetKey(w, h)] = g;
  localStorage.setItem(KEY, JSON.stringify(all));
}