// The downtown train's hazard: a neon warning sign on a pole bolted to the roof. Its pole's base is hidden behind the roof edge,
// so it reads as mounted on the train. It sparks, the pole snaps, and the sign topples over the roof edge, sweeping through whoever
// is under its arc. Then it drops out of sight behind the train, and after a while it comes back up on its pole.
// The art is train-sign.webp (the WESTCATE sign with its text removed and a neon warning triangle in the panel).
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { pace } from "./hazardPace";
import { STAGE_H, STAGE_W } from "./types";
import signArt from "../assets/stages/train-sign.webp";

const FLOOR_TOP = STAGE_H - 80; // the roof

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};

// the file is 480 x 528. The anchor (ax, ay) is the pole at the roof line, and k is world px per file px
const SIGN = { img: load(signArt), w: 480, h: 528, ax: 65, ay: 523, k: 0.44 };
const SIGN_X = 560; // the pole's x on the roof
const SIGN_TOP = SIGN.ay * SIGN.k; // how far the sign's top stands above the roof

const WARN = 56; // frames of sparks before the pole snaps
const FALL = 22; // frames for the sign to topple over the roof edge
const GONE = 14; // frames the sign takes to drop out of sight behind the train
const RUBBLE = pace(150); // frames it stays out of sight before it comes back up
const SWEEP_S = [60, 120, 180, 225]; // points along the sign, from the pole up, that hit while it falls

function rnd(a, b) {
  return a + Math.floor(Math.random() * (b - a + 1));
}

export function makeTrainHazards() {
  return [{ kind: "train-sign", phase: "hang", t: 0, wait: pace(380), dir: 1, theta: 0, fresh: false, hit: [] }];
}

// one hit per fighter per fall, as the other hazards do
function hitFighters(hz, box, fighters, out, spec) {
  let any = false;
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || hz.hit.includes(f)) {
      continue;
    }
    if (!rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 4, f.w - 8, f.h - 6)) {
      continue;
    }
    hz.hit.push(f);
    const fromX = spec.fromX ?? box.x + box.w / 2;
    const owner = { x: fromX - 15, y: f.y, w: 30, h: 40, facing: fromX < f.x ? 1 : -1, attackKind: "heavy", move: null };
    const away = f.x + f.w / 2 >= fromX ? 1 : -1;
    const angle = spec.angle ?? (away > 0 ? -0.6 : Math.PI + 0.6);
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: spec.dmg, knockback: spec.kb, angle, owner });
    if (spec.down && f.hitstun > 0) {
      f.floorTimer = 30;
    }
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: hz.kind, weight: spec.weight ?? "heavy" });
    any = true;
  }
  return any;
}

// the sign's swept points above the roof hit whoever is under them
function sweep(hz, fighters, out) {
  for (const s of SWEEP_S) {
    const px = SIGN_X + hz.dir * s * Math.sin(hz.theta);
    const py = FLOOR_TOP - s * Math.cos(hz.theta);
    if (py > FLOOR_TOP - 4) {
      continue;
    }
    hitFighters(hz, { x: px - 22, y: py - 22, w: 44, h: 44 }, fighters, out, { dmg: 11, kb: 6, down: true, fromX: SIGN_X });
  }
}

function tickSign(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "hang") {
    if (hz.t > hz.wait) {
      hz.phase = "warn";
      hz.t = 0;
      hz.dir = Math.random() < 0.5 ? -1 : 1;
    }
  } else if (hz.phase === "warn") {
    if (hz.t % 6 === 0) {
      burstAt(SIGN_X + 40, FLOOR_TOP - SIGN_TOP + 10, 1);
    }
    if (hz.t > WARN) {
      hz.phase = "fall";
      hz.t = 0;
      hz.hit = [];
    }
  } else if (hz.phase === "fall") {
    const u = Math.min(1, hz.t / FALL);
    hz.theta = (Math.PI / 2) * u * u; // it gathers speed as it goes over
    if (u > 0.2) {
      sweep(hz, fighters, out);
    }
    if (hz.t >= FALL) {
      hz.phase = "gone";
      hz.t = 0;
      addTrauma(0.3);
      burstAt(SIGN_X, FLOOR_TOP - 4, 3);
    }
  } else if (hz.phase === "gone") {
    if (hz.t > GONE) {
      hz.phase = "rubble";
      hz.t = 0;
    }
  } else if (hz.phase === "rubble") {
    if (hz.t > RUBBLE) {
      hz.phase = "hang";
      hz.fresh = true;
      hz.t = 0;
      hz.theta = 0;
      hz.wait = pace(rnd(520, 820));
    }
  }
}

// a pink "!" over the spot that is about to fire, flashing as the other hazards do
function warnMark(ctx, x, y, t) {
  if (Math.floor(t / 8) % 2) {
    return;
  }
  ctx.save();
  ctx.font = "bold 22px Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#000";
  ctx.fillStyle = "#ff3db4";
  ctx.strokeText("!", x, y);
  ctx.fillText("!", x, y);
  ctx.restore();
}

function drawSign(ctx, hz) {
  if (!SIGN.img || !SIGN.img.complete || !SIGN.img.naturalWidth) {
    return;
  }
  if (hz.phase === "rubble") {
    return;
  }
  let theta = 0;
  let alpha = 1;
  if (hz.phase === "fall") {
    theta = hz.theta * hz.dir;
  } else if (hz.phase === "gone") {
    theta = (Math.PI / 2) * hz.dir;
    alpha = Math.max(0, 1 - hz.t / GONE);
  } else if (hz.phase === "hang" && hz.fresh) {
    alpha = Math.min(1, hz.t / 20); // it fades back in on its pole
  }
  if (alpha <= 0) {
    return;
  }
  ctx.save();
  // everything under the roof line is hidden: the pole's base sits behind the train
  ctx.beginPath();
  ctx.rect(-400, -400, STAGE_W + 800, FLOOR_TOP + 400);
  ctx.clip();
  ctx.translate(SIGN_X, FLOOR_TOP);
  ctx.rotate(theta);
  ctx.globalAlpha = alpha;
  ctx.drawImage(SIGN.img, -SIGN.ax * SIGN.k, -SIGN.ay * SIGN.k, SIGN.w * SIGN.k, SIGN.h * SIGN.k);
  ctx.restore();
  if (hz.phase === "warn") {
    warnMark(ctx, SIGN_X + 40, FLOOR_TOP - SIGN_TOP - 20, hz.t);
  }
}

export function tickTrainHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "train-sign") {
      tickSign(hz, fighters, out);
    }
  }
  return out;
}

export function drawTrainHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "train-sign") {
      drawSign(ctx, hz);
    }
  }
}
