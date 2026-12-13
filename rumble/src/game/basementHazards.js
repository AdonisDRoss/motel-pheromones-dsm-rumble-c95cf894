// Basement Party hazards. Both are slow on purpose (see hazardPace.js):
//  - the bonfire on the backyard deck sits as logs, then flares up into a tall fire for a moment and dies down
//  - the live PA cable on the basement floor sparks, then arcs across the floor for a moment
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { pace } from "./hazardPace";
import { markGround, markOverhead } from "./hazardZones";
import fireArt from "../assets/stages/basement-fire.webp";
import djArt from "../assets/stages/dj-table.webp";
import recordArt from "../assets/stages/dj-record.webp";
import { BASEMENT_FIRE_X, BASEMENT_FIRE_Y, BASEMENT_FLOOR_Y, BASEMENT_W, BASEMENT_ZAP } from "./stages/Stage_07_Basement";

// the flare: six frames from the fire sprite strip (basement-fire.webp), rising from low embers to the peak
// (frame 3, 118 px) and dying back down (frames 4 and 5). Each frame's flame height is its hitbox height.
const FIRE_CW = 64;
const FIRE_CH = 120;
const FIRE_HEIGHTS = [59, 76, 101, 118, 89, 62];
const fireImg = typeof Image !== "undefined" ? new Image() : null;
if (fireImg) {
  fireImg.src = fireArt;
}
const FIRE_WARN = 40;
const FIRE_RISE = 16;
const FIRE_BURST = 72;
const FIRE_FALL = 18;
const FIRE_DMG = 8;
const FIRE_KB = 4;

const ZAP_WARN = 40;
const ZAP_ACTIVE = 34;
const ZAP_H = 62;
const ZAP_DMG = 6;
const ZAP_KB = 3;

// DJ Du Bee on the right side of the floor, under the stairs. He's mirrored so he throws left, toward the fighters.
// When he bumps his table, a record flies out of his hand, arcs across the floor and lands.
const DJ_CW = 98;
const DJ_CH = 128;
const DJ_FEET = 124;
const DJ_LEFT = 831;
const DJ_FEET_Y = BASEMENT_FLOOR_Y - 14;
const DJ_HAND = { x: 85, y: 48 };
const DJ_BUMP = 36;
const DJ_THROW = 10;
const DJ_RECOVER = 40;
const REC_HIT = 30;
const REC_DMG = 7;
const REC_KB = 5;
const REC_VX = -6.5;
const REC_VY = -4.5;
const REC_G = 0.22;
const djImg = typeof Image !== "undefined" ? new Image() : null;
if (djImg) {
  djImg.src = djArt;
}
const recImg = typeof Image !== "undefined" ? new Image() : null;
if (recImg) {
  recImg.src = recordArt;
}

const restFor = (base) => pace(base + Math.floor(Math.random() * base * 0.4));

export function makeBasementHazards() {
  return [
    { kind: "bonfire", phase: "rest", t: 0, wait: restFor(360), h: 0, hit: [] },
    { kind: "zap", phase: "rest", t: 0, wait: restFor(300), arcs: [], hit: [] },
    { kind: "dj", phase: "rest", t: 0, wait: restFor(300), frame: 0, recs: [] },
  ];
}

function hitFighters(hb, fighters, out, kind, angle) {
  // the CPU's danger zone (hazardZones.js): the record is thrown through the air, the fire and the cable are on the floor
  if (kind === "record") {
    markOverhead(hb.x, hb.y, hb.w, hb.h);
  } else {
    markGround(hb.x, hb.y, hb.w, hb.h);
  }
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || f.hitstun > 0) {
      continue;
    }
    if (rectsOverlap(hb.x, hb.y, hb.w, hb.h, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
      const owner = { facing: 1, x: hb.x, y: hb.y, w: hb.w, h: hb.h, damage: 0 };
      applyHit(f, { x: hb.x, y: hb.y, w: hb.w, h: hb.h, damage: hb.damage, knockback: hb.knockback, angle, owner });
      out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind });
    }
  }
}

