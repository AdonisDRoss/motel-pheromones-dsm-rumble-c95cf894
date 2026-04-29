// Hew v2 sprite set — chunky pixel-art style matching JT v2.
// Generated from the user-provided Hew portrait/reference, with magenta
// chroma background already keyed to transparent.

import idleUrl from "@/assets/sprites/hew/v2/idle.png";
import walkUrl from "@/assets/sprites/hew/v2/walk.png";
import runUrl from "@/assets/sprites/hew/v2/run.png";
import jumpUrl from "@/assets/sprites/hew/v2/jump.png";
import lightAttackUrl from "@/assets/sprites/hew/v2/lightAttack.png";
import hurtUrl from "@/assets/sprites/hew/v2/hurt.png";

import type { AnimDef, AnimKey, FighterAnimSet } from "./manifest";

// Frame counts as actually generated. `run` came back with 5 instead of 6 —
// that's fine, the renderer reads `frames` from this manifest.
const SPECS: Array<{ key: AnimKey; url: string; frames: number; dur: number; loop?: boolean }> = [
  { key: "idle",        url: idleUrl,        frames: 4, dur: 12, loop: true },
  { key: "walk",        url: walkUrl,        frames: 6, dur: 6,  loop: true },
  { key: "run",         url: runUrl,         frames: 5, dur: 5,  loop: true },
  { key: "jump",        url: jumpUrl,        frames: 5, dur: 8 },
  { key: "lightAttack", url: lightAttackUrl, frames: 4, dur: 5 },
  { key: "hurt",        url: hurtUrl,        frames: 4, dur: 6 },
];

export function getHewV2Anims(): FighterAnimSet {
  const out: FighterAnimSet = {};
  for (const s of SPECS) {
    const def: AnimDef = {
      url: s.url,
      frames: s.frames,
      dur: s.dur,
      loop: !!s.loop,
    };
    out[s.key] = def;
  }
  return out;
}