// Sam's ultimate, Drum Solo (moves.js SAM_ULTIMATE). After the ultimate lands, the foe is thrown straight up early, DRUM_THROW_TICK
// cinematic ticks in (GameCanvas.jsx), and startDrumFall takes over. Sam plays his slam-back pose, hops up beside the foe, falls with them drumming on their body, and when
// they land he steps back and spins a drumstick. updateFighter hands Sam to tickDrumFall instead of its own physics until it finishes.
// Each drum hit in the air deals a small share of the ultimate's damage (DRUM_AIR_HIT). The landing is the last hit and deals most of it
// (DRUM_LAND_HIT), and the KO if it is lethal. Together they come to about the 40% of max health the other ultimates deal over their cinematic.
// The air part runs in slow motion (fx/slowmo.js) so the hits can be seen; it returns to normal speed once the foe lands.
//   hop     the first HOP_TICKS: Sam hops up over the foe
//   fall    he stays on the foe's body on the way down, drumming (ultFall row, 4 frames looping)
//   landed  once the foe is on the floor he steps back (walk row), then spins the stick (ultSpin row, 6 frames)
import { GET_UP_FRAMES, STAGE_W } from "./types";
import { WORLD } from "./stages/current";
import { slowmoStart, slowmoStop } from "./fx/slowmo";
import { spawnDustCloud } from "./projectiles";
import { emitHit } from "./events";
import { classStats, ultimateScale, ULT_SHARE } from "./classes";

// the launch: Sam's drum solo throws the foe straight up (GameCanvas.jsx sets their velocity from this), so they land where they were
export const DRUM_LAUNCH_VY = -15;
// the cinematic ticks before Sam throws the foe up (GameCanvas.jsx), so the drum hits come in the air
export const DRUM_THROW_TICK = 10;
// the first ticks in the air, Sam's slam-back pose (slamBack: the wind-up, then the overhead swing) plays before he drops onto them
const THROW_TICKS = 10;
export const HOP_TICKS = 20;
const HOP_H = 28;
const STEP_TICKS = 24;
const STEP_DIST = 70;
const SPIN_TICKS = 36;
const DRUM_TICKS = 4; // ticks per drum frame in the air
const SPIN_FRAME_TICKS = 6; // ticks per spin frame (6 frames over SPIN_TICKS)
// after the landing the foe stays down this long (3 s) so Sam can step back, spin the stick and taunt. The foe is held on the
// floor's auto timer: a timer under 300 waits for a press (waitingToGetUp), and the first tick's decrement would drop 300 to 299
// and let a CPU foe mash itself up, so the hold sits at 302 and is refreshed each tick. Then it is let up by dropping the timer
// to the get-up frames
const FOE_DOWN_TICKS = 180;
const FOE_AUTO_DOWN = 302;
const TAUNT_FRAME_TICKS = 8; // ticks per taunt frame
// the air part plays at half speed; the timer is refreshed every tick it is airborne, so it stops soon after the landing
const AIR_SCALE = 0.5;
const AIR_SLOW_MS = 120;
// if the foe is tagged out mid-air they stop falling in the main loop, so don't hover forever
const LAND_TIMEOUT = 150;
// a drum hit damages and flashes the foe every this many ticks in the air
const DRUM_HIT_EVERY = 10;
// the damage, as a share of the foe's max health: each air hit, and the landing (most of the total)
const DRUM_AIR_HIT = 0.03;

// the damage a drum hit does to the foe: a share of their max health, scaled the way the ultimate's damage is
function drumHurt(a, v, share) {
  const total = v.maxHp * share;
  v.hp = Math.max(0, v.hp - total);
  v.damage += total * 0.5;
}

export function startDrumFall(a, v) {
  a.drumFall = { victim: v, t: 0, landedAt: -1, airDealt: 0 };
  a.vx = 0;
  a.vy = 0;
  a.onGround = false;
  a.pose = { anim: "slamBack", frame: 0, rot: 0 };
  slowmoStart(AIR_SLOW_MS, AIR_SCALE);
}

// a round can end while the drum fall is still going (GameCanvas newRound resets the fighters): drop it, with the slow-mo it keeps running,
// so the fall can't carry on into the next round and drum on the fresh foe
export function clearDrumFall(f) {
  if (f.drumFall) {
    f.drumFall = null;
    f.pose = null;
    slowmoStop();
  }
}

// called once a tick in place of Sam's own physics; returns true when the drum fall is over
export function tickDrumFall(a) {
  const d = a.drumFall;
  const v = d.victim;
  d.t++;
  if (d.landedAt < 0 && ((d.t > 4 && v.onGround) || d.t > LAND_TIMEOUT)) {
    d.landedAt = d.t;
    slowmoStop();
    // the foe hits the floor: the last hit lands for the whole ultimate's damage, and a cloud of dust kicks up under them
    drumHurt(a, v, Math.max(0, ULT_SHARE - d.airDealt));
    v.flashTimer = 8;
    v.flashStage = "white";
    v.damageOverlay = Math.min(1, v.damageOverlay + 0.5);
    if (v.hp <= 0) {
      v.ko = true;
    }
    // the foe stays down on the floor's auto timer until Sam's taunt is over (see FOE_DOWN_TICKS below)
    v.floorTimer = Math.max(v.floorTimer || 0, FOE_AUTO_DOWN);
    emitHit({ x: v.x + v.w / 2, y: v.y + v.h / 2, weight: "special", victim: v.id });
    spawnDustCloud(v.x + v.w / 2, v.y + v.h, a, 2.4);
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
    a.pose = d.t < THROW_TICKS
      ? { anim: "slamBack", frame: Math.min(1, Math.floor(d.t / 5)), rot: 0 }
      : { anim: "ultFall", frame: Math.floor(d.t / DRUM_TICKS) % 4, rot: 0 };
    // each drum hit damages the foe a little and flashes them
    if (d.t % DRUM_HIT_EVERY === 0) {
      // the air hits use up their part of the share and no more; the landing takes what is left
      const air = Math.max(0, Math.min(DRUM_AIR_HIT, ULT_SHARE - d.airDealt));
      d.airDealt += air;
      drumHurt(a, v, air);
      v.damageOverlay = Math.min(1, v.damageOverlay + 0.1);
      v.flashTimer = 4;
      v.flashStage = "white";
      emitHit({ x: v.x + v.w / 2, y: v.y + v.h * 0.35, weight: "jab", victim: v.id });
    }
    return false;
  }
  // landed: back on the floor
  const s = d.t - d.landedAt;
  a.y = (WORLD.spawnFeet ?? 0) - a.h;
  a.vx = 0;
  a.vy = 0;
  a.onGround = true;
  // hold the foe on the auto timer for the whole taunt (see FOE_AUTO_DOWN)
  v.floorTimer = Math.max(v.floorTimer || 0, FOE_AUTO_DOWN);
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
  if (s < FOE_DOWN_TICKS) {
    // the foe is still down: Sam taunts over them
    const tauntT = s - STEP_TICKS - SPIN_TICKS;
    a.pose = { anim: "taunt", frame: Math.floor(tauntT / TAUNT_FRAME_TICKS) % 4, rot: 0 };
    return false;
  }
  // time's up: the foe gets up (from the get-up frames), and the solo ends
  if (v.floorTimer > GET_UP_FRAMES) {
    v.floorTimer = GET_UP_FRAMES;
  }
  a.drumFall = null;
  a.pose = null;
  return true;
}