function tickBonfire(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "rest") {
    if (hz.t > hz.wait) {
      hz.phase = "warn";
      hz.t = 0;
    }
    return;
  }
  if (hz.phase === "warn") {
    if (hz.t > FIRE_WARN) {
      hz.phase = "burst";
      hz.t = 0;
    }
    return;
  }
  // burst: rise through frames 0 to 3, flicker on the peak (2 and 3), then die down through 4 and 5
  const fallAt = FIRE_BURST - FIRE_FALL;
  if (hz.t < FIRE_RISE) {
    hz.frame = Math.min(3, Math.floor((hz.t / FIRE_RISE) * 4));
  } else if (hz.t < fallAt) {
    hz.frame = (hz.t >> 3) % 2 ? 3 : 2;
  } else {
    hz.frame = hz.t < fallAt + FIRE_FALL / 2 ? 4 : 5;
  }
  hz.h = FIRE_HEIGHTS[hz.frame];
  // every frame of the burst hits, including the low embers at the start and end
  hitFighters({ x: BASEMENT_FIRE_X - 30, y: BASEMENT_FIRE_Y - hz.h, w: 60, h: hz.h, damage: FIRE_DMG, knockback: FIRE_KB }, fighters, out, "bonfire", -Math.PI / 2);
  if (hz.t % 5 === 0) {
    burstAt(BASEMENT_FIRE_X + (Math.random() - 0.5) * 40, BASEMENT_FIRE_Y - hz.h * 0.8, 1);
  }
  if (hz.t > FIRE_BURST) {
    hz.phase = "rest";
    hz.t = 0;
    hz.h = 0;
    hz.wait = restFor(360);
  }
}

function tickZap(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "rest") {
    if (hz.t > hz.wait) {
      hz.phase = "warn";
      hz.t = 0;
    }
    return;
  }
  if (hz.phase === "warn") {
    if (hz.t > ZAP_WARN) {
      hz.phase = "active";
      hz.t = 0;
    }
    return;
  }
  // active: a fresh jagged arc each frame between the two ends of the cable
  hz.arcs = [];
  for (let i = 0; i <= 8; i++) {
    hz.arcs.push({ x: BASEMENT_ZAP.x1 + ((BASEMENT_ZAP.x2 - BASEMENT_ZAP.x1) * i) / 8, y: (i === 0 || i === 8) ? 0 : -Math.random() * ZAP_H });
  }
  hitFighters({ x: BASEMENT_ZAP.x1, y: BASEMENT_ZAP.floorY - ZAP_H, w: BASEMENT_ZAP.x2 - BASEMENT_ZAP.x1, h: ZAP_H, damage: ZAP_DMG, knockback: ZAP_KB }, fighters, out, "zap", -Math.PI / 2);
  if (hz.t > ZAP_ACTIVE) {
    hz.phase = "rest";
    hz.t = 0;
    hz.arcs = [];
    hz.wait = restFor(300);
  }
}

function tickDj(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "rest") {
    if (hz.t > hz.wait) {
      hz.phase = "bump";
      hz.t = 0;
    }
  } else if (hz.phase === "bump") {
    if (hz.t > DJ_BUMP) {
      hz.phase = "throw";
      hz.t = 0;
      // the record leaves his hand as the throw starts
      hz.recs.push({ x: DJ_LEFT + (DJ_CW - DJ_HAND.x), y: DJ_FEET_Y - DJ_FEET + DJ_HAND.y, vx: REC_VX, vy: REC_VY, t: 0, done: false });
    }
  } else if (hz.phase === "throw") {
    if (hz.t > DJ_THROW) {
      hz.phase = "recover";
      hz.t = 0;
    }
  } else if (hz.t > DJ_RECOVER) {
    hz.phase = "rest";
    hz.t = 0;
    hz.wait = restFor(300);
  }
  hz.frame = hz.phase === "bump" ? 1 : hz.phase === "throw" ? 2 : hz.phase === "recover" ? 3 : 0;
  // each flying record arcs left, hits the first fighter in its path, and is gone when it lands or leaves the floor
  for (const r of hz.recs) {
    r.t++;
    r.vy += REC_G;
    r.x += r.vx;
    r.y += r.vy;
    const before = out.length;
    hitFighters({ x: r.x - REC_HIT / 2, y: r.y - REC_HIT / 2, w: REC_HIT, h: REC_HIT, damage: REC_DMG, knockback: REC_KB }, fighters, out, "record", Math.PI);
    if (out.length > before) {
      r.done = true;
    }
    if (r.y >= BASEMENT_FLOOR_Y - 4 || r.x < -40 || r.x > BASEMENT_W + 40) {
      if (!r.done) {
        burstAt(r.x, Math.min(r.y, BASEMENT_FLOOR_Y - 4), 1);
      }
      r.done = true;
    }
  }
  hz.recs = hz.recs.filter((r) => !r.done);
}

export function tickBasementHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "bonfire") {
      tickBonfire(hz, fighters, out);
    } else if (hz.kind === "zap") {
      tickZap(hz, fighters, out);
    } else if (hz.kind === "dj") {
      tickDj(hz, fighters, out);
    }
  }
  return out;
}

