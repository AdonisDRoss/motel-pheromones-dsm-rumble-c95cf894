import { PLATFORMS } from "./stage";
import { Fighter, STAGE_H, STAGE_W } from "./types";
import { applyHit, type Hitbox } from "./fighter";
import { isDebug } from "./debug";

/**
 * Stage hazards for Lefty's Block.
 *
 * Design rules (Light Flavor):
 *   - Always telegraphed for at least ~0.5s before becoming dangerous
 *   - Damage ~4 per hit, gentle knockback so it stays "flavor" not "boss fight"
 *   - Active windows are short; cooldowns long enough to read the stage
 *   - All hazards share the same Hitbox / applyHit pipeline, which means hit
 *     pause, screenshake, particles, sfx all wire up "for free" if the caller
 *     emits the standard hit event.
 *
 * Public surface: makeHazards(), tickHazards(), drawHazards(), resetHazards().
 * Returned hits per tick are passed back to the game loop so it can fire FX.
 */

export type HazardKind = "sign" | "vent" | "car" | "girder";

interface SignHazard {
  kind: "sign";
  /** Telegraph timer counts down to 0, then `active` flips on for fall+impact. */
  state: "idle" | "warn" | "fall" | "settle";
  timer: number;
  x: number;       // column centre
  y: number;       // current top of the sign
  w: number;
  h: number;
}

interface VentHazard {
  kind: "vent";
  state: "idle" | "warn" | "active";
  timer: number;
  x: number;       // centre
  groundY: number; // top of floor
  w: number;
  h: number;       // current jet height
}

interface CarHazard {
  kind: "car";
  state: "idle" | "warn" | "drive";
  timer: number;
  x: number;       // current left
  y: number;       // top of car
  w: number;
  h: number;
  dir: 1 | -1;
  speed: number;
}

interface GirderHazard {
  kind: "girder";
  state: "off" | "warn" | "on";
  timer: number;
  /** Index into PLATFORMS of the pass-through girder we electrify. */
  platformIndex: number;
}

export type Hazard = SignHazard | VentHazard | CarHazard | GirderHazard;

export interface HazardHit {
  x: number;
  y: number;
  fighter: Fighter;
  kind: HazardKind;
}

const FLOOR_TOP = STAGE_H - 80;

/* ---------- Tunables (Light Flavor) ---------- */
const DMG = 4;
const KB = 2.6;

const SIGN_CYCLE = 60 * 9;   // every ~9s
const SIGN_WARN  = 45;       // 0.75s telegraph
const SIGN_FALL_SPEED = 9;

const VENT_CYCLE = 60 * 5;   // every 5s
const VENT_WARN  = 35;
const VENT_ACTIVE = 30;
const VENT_MAX_H = 110;

const CAR_CYCLE = 60 * 14;   // rare
const CAR_WARN  = 50;
const CAR_SPEED = 14;

const GIRDER_OFF = 60 * 4;
const GIRDER_WARN = 40;
const GIRDER_ON = 90;

export function makeHazards(): Hazard[] {
  // Sign sits high, slightly left of the on-stage MOTEL signage area.
  const signX = STAGE_W - 160;
  // Pick the FIRST pass-through platform as the electrified girder (left side).
  const girderIndex = PLATFORMS.findIndex((p) => p.passThrough);
  return [
    {
      kind: "sign",
      state: "idle",
      timer: SIGN_CYCLE - 60, // first drop ~8s in so the round can settle
      x: signX,
      y: 70,
      w: 90,
      h: 60,
    },
    {
      kind: "vent",
      state: "idle",
      timer: VENT_CYCLE / 2,
      x: STAGE_W * 0.32,
      groundY: FLOOR_TOP,
      w: 56,
      h: 0,
    },
    {
      kind: "vent",
      state: "idle",
      timer: VENT_CYCLE / 2 + 90,
      x: STAGE_W * 0.68,
      groundY: FLOOR_TOP,
      w: 56,
      h: 0,
    },
    {
      kind: "car",
      state: "idle",
      timer: CAR_CYCLE - 120,
      x: -160,
      y: FLOOR_TOP - 38,
      w: 140,
      h: 38,
      dir: 1,
      speed: CAR_SPEED,
    },
    {
      kind: "girder",
      state: "off",
      timer: GIRDER_OFF,
      platformIndex: girderIndex >= 0 ? girderIndex : 1,
    },
  ];
}

