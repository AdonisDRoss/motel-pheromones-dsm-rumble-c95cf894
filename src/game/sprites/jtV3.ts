// JT v3 sprite override.
//
// Latest pixel-art set produced by Sprite Cutter v2 (label-block layout, 24
// animations). These take the highest priority — applied AFTER v1 mega-sheet
// slices and v2 hand-redrawn strips — so any anim we have a v3 strip for uses
// the new art, while everything else falls back to the previous tiers.
//
// The game engine works against a constrained `AnimKey` union (idle/walk/run/
// jump/lightAttack/heavyAttack/kick/hurt/down/taunt/...). The new sheet has
// finer granularity (jumpStart/jumpAir/jumpLand, lightAttack1/2/3, etc.), so
// we map them onto the existing keys: pick the most "representative" strip
// for each engine slot, and silently drop the extras for now (they can be
// wired into combo / branching states later without changing this file).

import idleUrl from "@/assets/sprites/jt/v3/idle.png";
import walkUrl from "@/assets/sprites/jt/v3/walk.png";
import runUrl from "@/assets/sprites/jt/v3/run.png";
import jumpAirUrl from "@/assets/sprites/jt/v3/jumpAir.png";
import lightAttack1Url from "@/assets/sprites/jt/v3/lightAttack1.png";
import heavyAttackUrl from "@/assets/sprites/jt/v3/heavyAttack.png";
import kickUrl from "@/assets/sprites/jt/v3/kick.png";
import hitLightUrl from "@/assets/sprites/jt/v3/hitLight.png";
import knockdownUrl from "@/assets/sprites/jt/v3/knockdown.png";
import tauntAUrl from "@/assets/sprites/jt/v3/tauntA.png";

import type { AnimDef, AnimKey, FighterAnimSet } from "./manifest";

/** fps (sprite-cutter export) → frames-per-tick at 60fps. */
const dur = (fps: number) => Math.max(1, Math.round(60 / fps));

const SPECS: Array<{ key: AnimKey; url: string; frames: number; fps: number; loop?: boolean }> = [
  { key: "idle",        url: idleUrl,         frames: 4, fps: 6,  loop: true },
  { key: "walk",        url: walkUrl,         frames: 4, fps: 10, loop: true },
  { key: "run",         url: runUrl,          frames: 4, fps: 12, loop: true },
  // Engine "jump" slot uses the airborne pose (loops while in the air).
  { key: "jump",        url: jumpAirUrl,      frames: 2, fps: 8,  loop: true },
  { key: "lightAttack", url: lightAttack1Url, frames: 3, fps: 12 },
  { key: "heavyAttack", url: heavyAttackUrl,  frames: 3, fps: 10 },
  { key: "kick",        url: kickUrl,         frames: 3, fps: 12 },
  { key: "hurt",        url: hitLightUrl,     frames: 2, fps: 10 },
  { key: "down",        url: knockdownUrl,    frames: 3, fps: 8 },
  { key: "taunt",       url: tauntAUrl,       frames: 2, fps: 6 },
];

export function getJtV3Anims(): FighterAnimSet {
  const out: FighterAnimSet = {};
  for (const s of SPECS) {
    const def: AnimDef = {
      url: s.url,
      frames: s.frames,
      dur: dur(s.fps),
      loop: !!s.loop,
    };
    out[s.key] = def;
  }
  return out;
}