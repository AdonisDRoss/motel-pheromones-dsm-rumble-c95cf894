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
import jumpStartUrl from "@/assets/sprites/jt/v3/jumpStart.png";
import jumpAirUrl from "@/assets/sprites/jt/v3/jumpAir.png";
import jumpLandUrl from "@/assets/sprites/jt/v3/jumpLand.png";
import jumpKickUrl from "@/assets/sprites/jt/v3/jumpKick.png";
import jumpAttackUrl from "@/assets/sprites/jt/v3/jumpAttack.png";
import lightAttack1Url from "@/assets/sprites/jt/v3/lightAttack1.png";
import lightAttack2Url from "@/assets/sprites/jt/v3/lightAttack2.png";
import lightAttack3Url from "@/assets/sprites/jt/v3/lightAttack3.png";
import heavyAttackUrl from "@/assets/sprites/jt/v3/heavyAttack.png";
import kickUrl from "@/assets/sprites/jt/v3/kick.png";
import sweepUrl from "@/assets/sprites/jt/v3/sweep.png";
import blockUrl from "@/assets/sprites/jt/v3/block.png";
import dashUrl from "@/assets/sprites/jt/v3/dash.png";
import hitLightUrl from "@/assets/sprites/jt/v3/hitLight.png";
import hitHeavyUrl from "@/assets/sprites/jt/v3/hitHeavy.png";
import knockdownUrl from "@/assets/sprites/jt/v3/knockdown.png";
import getUpUrl from "@/assets/sprites/jt/v3/getUp.png";
import tagInUrl from "@/assets/sprites/jt/v3/tagIn.png";
import tagOutUrl from "@/assets/sprites/jt/v3/tagOut.png";
import tauntAUrl from "@/assets/sprites/jt/v3/tauntA.png";
import tauntBUrl from "@/assets/sprites/jt/v3/tauntB.png";

import type { AnimDef, AnimKey, FighterAnimSet } from "./manifest";

/** fps (sprite-cutter export) → frames-per-tick at 60fps. */
const dur = (fps: number) => Math.max(1, Math.round(60 / fps));

const SPECS: Array<{ key: AnimKey; url: string; frames: number; fps: number; loop?: boolean }> = [
  // Locomotion
  { key: "idle",         url: idleUrl,         frames: 4, fps: 6,  loop: true },
  { key: "walk",         url: walkUrl,         frames: 4, fps: 10, loop: true },
  { key: "run",          url: runUrl,          frames: 4, fps: 12, loop: true },
  { key: "dash",         url: dashUrl,         frames: 3, fps: 14 },

  // Jump phases — the engine's old "jump" key stays mapped to the air loop
  // so older AnimKey lookups still work, but the picker prefers the new
  // phase-specific keys whenever they exist.
  { key: "jump",         url: jumpAirUrl,      frames: 2, fps: 8,  loop: true },
  { key: "jumpStart",    url: jumpStartUrl,    frames: 2, fps: 12 },
  { key: "jumpAir",      url: jumpAirUrl,      frames: 2, fps: 8,  loop: true },
  { key: "jumpLand",     url: jumpLandUrl,     frames: 2, fps: 12 },
  { key: "jumpKick",     url: jumpKickUrl,     frames: 2, fps: 12 },
  { key: "jumpAttack",   url: jumpAttackUrl,   frames: 3, fps: 12 },

  // Light combo chain (1 → 2 → 3, picked by Fighter.lightChain).
  { key: "lightAttack",  url: lightAttack1Url, frames: 3, fps: 12 },
  { key: "lightAttack2", url: lightAttack2Url, frames: 4, fps: 12 },
  { key: "lightAttack3", url: lightAttack3Url, frames: 4, fps: 12 },

  // Heavy / kick / sweep
  { key: "heavyAttack",  url: heavyAttackUrl,  frames: 3, fps: 10 },
  { key: "kick",         url: kickUrl,         frames: 3, fps: 12 },
  { key: "sweep",        url: sweepUrl,        frames: 3, fps: 12 },

  // Defense / reactions
  { key: "block",        url: blockUrl,        frames: 2, fps: 8,  loop: true },
  { key: "hurt",         url: hitLightUrl,     frames: 2, fps: 10 },
  { key: "hitLight",     url: hitLightUrl,     frames: 2, fps: 10 },
  { key: "hitHeavy",     url: hitHeavyUrl,     frames: 3, fps: 10 },
  { key: "down",         url: knockdownUrl,    frames: 3, fps: 8 },
  { key: "knockdown",    url: knockdownUrl,    frames: 3, fps: 8 },
  { key: "getUp",        url: getUpUrl,        frames: 3, fps: 10 },

  // Tag swap
  { key: "tagIn",        url: tagInUrl,        frames: 3, fps: 12 },
  { key: "tagOut",       url: tagOutUrl,       frames: 3, fps: 12 },

  // Taunts
  { key: "taunt",        url: tauntAUrl,       frames: 2, fps: 6 },
  { key: "tauntB",       url: tauntBUrl,       frames: 2, fps: 6 },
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