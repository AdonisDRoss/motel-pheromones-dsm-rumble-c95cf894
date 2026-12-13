// The downtown train's hazard: a neon warning sign on a pole that rises from behind the train, every couple of screens along the run.
// The pole's base is hidden behind the roof edge, so the sign reads as mounted on the train. When a fighter gets close it sparks,
// then the sign rises up on its pole and stands at head height. Standing under the panel gets hit; ducking lets it pass over.
// After it has stood a while it snaps over the roof edge, sweeping whoever is under its arc, and drops out of sight behind the
// train. It stays down until the fighters have moved well away.
// The art is train-sign.webp (the WESTCATE sign with its text removed and a neon warning triangle in the panel).
import { applyHit, getHurtbox, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { STAGE_H } from "./types";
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

// the file is 480 x 528. (ax, ay) is the pole's base in the file and k is world px per file px
const SIGN = { img: load(signArt), w: 480, h: 528, ax: 65, ay: 523, k: 0.44 };
// the pole's base sits this far below the roof, so everything under the roof line is hidden behind the train
const PIVOT_DY = 66;
// how far the whole sign is pushed down while it is hidden (its top has to clear the roof)
const HIDDEN_DY = 150;
// the panel, measured from the pole's base in world px: the face the fighters can be hit by
const PANEL = {
  x0: (93 - SIGN.ax) * SIGN.k,
  x1: (428 - SIGN.ax) * SIGN.k,
  y0: (95 - SIGN.ay) * SIGN.k,
  y1: (265 - SIGN.ay) * SIGN.k,
};
// the sign comes up at these x positions (the pole's x); two screens apart
export const SIGN_XS = [1536, 3584, 5632];
const PANEL_CX = (PANEL.x0 + PANEL.x1) / 2;
// it starts when a fighter is this close to the panel, and is ready again once they are this far off
const TRIGGER_DX = 620;
const REARM_DX = 1100;

const WARN = 40; // frames of sparks before it rises
const RISE = 22; // frames to come up out of the roof
const UP = 260; // frames it stands at head height (the hit window)
const DROP = 18; // frames for it to snap over the roof edge
const SWEEP_X = [40, 100, 150]; // points across the falling panel, from the pole
const SWEEP_Y = [-170, -130]; // and up it, both inside the panel

const UP_HIT = { dmg: 10, kb: 5, down: false };
const DROP_HIT = { dmg: 11, kb: 6, down: true };

export function makeTrainHazards() {
  return SIGN_XS.map((x) => ({ kind: "train-sign", x, phase: "hidden", t: 0, armed: true, dir: 1, theta: 0, hit: [] }));
}

// one hit per fighter per rise, as the other hazards do
function hitBox(hz, box, fighters, out, spec) {
  for (const f of fighters) {
    if (hz.hit.includes(f)) {
      continue;
    }
    const hb = getHurtbox(f);
    if (!hb || !rectsOverlap(box.x, box.y, box.w, box.h, hb.x, hb.y, hb.w, hb.h)) {
      continue;
    }
    hz.hit.push(f);
    const owner = { x: hz.x - 15, y: f.y, w: 30, h: 40, facing: hz.x < f.x ? 1 : -1, attackKind: "heavy", move: null };
    const away = f.x + f.w / 2 >= hz.x ? 1 : -1;
    const angle = away > 0 ? -0.6 : Math.PI + 0.6;
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: spec.dmg, knockback: spec.kb, angle, owner });
    if (spec.down && f.hitstun > 0) {
      f.floorTimer = 30;
    }
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: hz.kind, weight: "heavy" });
  }
}

// the panel while it stands: hits standing fighters, and ducking fighters pass under it
function hitPanel(hz, fighters, out) {
  const box = { x: hz.x + PANEL.x0, y: FLOOR_TOP + PIVOT_DY + PANEL.y0, w: PANEL.x1 - PANEL.x0, h: PANEL.y1 - PANEL.y0 };
  hitBox(hz, box, fighters, out, UP_HIT);
}

