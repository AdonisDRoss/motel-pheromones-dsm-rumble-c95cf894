// Trent's rooftop hazards, drawn from the cut sheets (assets/stages/rooftop-*.webp):
//  - the AC blower on the roof blows a column of air that launches you up, then you fall back to the deck
//  - a live wire lying on the roof goes off every so often; jump over it
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { pace } from "./hazardPace";
import { markGround } from "./hazardZones";
import { STAGE_H } from "./types";
import acArt from "../assets/stages/rooftop-ac.webp";
import wireArt from "../assets/stages/rooftop-wire.webp";

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
// strip layouts: frame size, anchor point inside a frame, world units per strip px
// AC: frame 0 is the idle unit, 1 a puff, 2 a column, 3 a full column; the unit is about 80 px wide (a fighter is about 110 px tall)
const AC = { img: load(acArt), frames: 4, w: 187, h: 461, ax: 93, ay: 460, k: 0.47 };
// wire: four live arcs, about 160 px long
const WIRE = { img: load(wireArt), frames: 4, w: 362, h: 182, ax: 181, ay: 91, k: 0.51 };
const WIRE_LEN = 160;

const ROOF_FLOOR = STAGE_H - 80; // the roof deck (the default floor)
const AC_X = 720;
const WIRE_X = 1010;

const ready = (s) => s?.img && s.img.complete && s.img.naturalWidth;

// one frame of a strip, with its anchor at (x, y)
function drawFrame(ctx, s, frame, x, y, alpha = 1) {
  if (!ready(s)) {
    return;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.drawImage(s.img, frame * s.w, 0, s.w, s.h, -s.ax * s.k, -s.ay * s.k, s.w * s.k, s.h * s.k);
  ctx.restore();
}

// hit every fighter overlapping box once per swing; returns true if anyone got hit
function hitFighters(hz, box, fighters, out, spec) {
  let any = false;
  // the CPU's danger zone while this hazard is live (hazardZones.js)
  markGround(box.x, box.y, box.w, box.h);
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || hz.hit.includes(f)) {
      continue;
    }
    if (!rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 4, f.w - 8, f.h - 6)) {
      continue;
    }
    hz.hit.push(f);
    const fromX = box.x + box.w / 2;
    const owner = { x: fromX - 15, y: f.y, w: 30, h: 40, facing: fromX < f.x ? 1 : -1, attackKind: "heavy", move: null };
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: spec.dmg, knockback: spec.kb, angle: spec.angle, owner });
    if (spec.down && f.hitstun > 0) {
      f.floorTimer = 30;
    }
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: hz.kind, weight: spec.weight ?? "heavy" });
    any = true;
  }
  return any;
}

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// ---------- AC blower ----------
function tickAc(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "idle" && hz.t > hz.wait) {
    hz.phase = "warn";
    hz.t = 0;
  } else if (hz.phase === "warn" && hz.t > 42) {
    hz.phase = "blast";
    hz.t = 0;
    hz.hit = [];
  } else if (hz.phase === "blast") {
    const h = hz.t < 8 ? 140 : 200;
    // straight up, so anyone standing in the column is launched and falls back to the roof
    hitFighters(hz, { x: hz.g.x - 30, y: ROOF_FLOOR - h, w: 60, h }, fighters, out, { dmg: 6, kb: 8, angle: -Math.PI / 2, down: false, weight: "jab" });
    if (hz.t > 50) {
      hz.phase = "fade";
      hz.t = 0;
    }
  } else if (hz.phase === "fade" && hz.t > 30) {
    hz.phase = "idle";
    hz.t = 0;
    hz.wait = pace(rnd(260, 420));
  }
}
function drawAc(ctx, hz) {
  const frame = { idle: 0, warn: 1, blast: hz.t < 8 ? 2 : 3, fade: 2 }[hz.phase];
  drawFrame(ctx, AC, frame, hz.g.x, ROOF_FLOOR + 2);
}

// ---------- live wire ----------
function tickWire(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "off" && hz.t > hz.wait) {
    hz.phase = "warn";
    hz.t = 0;
  } else if (hz.phase === "warn" && hz.t > 45) {
    hz.phase = "on";
    hz.t = 0;
    hz.hit = [];
  } else if (hz.phase === "on") {
    // a jolt every half second; jump over it
    if (hz.t % 30 === 0) {
      hz.hit = [];
    }
    hitFighters(hz, { x: hz.g.x - WIRE_LEN / 2 + 6, y: ROOF_FLOOR - 20, w: WIRE_LEN - 12, h: 22 }, fighters, out, { dmg: 6, kb: 4, angle: -Math.PI / 2 + 0.2, weight: "jab" });
    if (hz.t % 5 === 0) {
      burstAt(hz.g.x - WIRE_LEN / 2 + Math.random() * WIRE_LEN, ROOF_FLOOR - 6, 1);
    }
    if (hz.t > 80) {
      hz.phase = "off";
      hz.t = 0;
      hz.wait = pace(rnd(300, 460));
    }
  }
}
function drawWire(ctx, hz) {
  const y = ROOF_FLOOR - 8;
  // dead wire is faint, flickers while it warns, and cycles bright while live
  if (hz.phase === "off") {
    drawFrame(ctx, WIRE, 0, hz.g.x, y, 0.3);
  } else if (hz.phase === "warn") {
    drawFrame(ctx, WIRE, Math.floor(hz.t / 6) % 2, hz.g.x, y, 0.6);
  } else {
    drawFrame(ctx, WIRE, Math.floor(hz.t / 4) % 4, hz.g.x, y, 1);
  }
}

export function makeRooftopHazards() {
  return [
    { kind: "ac", g: { x: AC_X }, phase: "idle", t: 0, wait: pace(200), hit: [] },
    { kind: "wire", g: { x: WIRE_X }, phase: "off", t: 0, wait: pace(300), hit: [] },
  ];
}

export function tickRooftopHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "ac") {
      tickAc(hz, fighters, out);
    } else if (hz.kind === "wire") {
      tickWire(hz, fighters, out);
    }
  }
  return out;
}

export function drawRooftopHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "ac") {
      drawAc(ctx, hz);
    } else if (hz.kind === "wire") {
      drawWire(ctx, hz);
    }
  }
}
