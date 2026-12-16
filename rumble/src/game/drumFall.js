// Sam's ultimate, Drum Solo (moves.js SAM_ULTIMATE). The ultimate runs as before: the hits come in, then at tick 96 the foe is launched
// (GameCanvas.jsx). startDrumFall takes over from there. Sam hops up beside the foe, falls with them drumming on their body, and when
// they land he steps back and spins a drumstick. updateFighter hands Sam to tickDrumFall instead of its own physics until it finishes.
//   hop     the first HOP_TICKS: Sam hops up over the foe
//   fall    he stays on the foe's body on the way down, drumming (jumpAttack row, a stand-in until the drum-fall art exists)
//   landed  once the foe is on the floor he steps back (walk row), then spins the stick (taunt row, a stand-in until the spin art exists)
import { STAGE_W } from "./types";
import { WORLD } from "./stages/current";

export const HOP_TICKS = 20;
const HOP_H = 28;
const STEP_TICKS = 24;
const STEP_DIST = 70;
const SPIN_TICKS = 36;
// if the foe is tagged out mid-air they stop falling in the main loop, so don't hover forever
const LAND_TIMEOUT = 150;

export function startDrumFall(a, v) {
  a.drumFall = { victim: v, t: 0, landedAt: -1 };
  a.vx = 0;
  a.vy = 0;
  a.onGround = false;
  a.pose = { anim: "jumpAttack", frame: 0, rot: 0 };
}

// called once a tick in place of Sam's own physics; returns true when the drum fall is over
export function tickDrumFall(a) {
  const d = a.drumFall;
  const v = d.victim;
  d.t++;
  if (d.landedAt < 0 && ((d.t > 4 && v.onGround) || d.t > LAND_TIMEOUT)) {
    d.landedAt = d.t;
  }
  const maxX = (WORLD.w ?? STAGE_W) - a.w;
  const clampX = (x) => Math.max(0, Math.min(maxX, x));
  if (d.landedAt < 0) {
    // in the air: sit on the foe's body, facing them, and drum; hop up over them at the start
    a.facing = v.x + v.w / 2 > a.x + a.w / 2 ? 1 : -1;
    const hop = d.t < HOP_TICKS ? Math.sin(Math.PI * d.t / HOP_TICKS) * HOP_H : 0;
    a.x = clampX(v.x + v.w / 2 - a.w / 2 - a.facing * v.w * 0.15);
    a.y = v.y + v.h * 0.2 - hop;
    a.pose = { anim: "jumpAttack", frame: Math.floor(d.t / 4) % 3, rot: 0 };
    return false;
  }
  // landed: back on the floor
  const s = d.t - d.landedAt;
  a.y = (WORLD.spawnFeet ?? 0) - a.h;
  a.vx = 0;
  a.vy = 0;
  a.onGround = true;
  if (s < STEP_TICKS) {
    a.x = clampX(a.x - a.facing * STEP_DIST / STEP_TICKS);
    a.pose = { anim: "walk", frame: Math.floor(s / 4) % 6, rot: 0 };
    return false;
  }
  if (s < STEP_TICKS + SPIN_TICKS) {
    a.pose = { anim: "taunt", frame: 0, rot: 0 };
    return false;
  }
  a.drumFall = null;
  a.pose = null;
  return true;
}