// the panel while it falls: sample points across it, rotated with the fall, hit whoever is under them above the roof
function sweepPanel(hz, fighters, out) {
  const phi = hz.theta * hz.dir;
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const pivotY = FLOOR_TOP + PIVOT_DY;
  for (const lx of SWEEP_X) {
    for (const ly of SWEEP_Y) {
      const px = hz.x + lx * c - ly * s;
      const py = pivotY + lx * s + ly * c;
      if (py > FLOOR_TOP - 6) {
        continue;
      }
      hitBox(hz, { x: px - 18, y: py - 18, w: 36, h: 36 }, fighters, out, DROP_HIT);
    }
  }
}

function tickSign(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "hidden") {
    // the nearest fighter still standing, measured to the middle of the panel
    let dist = Infinity;
    for (const f of fighters) {
      if (!f.ko) {
        dist = Math.min(dist, Math.abs(f.x + f.w / 2 - (hz.x + PANEL_CX)));
      }
    }
    if (hz.armed && dist < TRIGGER_DX) {
      hz.phase = "warn";
      hz.t = 0;
      hz.dir = Math.random() < 0.5 ? -1 : 1;
    } else if (!hz.armed && dist > REARM_DX) {
      hz.armed = true;
    }
  } else if (hz.phase === "warn") {
    if (hz.t % 6 === 0) {
      burstAt(hz.x + PANEL.x0 + 30, FLOOR_TOP + PIVOT_DY + PANEL.y0, 1);
    }
    if (hz.t > WARN) {
      hz.phase = "rise";
      hz.t = 0;
    }
  } else if (hz.phase === "rise") {
    if (hz.t >= RISE) {
      hz.phase = "up";
      hz.t = 0;
      hz.hit = [];
    }
  } else if (hz.phase === "up") {
    hitPanel(hz, fighters, out);
    if (hz.t % 45 === 0) {
      burstAt(hz.x + PANEL_CX, FLOOR_TOP - 48, 1);
    }
    if (hz.t >= UP) {
      hz.phase = "drop";
      hz.t = 0;
    }
  } else if (hz.phase === "drop") {
    const u = Math.min(1, hz.t / DROP);
    hz.theta = (Math.PI / 2) * u * u; // it gathers speed as it goes over
    sweepPanel(hz, fighters, out);
    if (hz.t >= DROP) {
      hz.phase = "hidden";
      hz.t = 0;
      hz.theta = 0;
      hz.armed = false;
      addTrauma(0.3);
      burstAt(hz.x, FLOOR_TOP - 4, 3);
    }
  }
}

// how far the sign is pushed down: 1 hidden, 0 standing, easing out of the roof while it rises
function liftOf(hz) {
  if (hz.phase === "rise") {
    const u = Math.min(1, hz.t / RISE);
    return Math.pow(1 - u, 3);
  }
  if (hz.phase === "up" || hz.phase === "drop") {
    return 0;
  }
  return 1;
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
  if (hz.phase === "warn") {
    warnMark(ctx, hz.x + PANEL_CX, FLOOR_TOP - 140, hz.t);
  }
  if (!SIGN.img || !SIGN.img.complete || !SIGN.img.naturalWidth) {
    return;
  }
  if (hz.phase === "hidden" || hz.phase === "warn") {
    return;
  }
  const pivotY = FLOOR_TOP + PIVOT_DY + liftOf(hz) * HIDDEN_DY;
  ctx.save();
  // everything under the roof line is hidden: the pole comes out from behind the train
  ctx.beginPath();
  ctx.rect(hz.x - 400, -400, 800, FLOOR_TOP + 400);
  ctx.clip();
  ctx.translate(hz.x, pivotY);
  ctx.rotate(hz.theta * hz.dir);
  ctx.drawImage(SIGN.img, -SIGN.ax * SIGN.k, -SIGN.ay * SIGN.k, SIGN.w * SIGN.k, SIGN.h * SIGN.k);
  ctx.restore();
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
