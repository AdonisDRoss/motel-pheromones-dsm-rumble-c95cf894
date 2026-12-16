// Sam's ultimate, Drum Solo (moves.js SAM_ULTIMATE). The ultimate runs as before: the hits come in, then at tick 96 the foe is launched
// (GameCanvas.jsx). startDrumFall takes over from there. Sam hops up beside the foe, falls with them drumming on their body, and when
// they land he steps back and spins a drumstick. updateFighter hands Sam to tickDrumFall instead of its own physics until it finishes.
// The air part runs in slow motion (fx/slowmo.js) so the hits can be seen; it returns to normal speed once the foe lands.
//   hop     the first HOP_TICKS: Sam hops up over the foe
//   fall    he stays on the foe's body on the way down, drumming (ultFall row, 4 frames looping)
//   landed  once the foe is on the floor he steps back (walk row), then spins the stick (ultSpin row, 6 frames)
import { STAGE_W } from "./types";
import { WORLD } from "./stages/current";
import { slowmoStart, slowmoStop } from "./fx/slowmo";
import { spawnDustCloud } from "./projectiles";

export const HOP_TICKS = 20;
const HOP_H = 28;
const STEP_TICKS = 24;
const STEP_DIST = 70;
const SPIN_TICKS = 36;
const DRUM_TICKS = 4; // ticks per drum frame in the air
const SPIN_FRAME_TICKS = 6; // ticks per spin frame (6 frames over SPIN_TICKS)
// the air part plays at half speed; the timer is refreshed every tick it is airborne, so it stops soon after the landing
const AIR_SCALE = 0.5;
const AIR_SLOW_MS = 120;
// if the foe is tagged out mid-air they stop falling in the main loop, so don't hover forever
const LAND_TIMEOUT = 150;

export function startDrumFall(a, v) {
  a.drumFall = { victim: v, t: 0, landedAt: -1 };
  a.vx = 0;
  a.vy = 0;
  a.onGround = false;
  a.pose = { anim: "ultFall", frame: 0, rot: 0 };
  slowmoStart(AIR_SLOW_MS, AIR_SCALE);
}

// called once a tick in place of Sam's own physics; returns true when the drum fall is over
export function tickDrumFall(a) {
  const d = a.drumFall;
  const v = d.victim;
  d.t++;
  if (d.landedAt < 0 && ((d.t > 4 && v.onGround) || d.t > LAND_TIMEOUT)) {
    d.landedAt = d.t;
    slowmoStop();
    // the foe hits the floor: a cloud of dust kicks up under them
    spawnDustCloud(v.x + v.w / 2, v.y + v.h, a);
  }
  const maxX = (WORLD.w ?? STAGE_W) - a.w;
  const clampX = (x) => Math.max(0, Math.min(maxX, x));
  if (d.landedAt < 0) {
    // in the air: sit on the foe's body, facing them, and drum; hop up over them at the start
    slowmoStart(AIR_SLOW_MS, AIR_SCALE);
    a.facing = v.x + v.w / 2 > a.x + a.w / 2 ? 1 : -1;
    const hop = d.t < HOP_TICKS ? Math.sin(Math.PI * d.t / HOP_TICKS) * HOP_H : 0;
    a.x = clampX(v.x + v.w / 2 - a.w / 2 - a.facing * v.w * 0.15);
    a.y = v.y + v.h * 0.2 - hop;
    a.pose = { anim: "ultFall", frame: Math.floor(d.t / DRUM_TICKS) % 4, rot: 0 };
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
    const spinT = s - STEP_TICKS;
    a.pose = { anim: "ultSpin", frame: Math.min(5, Math.floor(spinT / SPIN_FRAME_TICKS)), rot: 0 };
    return false;
  }
  a.drumFall = null;
  a.pose = null;
  return true;
}
