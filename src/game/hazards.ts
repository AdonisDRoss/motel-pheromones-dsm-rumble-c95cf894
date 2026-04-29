import { PLATFORMS, PLATFORM_INDEX } from "./stage";
import { Fighter, STAGE_H, STAGE_W } from "./types";
import { applyHit, type Hitbox } from "./fighter";
import { isDebug } from "./debug";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";

/**
 * Stage hazards for Lefty's Street.
 *
 * Hazard roster:
 *   - sign:   Falling neon "L" letter from the LEFTY'S marquee
 *   - vent:   Steam burst from a sidewalk grate near the dumpster
 *   - wire:   Sparking live power line snaking across the street (right side)
 *   - girder: Electrified AC fan housing perch (high mid-left)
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

export type HazardKind = "sign" | "vent" | "wire" | "girder";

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

interface WireHazard {
  kind: "wire";
  state: "off" | "warn" | "on";
  timer: number;
  /** World endpoints of the sagging power line. */
  x1: number; y1: number;
  x2: number; y2: number;
  sag: number;     // pixels of mid-span droop
}

interface GirderHazard {
  kind: "girder";
  state: "off" | "warn" | "on";
  timer: number;
  /** Index into PLATFORMS of the pass-through girder we electrify. */
  platformIndex: number;
}

export type Hazard = SignHazard | VentHazard | WireHazard | GirderHazard;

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

const SIGN_CYCLE = 60 * 10;  // every ~10s
const SIGN_WARN  = 45;        // 0.75s telegraph
const SIGN_FALL_SPEED = 9;
const SIGN_DMG = 10;          // heavier impact — falling neon letter

const VENT_CYCLE = 60 * 5;   // every 5s
const VENT_WARN  = 35;
const VENT_ACTIVE = 30;
const VENT_MAX_H = 110;

const WIRE_OFF  = 60 * 6;
const WIRE_WARN = 40;
const WIRE_ON   = 75;
const WIRE_DMG  = 6;

const GIRDER_OFF = 60 * 5;
const GIRDER_WARN = 40;
const GIRDER_ON = 90;

export function makeHazards(): Hazard[] {
  // Falling neon "L" drops from the marquee, lands on the SUV roof or street.
  const suv = PLATFORMS[PLATFORM_INDEX.suv];
  const signX = Math.round(STAGE_W * 0.48); // under the marquee

  // Sidewalk steam grate near the dumpster (street level).
  const ventX = Math.round(STAGE_W * 0.28);
  const ventGroundY = FLOOR_TOP;

  // Sparking live power line snaking across the right side of the street.
  const wireX1 = Math.round(STAGE_W * 0.62);
  const wireY1 = FLOOR_TOP - 4;
  const wireX2 = suv ? suv.x + suv.w + 40 : Math.round(STAGE_W * 0.95);
  const wireY2 = FLOOR_TOP - 6;

  // Electrified AC fan housing as the dramatic high-ground hazard.
  const girderIndex = PLATFORM_INDEX.fan;

  return [
    {
      kind: "sign",
      state: "idle",
      timer: SIGN_CYCLE - 60,
      x: signX,
      y: 70,
      w: 70,
      h: 70,
    },
    {
      kind: "vent",
      state: "idle",
      timer: VENT_CYCLE / 2,
      x: ventX,
      groundY: ventGroundY,
      w: 56,
      h: 0,
    },
    {
      kind: "wire",
      state: "off",
      timer: WIRE_OFF / 2,
      x1: wireX1, y1: wireY1,
      x2: wireX2, y2: wireY2,
      sag: 14,
    },
    {
      kind: "girder",
      state: "off",
      timer: GIRDER_OFF,
      platformIndex: girderIndex,
    },
    // Second electrified perch — penthouse antenna up top.
    {
      kind: "girder",
      state: "off",
      timer: GIRDER_OFF + 90,
      platformIndex: PLATFORM_INDEX.penthouse,
    },
    // Second falling sign over the marquee rooftop.
    {
      kind: "sign",
      state: "idle",
      timer: SIGN_CYCLE - 200,
      x: Math.round(STAGE_W * 0.62),
      y: 60,
      w: 60,
      h: 60,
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
      case "wire":   tickWire(hz, fighters, out); break;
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
    // Damage column while the letter is falling.
    const colX = hz.x - hz.w / 2;
    const hb = makeHitbox(colX, hz.y, hz.w, hz.h, hz.y);
    hb.damage = SIGN_DMG;
    tryHit(hb, fighters, "sign", out);
    // Land on the topmost surface directly under the letter (rooftops too).
    let landY = FLOOR_TOP - hz.h;
    for (const p of PLATFORMS) {
      if (hz.x >= p.x && hz.x <= p.x + p.w) {
        const candidate = p.y - hz.h;
        if (candidate < landY && candidate > hz.y - 200) landY = candidate;
      }
    }
    if (hz.y >= landY) {
      hz.y = landY;
      hz.state = "settle";
      hz.timer = 35;
      // Impact: debris burst + screen shake.
      burstAt(hz.x, hz.y + hz.h, 3);
      burstAt(hz.x - 20, hz.y + hz.h, 2);
      burstAt(hz.x + 20, hz.y + hz.h, 2);
      addTrauma(0.35);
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
    if (hz.timer % 4 === 0 && hz.h > 20) {
      burstAt(hz.x + (Math.random() - 0.5) * hz.w, hz.groundY - hz.h * 0.7, 1);
    }
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = VENT_CYCLE;
      hz.h = 0;
    }
  }
}

/* ---------- Wire (live power line) ---------- */
function wireMidY(hz: WireHazard): number {
  return (hz.y1 + hz.y2) / 2 + hz.sag;
}
function tickWire(hz: WireHazard, fighters: Fighter[], out: HazardHit[]) {
  hz.timer--;
  if (hz.state === "off") {
    if (hz.timer <= 0) { hz.state = "warn"; hz.timer = WIRE_WARN; }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) { hz.state = "on"; hz.timer = WIRE_ON; }
  } else if (hz.state === "on") {
    // Damage strip: tight band along the catenary midline. Approximate with
    // a thin AABB across the wire span — readable + cheap.
    const minX = Math.min(hz.x1, hz.x2);
    const maxX = Math.max(hz.x1, hz.x2);
    const midY = wireMidY(hz);
    const hb = makeHitbox(minX, midY - 8, maxX - minX, 16, midY);
    hb.damage = WIRE_DMG;
    tryHit(hb, fighters, "wire", out);
    if (hz.timer % 3 === 0) {
      const t = Math.random();
      const sx = hz.x1 + (hz.x2 - hz.x1) * t;
      const sy = hz.y1 + (hz.y2 - hz.y1) * t + hz.sag * 4 * t * (1 - t);
      burstAt(sx, sy, 1);
    }
    if (hz.timer <= 0) {
      hz.state = "off";
      hz.timer = WIRE_OFF;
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
      if (hz.timer % 4 === 0) {
        burstAt(p.x + Math.random() * p.w, p.y - 4, 1);
      }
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
      case "wire":   drawWire(ctx, hz); break;
      case "girder": drawGirder(ctx, hz); break;
    }
  }
  if (isDebug()) drawHazardDebug(ctx, list);
}

