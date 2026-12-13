// The downtown train's hazard: a neon warning sign hung high on a pole that rises from behind the train, every couple of screens.
// The pole's base is hidden behind the roof edge, so the sign reads as held up well above the train. When a fighter gets close it
// sparks, then the sign rises up its pole and stands above the roof: a standing fighter is hit, and a crouching fighter goes under it.
// After it has stood a while it sinks straight back down behind the train. It stays down until the fighters have moved well away.
// The art is train-sign.webp (the WESTCATE sign with its text removed and a neon warning triangle in the panel).
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { ROOF_Y } from "./stages/Stage_16_TrainDowntown";
import signArt from "../assets/stages/train-sign.webp";

const FLOOR_TOP = ROOF_Y; // the roof the fighters stand on, shared with the stage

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
// the panel, measured from the pole's base in world px
const PANEL = {
  x0: (93 - SIGN.ax) * SIGN.k,
  x1: (428 - SIGN.ax) * SIGN.k,
  y0: (95 - SIGN.ay) * SIGN.k,
  y1: (265 - SIGN.ay) * SIGN.k,
};
const PANEL_CX = (PANEL.x0 + PANEL.x1) / 2;
// the panel's underside, this far above the roof: a crouching fighter fits under it, a standing one does not
const PANEL_BOTTOM = 98;
// how far a fighter's body reaches above the roof, from the feet: the standing head and the crouched one (the drawn art is 101-130
// standing and 73-94 crouched, so these sit between them)
const STAND_TOP = 106;
const CROUCH_TOP = 86;
// the pole's base, with the panel up. It sits just under the roof, so the bottom of the pole is hidden behind the train
const PIVOT_Y = FLOOR_TOP - PANEL_BOTTOM - PANEL.y1;
// how far the whole sign is pushed down while it is hidden: far enough that the top of the panel clears the roof
const HIDDEN_DY = 180;
// the sign comes up at these x positions (the pole's x); two screens apart
export const SIGN_XS = [1536, 3584, 5632];
// it starts when a fighter is this close to the panel, and is ready again once they are this far off
const TRIGGER_DX = 620;
const REARM_DX = 1100;

const WARN = 40; // frames of sparks before it rises
const RISE = 22; // frames to come up out of the roof
const UP = 260; // frames it stands above the roof (the hit window)
const SINK = 22; // frames to sink back behind the train

const UP_HIT = { dmg: 10, kb: 5, down: false };

export function makeTrainHazards() {
  return SIGN_XS.map((x) => ({ kind: "train-sign", x, phase: "hidden", t: 0, armed: true, hit: [] }));
}

// the panel while it stands: a standing fighter's body reaches into it, a crouching fighter's does not
function hitSign(hz, fighters, out) {
  const panel = { x: hz.x + PANEL.x0, y: PIVOT_Y + PANEL.y0, w: PANEL.x1 - PANEL.x0, h: PANEL.y1 - PANEL.y0 };
  for (const f of fighters) {
    // one hit per fighter per rise, as the other hazards do
    if (f.ko || f.invuln > 0 || hz.hit.includes(f)) {
      continue;
    }
    const feet = f.y + f.h;
    const top = feet - (f.crouching ? CROUCH_TOP : STAND_TOP);
    if (!rectsOverlap(panel.x, panel.y, panel.w, panel.h, f.x + 4, top, f.w - 8, feet - top)) {
      continue;
    }
    hz.hit.push(f);
    const fromX = hz.x;
    const owner = { x: fromX - 15, y: f.y, w: 30, h: 40, facing: fromX < f.x ? 1 : -1, attackKind: "heavy", move: null };
    const away = f.x + f.w / 2 >= fromX ? 1 : -1;
    const angle = away > 0 ? -0.6 : Math.PI + 0.6;
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: UP_HIT.dmg, knockback: UP_HIT.kb, angle, owner });
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: hz.kind, weight: "heavy" });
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
    } else if (!hz.armed && dist > REARM_DX) {
      hz.armed = true;
    }
  } else if (hz.phase === "warn") {
    if (hz.t % 6 === 0) {
      burstAt(hz.x + PANEL.x0 + 30, PIVOT_Y + PANEL.y0, 1);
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
      addTrauma(0.15);
    }
  } else if (hz.phase === "up") {
    hitSign(hz, fighters, out);
    if (hz.t % 45 === 0) {
      burstAt(hz.x + PANEL_CX, FLOOR_TOP - PANEL_BOTTOM, 1);
    }
    if (hz.t >= UP) {
      hz.phase = "sink";
      hz.t = 0;
    }
  } else if (hz.phase === "sink") {
    if (hz.t >= SINK) {
      hz.phase = "hidden";
      hz.t = 0;
      hz.armed = false;
      burstAt(hz.x, FLOOR_TOP - 4, 2);
    }
  }
}

// how far the sign is pushed down: 1 hidden, 0 standing above the roof, easing out of the roof as it rises and back in as it sinks
function liftOf(hz) {
  if (hz.phase === "rise") {
    const u = Math.min(1, hz.t / RISE);
    return Math.pow(1 - u, 3);
  }
  if (hz.phase === "up") {
    return 0;
  }
  if (hz.phase === "sink") {
    const u = Math.min(1, hz.t / SINK);
    return u * u;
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
    warnMark(ctx, hz.x + PANEL_CX, FLOOR_TOP - 200, hz.t);
  }
  if (!SIGN.img || !SIGN.img.complete || !SIGN.img.naturalWidth) {
    return;
  }
  if (hz.phase === "hidden" || hz.phase === "warn") {
    return;
  }
  const pivotY = PIVOT_Y + liftOf(hz) * HIDDEN_DY;
  ctx.save();
  // everything under the roof line is hidden: the pole comes out from behind the train
  ctx.beginPath();
  ctx.rect(hz.x - 400, -400, 800, FLOOR_TOP + 400);
  ctx.clip();
  ctx.translate(hz.x, pivotY);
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
