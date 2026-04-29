// JT v2 sprite override.
//
// New pixel-art style based on the user-provided walk strip. These take
// priority over the strips sliced from the legacy mega-sheet (jtSheet.ts).
// We only override the anims we have new art for; the rest fall back to
// the v1 mega-sheet slices.

import idleUrl from "@/assets/sprites/jt/v2/idle.png";
import walkUrl from "@/assets/sprites/jt/v2/walk.png";
import runUrl from "@/assets/sprites/jt/v2/run.png";
import jumpUrl from "@/assets/sprites/jt/v2/jump.png";
import lightAttackUrl from "@/assets/sprites/jt/v2/lightAttack.png";
import hurtUrl from "@/assets/sprites/jt/v2/hurt.png";
import heavyAttackUrl from "@/assets/sprites/jt/v2/heavyAttack.png";

import type { AnimDef, AnimKey, FighterAnimSet } from "./manifest";

// Frame counts as actually generated (verified by gap-detection on each strip).
const SPECS: Array<{ key: AnimKey; url: string; frames: number; dur: number; loop?: boolean }> = [
  { key: "idle",        url: idleUrl,        frames: 4, dur: 12, loop: true },
  { key: "walk",        url: walkUrl,        frames: 6, dur: 6,  loop: true },
  { key: "run",         url: runUrl,         frames: 6, dur: 5,  loop: true },
  { key: "jump",        url: jumpUrl,        frames: 5, dur: 8 },
  { key: "lightAttack", url: lightAttackUrl, frames: 4, dur: 5 },
  { key: "hurt",        url: hurtUrl,        frames: 4, dur: 6 },
  { key: "heavyAttack", url: heavyAttackUrl, frames: 8, dur: 5 },
];

export function getJtV2Anims(): FighterAnimSet {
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