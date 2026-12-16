// The Stadium's hazards: three pyro jets in the arena floor, like the ones at a rock show.
// Each jet sputters and glows on the floor (warn), then blasts a column of fire (blast). They fire one at a time, in a
// shuffled order, so there is always somewhere safe to stand. Anyone in the column is burned and launched.
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { pace } from "./hazardPace";
import { markGround } from "./hazardZones";
import { STADIUM_FLOOR_Y } from "./stages/Stage_21_Stadium";

const RING_TOP = STADIUM_FLOOR_Y; // the feet line on the arena floor

const JET_XS = [210, 512, 814];
const COL_W = 52;
const COL_H = 170;
const WARN = 50;
const BLAST = 44;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export function makeStadiumHazards() {
  return JET_XS.map((x, i) => ({ kind: "pyro", g: { x }, phase: "idle", t: 0, wait: pace(420 + i * 260), hit: [] }));
}

function tickJet(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "idle" && hz.t > hz.wait) {
    hz.phase = "warn";
    hz.t = 0;
  } else if (hz.phase === "warn") {
    markGround(hz.g.x - COL_W / 2, RING_TOP - COL_H, COL_W, COL_H); // the CPU keeps clear while it warns
    if (hz.t > WARN) {
      hz.phase = "blast";
      hz.t = 0;
      hz.hit = [];
      addTrauma(0.3);
    }
  } else if (hz.phase === "blast") {
    const h = COL_H * Math.min(1, hz.t / 6);
    const box = { x: hz.g.x - COL_W / 2, y: RING_TOP - h, w: COL_W, h };
    markGround(box.x, box.y, box.w, box.h);
    for (const f of fighters) {
      if (f.ko || f.invuln > 0 || hz.hit.includes(f)) {
        continue;
      }
      if (!rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 4, f.w - 8, f.h - 6)) {
        continue;
      }
      hz.hit.push(f);
      const owner = { x: hz.g.x - 15, y: f.y, w: 30, h: 40, facing: hz.g.x < f.x ? 1 : -1, attackKind: "heavy", move: null };
      applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: 9, knockback: 7, angle: -Math.PI / 2 + (hz.g.x < f.x ? 0.35 : -0.35), owner });
      out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "pyro", weight: "heavy" });
    }
    if (hz.t % 4 === 0) {
      burstAt(hz.g.x + (Math.random() - 0.5) * COL_W, RING_TOP - Math.random() * h, 1);
    }
    if (hz.t > BLAST) {
      hz.phase = "idle";
      hz.t = 0;
      hz.wait = pace(rnd(780, 1000)); // the other two fire in between
    }
  }
}

export function tickStadiumHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "pyro") {
      tickJet(hz, fighters, out);
    }
  }
  return out;
}

function flame(ctx, x, base, w, h, t) {
  const g = ctx.createLinearGradient(0, base, 0, base - h);
  g.addColorStop(0, "rgba(255,240,170,0.95)");
  g.addColorStop(0.35, "rgba(255,160,40,0.9)");
  g.addColorStop(0.8, "rgba(220,50,20,0.6)");
  g.addColorStop(1, "rgba(120,20,10,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, base);
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const sway = Math.sin(t * 0.5 + p * 7) * 6 * p;
    ctx.lineTo(x - (w / 2) * (1 - p * 0.75) + sway, base - h * p);
  }
  for (let i = steps; i >= 0; i--) {
    const p = i / steps;
    const sway = Math.sin(t * 0.5 + p * 7 + 2) * 6 * p;
    ctx.lineTo(x + (w / 2) * (1 - p * 0.75) + sway, base - h * p);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawStadiumHazards(ctx, list) {
  for (const hz of list) {
    const x = hz.g.x;
    const y = RING_TOP;
    ctx.save();
    // the nozzle in the mat, always visible
    ctx.fillStyle = "#2a2a30";
    ctx.fillRect(x - 9, y - 2, 18, 5);
    ctx.fillStyle = hz.phase === "idle" ? "#555" : "#ff7a1a";
    ctx.fillRect(x - 5, y - 3, 10, 2);
    if (hz.phase === "warn") {
      // sputtering sparks and a growing glow on the mat, then the flare right before the blast
      const k = hz.t / WARN;
      const on = Math.floor(hz.t / 4) % 2 === 0 || k > 0.8;
      ctx.globalAlpha = 0.25 + 0.5 * k;
      ctx.fillStyle = "#ff8a2a";
      ctx.fillRect(x - COL_W / 2, y - 3, COL_W, 3);
      if (on) {
        flame(ctx, x, y, 10 + k * 14, 14 + k * 34, hz.t);
      }
    } else if (hz.phase === "blast") {
      const h = COL_H * Math.min(1, hz.t / 6) * (hz.t > BLAST - 8 ? (BLAST - hz.t) / 8 : 1);
      ctx.globalCompositeOperation = "lighter";
      flame(ctx, x, y, COL_W, Math.max(0, h), hz.t);
      ctx.globalAlpha = 0.35;
      flame(ctx, x, y, COL_W * 0.55, Math.max(0, h * 0.8), hz.t + 3);
    }
    ctx.restore();
  }
}