export function resetHazards(list: Hazard[]) {
  const fresh = makeHazards();
  list.length = 0;
  for (const h of fresh) list.push(h);
}

function makeHitbox(x: number, y: number, w: number, h: number, ownerY: number): Hitbox {
  // Synthesize a fighter-shaped owner so applyHit's bookkeeping doesn't crash.
  // The hazard never reads back from this owner.
  const dummyOwner = {
    facing: 1, x, y, w, h, damage: 0,
  } as unknown as Fighter;
  return {
    x, y, w, h,
    damage: DMG,
    knockback: KB,
    // Slight upward angle so vents/cars/sign all feel like "pop up"
    angle: -Math.PI / 2 + (y > ownerY ? 0.2 : -0.2),
    owner: dummyOwner,
  };
}

function rectsOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/**
 * Returns the per-tick list of hazard hits so the game loop can play sfx,
 * particle bursts, and screen shake using its existing event pipeline.
 */
export function tickHazards(list: Hazard[], fighters: Fighter[]): HazardHit[] {
  const out: HazardHit[] = [];
  for (const hz of list) {
    switch (hz.kind) {
      case "sign":   tickSign(hz, fighters, out); break;
      case "vent":   tickVent(hz, fighters, out); break;
      case "car":    tickCar(hz, fighters, out);  break;
      case "girder": tickGirder(hz, fighters, out); break;
    }
  }
  return out;
}

function tryHit(hb: Hitbox, fighters: Fighter[], kind: HazardKind, out: HazardHit[]) {
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || f.hitstun > 0) continue;
    if (rectsOverlap(hb.x, hb.y, hb.w, hb.h, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
      applyHit(f, hb);
      out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind });
    }
  }
}

/* ---------- Sign ---------- */
function tickSign(hz: SignHazard, fighters: Fighter[], out: HazardHit[]) {
  hz.timer--;
  if (hz.state === "idle") {
    hz.y = 70;
    if (hz.timer <= 0) { hz.state = "warn"; hz.timer = SIGN_WARN; }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) { hz.state = "fall"; hz.timer = 200; }
  } else if (hz.state === "fall") {
    hz.y += SIGN_FALL_SPEED;
    // Damage column from sign bottom to ground while falling
    const colX = hz.x - hz.w / 2;
    const hb = makeHitbox(colX, hz.y, hz.w, hz.h, hz.y);
    tryHit(hb, fighters, "sign", out);
    if (hz.y + hz.h >= FLOOR_TOP) {
      hz.y = FLOOR_TOP - hz.h;
      hz.state = "settle";
      hz.timer = 35;
    }
  } else if (hz.state === "settle") {
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = SIGN_CYCLE;
    }
  }
}

/* ---------- Vent ---------- */
function tickVent(hz: VentHazard, fighters: Fighter[], out: HazardHit[]) {
  hz.timer--;
  if (hz.state === "idle") {
    hz.h = 0;
    if (hz.timer <= 0) { hz.state = "warn"; hz.timer = VENT_WARN; }
  } else if (hz.state === "warn") {
    hz.h = 6;
    if (hz.timer <= 0) { hz.state = "active"; hz.timer = VENT_ACTIVE; }
  } else if (hz.state === "active") {
    // Ramp up then taper for a satisfying jet shape.
    const t = 1 - hz.timer / VENT_ACTIVE;
    hz.h = Math.sin(Math.min(1, t * 1.4) * Math.PI) * VENT_MAX_H;
    const hb = makeHitbox(hz.x - hz.w / 2, hz.groundY - hz.h, hz.w, hz.h, hz.groundY);
    tryHit(hb, fighters, "vent", out);
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = VENT_CYCLE;
      hz.h = 0;
    }
  }
}

/* ---------- Car ---------- */
function tickCar(hz: CarHazard, fighters: Fighter[], out: HazardHit[]) {
  hz.timer--;
  if (hz.state === "idle") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = CAR_WARN;
      hz.dir = Math.random() < 0.5 ? 1 : -1;
      hz.x = hz.dir === 1 ? -hz.w - 20 : STAGE_W + 20;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) { hz.state = "drive"; hz.timer = 600; }
  } else if (hz.state === "drive") {
    hz.x += hz.dir * hz.speed;
    const hb = makeHitbox(hz.x, hz.y, hz.w, hz.h, hz.y);
    tryHit(hb, fighters, "car", out);
    const offscreen = hz.dir === 1 ? hz.x > STAGE_W + 40 : hz.x + hz.w < -40;
    if (offscreen) {
      hz.state = "idle";
      hz.timer = CAR_CYCLE;
    }
  }
}