function drawSign(ctx: CanvasRenderingContext2D, hz: SignHazard) {
  // Hanging chains while the letter is still attached up top.
  if (hz.state === "idle" || hz.state === "warn") {
    ctx.strokeStyle = "hsl(0, 0%, 12%)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hz.x - 16, 0);
    ctx.lineTo(hz.x - 16, hz.y);
    ctx.moveTo(hz.x + 16, 0);
    ctx.lineTo(hz.x + 16, hz.y);
    ctx.stroke();
  }
  const flash = hz.state === "warn" && Math.floor(hz.timer / 5) % 2 === 0;
  ctx.save();
  ctx.translate(hz.x - hz.w / 2, hz.y);
  // Hot-pink neon "L" letter from the LEFTY'S sign.
  ctx.fillStyle = flash ? "hsl(52, 100%, 70%)" : "hsl(330, 95%, 55%)";
  ctx.fillRect(0, 0, hz.w, hz.h);
  ctx.strokeStyle = "hsl(0, 0%, 8%)";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, hz.w, hz.h);
  ctx.fillStyle = "hsl(52, 100%, 65%)";
  ctx.font = "bold 44px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("L", hz.w / 2, hz.h / 2 + 2);
  ctx.restore();
  if (hz.state === "warn") {
    drawWarnArrow(ctx, hz.x, hz.y + hz.h + 12);
  }
  if (hz.state === "settle") {
    ctx.fillStyle = "hsla(45, 25%, 90%, 0.5)";
    ctx.beginPath();
    const py = hz.y + hz.h;
    ctx.arc(hz.x - 30, py - 4, 14, 0, Math.PI * 2);
    ctx.arc(hz.x + 30, py - 4, 16, 0, Math.PI * 2);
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

/** Draw a sagging power-line catenary between (x1,y1) and (x2,y2). */
function drawCatenary(
  ctx: CanvasRenderingContext2D,
  hz: WireHazard,
  color: string,
  width: number,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  const segs = 20;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = hz.x1 + (hz.x2 - hz.x1) * t;
    // Parabolic sag, max at midpoint.
    const baseY = hz.y1 + (hz.y2 - hz.y1) * t;
    const y = baseY + hz.sag * 4 * t * (1 - t);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawWire(ctx: CanvasRenderingContext2D, hz: WireHazard) {
  // Always draw the dead wire so players can read its position.
  drawCatenary(ctx, hz, "hsl(0, 0%, 10%)", 3);
  if (hz.state === "warn") {
    const flash = Math.floor(hz.timer / 4) % 2 === 0;
    drawCatenary(
      ctx, hz,
      flash ? "hsla(200, 100%, 70%, 0.9)" : "hsla(200, 100%, 70%, 0.25)",
      4,
    );
  } else if (hz.state === "on") {
    ctx.save();
    ctx.shadowColor = "hsl(200, 100%, 75%)";
    ctx.shadowBlur = 12;
    drawCatenary(ctx, hz, "hsl(200, 100%, 78%)", 4);
    // Jittery overlay arc for crackle.
    ctx.strokeStyle = "hsl(52, 100%, 80%)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const segs = 30;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = hz.x1 + (hz.x2 - hz.x1) * t + (Math.random() - 0.5) * 4;
      const baseY = hz.y1 + (hz.y2 - hz.y1) * t;
      const y = baseY + hz.sag * 4 * t * (1 - t) + (Math.random() - 0.5) * 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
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