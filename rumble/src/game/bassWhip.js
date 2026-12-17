// Trent's ultimate, Bassline Dominance (moves.js TRENT_ULTIMATE). After its hit connects, GameCanvas.jsx calls tickBassWhip once a
// tick, with the cinematic's tick count (cine.n, 1 on the first tick), until it returns true. drawBassWhip draws the wave and the string.
//   n 12          the sound wave: rings roll out of the bass and hit the foe once (WAVE_PCT of their max HP)
//   n 30 to 44    the whip: a blue bass string wraps the foe and binds them in front of him
//   n 50 to 66    slam left: he hauls the string, the foe is driven into the left wall (SLAM_L_PCT)
//   n 78 to 94    slam right: he hauls it back, the foe is driven into the right wall (SLAM_R_PCT)
//   n 112         the cinematic ends: the foe is knocked away from him
import { classStats, ultimateScale } from "./classes";
import { WORLD } from "./stages/current";
import { sfxBassWhip } from "./audio/sfx";

export const WAVE_AT = 12;
export const WHIP_START = 30;
export const WHIP_BIND = 44;
export const SLAM_L_START = 50;
export const SLAM_L_HIT = 66;
export const SLAM_R_START = 78;
export const SLAM_R_HIT = 94;
export const BASS_END = 112;

// the three hits add up to ULT_SHARE (0.10 + 0.13 + 0.17 = 0.40)
const WAVE_PCT = 0.1;
const SLAM_L_PCT = 0.13;
const SLAM_R_PCT = 0.17;

// the cinematic that is playing now, for drawBassWhip (null when there is none)
let live = null;

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.max(0, Math.min(1, t));

// the foe takes a share of their max HP from the cinematic (the same scaling as the other ultimates)
function hurt(attacker, victim, pct) {
  const dmg = victim.maxHp * pct;
  victim.hp = Math.max(0, victim.hp - dmg);
  victim.damage += dmg * 0.5;
  victim.flashTimer = 6;
  victim.flashStage = "white";
  victim.damageOverlay = Math.min(1, victim.damageOverlay + 0.15);
  if (victim.hp <= 0) {
    victim.ko = true;
  }
}

// the foe's x while they are held: in front of Trent for the whip, then driven to the walls for the slams
function heldX(attacker, victim, n) {
  const left = WORLD.wallL;
  const right = WORLD.wallR - victim.w;
  const bindX = attacker.facing === 1 ? attacker.x + attacker.w + 40 : attacker.x - 40 - victim.w;
  const clampX = (x) => Math.max(left, Math.min(right, x));
  if (n < WHIP_START) {
    return victim.x;
  }
  if (n < SLAM_L_START) {
    return clampX(bindX);
  }
  if (n < SLAM_R_START) {
    if (n < SLAM_L_HIT) {
      return clampX(lerp(clampX(bindX), left, ease(clamp01((n - SLAM_L_START) / (SLAM_L_HIT - SLAM_L_START)))));
    }
    return left;
  }
  if (n < SLAM_R_HIT) {
    return clampX(lerp(left, right, ease(clamp01((n - SLAM_R_START) / (SLAM_R_HIT - SLAM_R_START)))));
  }
  return right;
}

export function tickBassWhip(cine) {
  const { a: attacker, t: victim } = cine;
  const n = cine.n;
  if (victim.ko) {
    attacker.attackKind = "none";
    attacker.attackCooldown = 10;
    live = null;
    return true;
  }
  live = cine;
  // one sound for the whole cinematic: its crack, boom and slam thumps line up with the wave and the two slams
  if (n === 1) {
    sfxBassWhip();
  }
  // the foe is held through the whole cinematic: no gravity, no knockback, no i-frames running out
  victim.invuln = 0;
  victim.vx = 0;
  victim.vy = 0;
  victim.onGround = true;
  victim.y = WORLD.spawnFeet - victim.h;
  victim.hitstun = Math.max(victim.hitstun, 2);
  victim.x = heldX(attacker, victim, n);
  attacker.vx = 0;
  attacker.attackCooldown = Math.max(attacker.attackCooldown, 30);
  if (n === WAVE_AT) {
    hurt(attacker, victim, WAVE_PCT);
  }
  if (n === SLAM_L_HIT) {
    hurt(attacker, victim, SLAM_L_PCT);
  }
  if (n === SLAM_R_HIT) {
    hurt(attacker, victim, SLAM_R_PCT);
  }
  if (n >= BASS_END) {
    // the foe is knocked away from him, and the cinematic ends
    victim.vx = (victim.x + victim.w / 2 < attacker.x + attacker.w / 2 ? -1 : 1) * 12;
    victim.vy = -10;
    victim.hitstun = 40;
    victim.onGround = false;
    victim.invuln = 10;
    attacker.attackKind = "none";
    attacker.attackCooldown = 10;
    live = null;
    return true;
  }
  return false;
}

// a blue arc of the wave: rings roll out of the bass, in the way he faces
function drawWave(ctx, attacker, n) {
  const dir = attacker.facing;
  const cx = attacker.x + attacker.w / 2 + dir * 30;
  const cy = attacker.y + attacker.h * 0.5;
  const t = n - WAVE_AT + 12;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i++) {
    const r = 14 + (t - i * 6) * 5;
    const alpha = Math.max(0, 0.9 - (t - i * 6) * 0.05);
    if (r <= 0 || alpha <= 0) {
      continue;
    }
    ctx.strokeStyle = `hsla(200,100%,70%,${alpha})`;
    ctx.lineWidth = 4 - i;
    ctx.beginPath();
    // the arc faces the way he is facing
    if (dir === 1) {
      ctx.arc(cx, cy, r, -Math.PI / 2.4, Math.PI / 2.4);
    } else {
      ctx.arc(cx, cy, r, Math.PI - Math.PI / 2.4, Math.PI + Math.PI / 2.4);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// the bass string: from his hand, wobbling to the foe, and wrapped round them while they are held
function drawString(ctx, attacker, victim, n) {
  const hx = attacker.x + attacker.w / 2 + attacker.facing * 18;
  const hy = attacker.y + attacker.h * 0.45;
  const vx = victim.x + victim.w / 2;
  const vy = victim.y + victim.h * 0.5;
  const wobble = Math.sin(n * 0.7);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  const stroke = (color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = lerp(hx, vx, t) + Math.sin(t * Math.PI * 4 + n * 0.5) * 10;
      const y = lerp(hy, vy, t) + Math.cos(t * Math.PI * 3) * 9 * wobble;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  };
  stroke("hsla(200,100%,60%,0.55)", 7);
  stroke("hsla(200,100%,88%,0.95)", 2);
  // the wraps round the foe: two loops around the body, tilted in turn
  if (n >= WHIP_START) {
    for (let k = 0; k < 2; k++) {
      ctx.strokeStyle = "hsla(200,100%,80%,0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const rx = victim.w * (0.55 + k * 0.1);
      const ry = victim.h * (0.35 + k * 0.08);
      ctx.ellipse(vx, vy, rx, ry, 0.5 * (k === 0 ? 1 : -1) + n * 0.05, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawBassWhip(ctx) {
  if (!live) {
    return;
  }
  const { a: attacker, t: victim, n } = live;
  if (n >= WAVE_AT - 12 && n < WAVE_AT + 14) {
    drawWave(ctx, attacker, n);
  }
  if (n >= WHIP_START && n < BASS_END) {
    drawString(ctx, attacker, victim, n);
  }
}