/* ---------- Girder ---------- */
function tickGirder(hz: GirderHazard, fighters: Fighter[], out: HazardHit[]) {
  hz.timer--;
  if (hz.state === "off") {
    if (hz.timer <= 0) { hz.state = "warn"; hz.timer = GIRDER_WARN; }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) { hz.state = "on"; hz.timer = GIRDER_ON; }
  } else if (hz.state === "on") {
    const p = PLATFORMS[hz.platformIndex];
    if (p) {
      // Damage band sits ON TOP of the girder so only standing/landing hits.
      const hb = makeHitbox(p.x, p.y - 10, p.w, 14, p.y);
      tryHit(hb, fighters, "girder", out);
    }
    if (hz.timer <= 0) {
      hz.state = "off";
      hz.timer = GIRDER_OFF;
    }
  }
}

/* ---------- Render ---------- */
export function drawHazards(ctx: CanvasRenderingContext2D, list: Hazard[]) {
  for (const hz of list) {
    switch (hz.kind) {
      case "sign":   drawSign(ctx, hz); break;
      case "vent":   drawVent(ctx, hz); break;
      case "car":    drawCar(ctx, hz);  break;
      case "girder": drawGirder(ctx, hz); break;
    }
  }
  if (isDebug()) drawHazardDebug(ctx, list);
}