// three nested tongues of flame: red outside, orange, yellow core, all flickering
function drawFlame(ctx, x, baseY, h, t) {
  const layers = [["hsl(8,90%,46%)", 1], ["hsl(28,100%,56%)", 0.7], ["hsl(50,100%,78%)", 0.42]];
  for (const [col, k] of layers) {
    const w = 34 * k;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w, baseY);
    for (let i = 0; i <= 6; i++) {
      const px = x - w + (2 * w * i) / 6;
      const py = baseY - h * k * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.3 + i * 1.3)));
      ctx.lineTo(px, py);
    }
    ctx.lineTo(x + w, baseY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLogs(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = "#4a2a16";
  ctx.fillRect(x - 26, y - 8, 52, 7);
  ctx.fillStyle = "#6b3f20";
  ctx.fillRect(x - 20, y - 14, 40, 7);
  ctx.fillStyle = "#2b180c";
  ctx.fillRect(x - 30, y - 2, 60, 4);
  ctx.restore();
}

function drawBonfire(ctx, hz, t) {
  drawLogs(ctx, BASEMENT_FIRE_X, BASEMENT_FIRE_Y);
  if (hz.phase === "warn") {
    // a few embers and a small flicker before it goes up
    ctx.save();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = `hsla(${30 + i * 6},100%,60%,${0.5 + 0.5 * Math.sin(t * 0.4 + i)})`;
      ctx.fillRect(BASEMENT_FIRE_X - 18 + i * 12, BASEMENT_FIRE_Y - 10 - (t % 14) - i * 2, 2, 2);
    }
    ctx.restore();
  } else if (hz.phase === "burst" && hz.h > 2) {
    if (fireImg && fireImg.complete && fireImg.naturalWidth) {
      // the sprite frame for this moment of the flare, its base sitting on the deck
      ctx.drawImage(fireImg, hz.frame * FIRE_CW, 0, FIRE_CW, FIRE_CH, BASEMENT_FIRE_X - FIRE_CW / 2, BASEMENT_FIRE_Y - FIRE_CH + 1, FIRE_CW, FIRE_CH);
    } else {
      drawFlame(ctx, BASEMENT_FIRE_X, BASEMENT_FIRE_Y - 4, hz.h, t);
    }
  }
}

function drawZap(ctx, hz, t) {
  const { x1, x2, floorY } = BASEMENT_ZAP;
  ctx.save();
  if (hz.phase === "warn") {
    // a live cable sparking on the floor, flashing a little brighter as it gets closer
    ctx.strokeStyle = `rgba(120,220,255,${0.3 + 0.3 * Math.sin(t * 0.8)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, floorY - 2);
    ctx.lineTo(x2, floorY - 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "#bff3ff";
      ctx.fillRect(x1 + ((x2 - x1) * ((t * 7 + i * 61) % 100)) / 100, floorY - 4 - (t % 3), 2, 2);
    }
  } else if (hz.phase === "active" && hz.arcs.length) {
    ctx.lineJoin = "round";
    ctx.shadowColor = "#7fe6ff";
    ctx.shadowBlur = 10;
    ctx.strokeStyle = "#7fe6ff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    hz.arcs.forEach((p, i) => (i ? ctx.lineTo(p.x, floorY - 2 + p.y) : ctx.moveTo(p.x, floorY - 2 + p.y)));
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawDj(ctx, hz, t) {
  if (djImg && djImg.complete && djImg.naturalWidth) {
    const cw = djImg.naturalWidth / 4;
    ctx.save();
    // mirrored: the cell's left edge lands on DJ_LEFT + cw, so he faces and throws toward the fighters
    ctx.translate(DJ_LEFT + cw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(djImg, hz.frame * cw, 0, cw, djImg.naturalHeight, 0, DJ_FEET_Y - DJ_FEET, cw, DJ_CH);
    ctx.restore();
  }
  if (recImg && recImg.complete && recImg.naturalWidth) {
    const cw = recImg.naturalWidth / 4;
    const ch = recImg.naturalHeight;
    for (const r of hz.recs) {
      // spin through the four record frames
      const f = Math.floor(r.t / 3) % 4;
      ctx.drawImage(recImg, f * cw, 0, cw, ch, r.x - cw / 2, r.y - ch / 2, cw, ch);
    }
  }
}

export function drawBasementHazards(ctx, list, t = Date.now() / 16) {
  for (const hz of list) {
    if (hz.kind === "bonfire") {
      drawBonfire(ctx, hz, t);
    } else if (hz.kind === "zap") {
      drawZap(ctx, hz, t);
    } else if (hz.kind === "dj") {
      drawDj(ctx, hz, t);
    }
  }
}