function drawSign(ctx: CanvasRenderingContext2D, hz: SignHazard) {
  // Hanging chain (always visible while idle/warn at top, hidden during fall)
  if (hz.state === "idle" || hz.state === "warn") {
    ctx.strokeStyle = "hsl(0, 0%, 12%)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hz.x - 18, 0);
    ctx.lineTo(hz.x - 18, hz.y);
    ctx.moveTo(hz.x + 18, 0);
    ctx.lineTo(hz.x + 18, hz.y);
    ctx.stroke();
  }
  const flash = hz.state === "warn" && Math.floor(hz.timer / 5) % 2 === 0;
  ctx.save();
  ctx.translate(hz.x - hz.w / 2, hz.y);
  ctx.fillStyle = flash ? "hsl(52, 100%, 70%)" : "hsl(330, 95%, 38%)";
  ctx.fillRect(0, 0, hz.w, hz.h);
  ctx.strokeStyle = "hsl(0, 0%, 8%)";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, hz.w, hz.h);
  ctx.fillStyle = "hsl(52, 100%, 60%)";
  ctx.font = "bold 22px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MOTEL", hz.w / 2, hz.h / 2);
  ctx.restore();
  if (hz.state === "warn") {
    drawWarnArrow(ctx, hz.x, hz.y + hz.h + 12);
  }
  if (hz.state === "settle") {
    // Dust puff
    ctx.fillStyle = "hsla(45, 25%, 90%, 0.5)";
    ctx.beginPath();
    ctx.arc(hz.x - 30, FLOOR_TOP - 4, 14, 0, Math.PI * 2);
    ctx.arc(hz.x + 30, FLOOR_TOP - 4, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVent(ctx: CanvasRenderingContext2D, hz: VentHazard) {
  // Grate
  const gx = hz.x - hz.w / 2;
  ctx.fillStyle = "hsl(0, 0%, 18%)";
  ctx.fillRect(gx, hz.groundY - 4, hz.w, 6);
  ctx.strokeStyle = "hsl(52, 100%, 55%)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const xx = gx + 6 + i * ((hz.w - 12) / 4);
    ctx.beginPath();
    ctx.moveTo(xx, hz.groundY - 3);
    ctx.lineTo(xx, hz.groundY + 1);
    ctx.stroke();
  }
  if (hz.state === "warn") {
    const flash = Math.floor(hz.timer / 4) % 2 === 0;
    ctx.fillStyle = flash ? "hsla(52, 100%, 70%, 0.8)" : "hsla(52, 100%, 70%, 0.2)";
    ctx.fillRect(gx, hz.groundY - 8, hz.w, 4);
  }
  if (hz.state === "active" && hz.h > 2) {
    // Steam jet — layered translucent ellipses
    for (let i = 0; i < 5; i++) {
      const a = 0.18 + i * 0.04;
      const yy = hz.groundY - (hz.h * (i + 1)) / 5;
      const rx = hz.w / 2 + i * 4;
      ctx.fillStyle = `hsla(45, 30%, 95%, ${a})`;
      ctx.beginPath();
      ctx.ellipse(hz.x, yy, rx, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCar(ctx: CanvasRenderingContext2D, hz: CarHazard) {
  if (hz.state === "warn") {
    // Headlight flare from the entry side
    const fromLeft = hz.dir === 1;
    const x = fromLeft ? 0 : STAGE_W;
    const flash = Math.floor(hz.timer / 4) % 2 === 0;
    const grad = ctx.createRadialGradient(x, hz.y + hz.h / 2, 4, x, hz.y + hz.h / 2, 220);
    grad.addColorStop(0, flash ? "hsla(52, 100%, 80%, 0.8)" : "hsla(52, 100%, 70%, 0.3)");
    grad.addColorStop(1, "hsla(52, 100%, 70%, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, hz.y - 30, STAGE_W, hz.h + 60);
    return;
  }
  if (hz.state !== "drive") return;
  ctx.save();
  ctx.translate(hz.x, hz.y);
  if (hz.dir === -1) { ctx.translate(hz.w, 0); ctx.scale(-1, 1); }
  // Body
  ctx.fillStyle = "hsl(330, 80%, 35%)";
  ctx.fillRect(0, 12, hz.w, hz.h - 12);
  // Roof
  ctx.fillStyle = "hsl(330, 80%, 28%)";
  ctx.beginPath();
  ctx.moveTo(28, 12); ctx.lineTo(46, 0); ctx.lineTo(96, 0); ctx.lineTo(112, 12);
  ctx.closePath(); ctx.fill();
  // Window
  ctx.fillStyle = "hsl(200, 60%, 70%)";
  ctx.fillRect(48, 4, 46, 10);
  // Outline
  ctx.lineWidth = 3; ctx.strokeStyle = "hsl(0, 0%, 8%)";
  ctx.strokeRect(0, 12, hz.w, hz.h - 12);
  // Wheels
  ctx.fillStyle = "hsl(0, 0%, 8%)";
  ctx.beginPath(); ctx.arc(26, hz.h, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hz.w - 26, hz.h, 8, 0, Math.PI * 2); ctx.fill();
  // Headlight
  ctx.fillStyle = "hsl(52, 100%, 75%)";
  ctx.fillRect(hz.w - 8, 18, 6, 8);
  ctx.restore();
}

function drawGirder(ctx: CanvasRenderingContext2D, hz: GirderHazard) {
  const p = PLATFORMS[hz.platformIndex];
  if (!p) return;
  if (hz.state === "off") return;
  if (hz.state === "warn") {
    const flash = Math.floor(hz.timer / 4) % 2 === 0;
    ctx.fillStyle = flash ? "hsla(200, 100%, 70%, 0.8)" : "hsla(200, 100%, 70%, 0.2)";
    ctx.fillRect(p.x, p.y - 4, p.w, 4);
    return;
  }
  // ON: jagged electric arc on top of the girder
  ctx.save();
  ctx.strokeStyle = "hsl(200, 100%, 75%)";
  ctx.lineWidth = 2;
  ctx.shadowColor = "hsl(200, 100%, 75%)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  const segs = 24;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = p.x + t * p.w;
    const y = p.y - 4 + (i % 2 === 0 ? -3 : 3) * Math.random();
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawWarnArrow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.fillStyle = "hsl(0, 95%, 55%)";
  ctx.strokeStyle = "hsl(0, 0%, 8%)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 14);
  ctx.lineTo(x - 12, y);
  ctx.lineTo(x + 12, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawHazardDebug(ctx: CanvasRenderingContext2D, list: Hazard[]) {
  ctx.save();
  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = "hsl(120, 100%, 75%)";
  let y = STAGE_H - 70;
  for (const hz of list) {
    ctx.fillText(`${hz.kind} ${"state" in hz ? hz.state : ""} t=${"timer" in hz ? hz.timer : ""}`, 20, y);
    y += 12;
  }
  ctx.restore();
}