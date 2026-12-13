// The downtown train's hazard: a neon warning sign hung high on a pole that rises from behind the train, every couple of screens.
// The pole's base is hidden behind the roof edge, so the sign reads as held up well above the train. When a fighter gets close it
// sparks, then the sign rises up its pole and stands above the roof: a fighter in the air is hit, and one on the ground walks under it.
// After it has stood a while it sinks straight back down behind the train. It stays down until the fighters have moved well away.
// The art is train-sign.webp (the WESTCATE sign with its text removed and a neon warning triangle in the panel).
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { CARS, ROOF_Y, SIGN_XS, STORM_AT, stormClock } from "./stages/Stage_16_TrainDowntown";
import { markGround, markOverhead } from "./hazardZones";
import { STAGE_H } from "./types";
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
// the panel's underside, this far above the roof. A fighter on the ground walks under it; one in the air whose body reaches it is hit
const PANEL_BOTTOM = 98;
// how far a fighter's body reaches above its feet: about the standing head (the drawn art is 101-130 tall)
const STAND_TOP = 106;
// the pole's base, with the panel up. It sits just under the roof, so the bottom of the pole is hidden behind the train
const PIVOT_Y = FLOOR_TOP - PANEL_BOTTOM - PANEL.y1;
// how far the whole sign is pushed down while it is hidden: far enough that the top of the panel clears the roof
const HIDDEN_DY = 180;
// the sign comes up at these x positions (the pole's x), set by the stage: the middle of a car roof, never a gap
export { SIGN_XS };
// it starts when a fighter is this close to the panel, and is ready again once they are this far off
const TRIGGER_DX = 620;
const REARM_DX = 1100;

const WARN = 40; // frames of sparks before it rises
const RISE = 22; // frames to come up out of the roof
const UP = 260; // frames it stands above the roof (the hit window)
const SINK = 22; // frames to sink back behind the train

const UP_HIT = { dmg: 10, kb: 5, down: false };

// the lightning: a storm (from STORM_AT on) may bring lightning for the whole fight, decided once when the storm starts. Then every
// so often there is a flash, and a flash is a real bolt about 4 times in 10. A bolt hits any fighter in its column, with damage and
// knockback; if it lands on a car, that car is electric for half a second, and a fighter standing on it takes a shock unless they
// jump clear.
const LIGHTNING_CHANCE = 0.5; // the storm has lightning at all
const FLASH_GAP = [6, 15]; // seconds between flashes
const BOLT_CHANCE = 0.4; // a flash is a real bolt; the rest are visual only
const FLASH_FRAMES = 12;
const BOLT_FRAMES = 14;
const BOLT_REACH = 520; // a bolt lands within this many px of the middle of the fighters
const BOLT_HALF = 34; // half the width of the strike column
const ELEC_SEC = 0.5; // how long a car stays electric
const SHOCK_REACH = 16; // a fighter whose feet are this far above the roof or lower is still on the car
const BOLT_HIT = { dmg: 8, kb: 4 };
const SHOCK_HIT = { dmg: 6, kb: 3 };

function makeLightning() {
  return { kind: "lightning", stamp: undefined, on: null, nextAt: 0, flash: 0, bolt: null, elec: null };
}

export function makeTrainHazards() {
  return [...SIGN_XS.map((x) => ({ kind: "train-sign", x, phase: "hidden", t: 0, armed: true, hit: [] })), makeLightning()];
}

// a fighter hit by lightning: damage and a knock back and up, away from where it struck
function hitFighter(f, fromX, hit, out) {
  const away = f.x + f.w / 2 >= fromX ? 1 : -1;
  const angle = away > 0 ? -0.6 : Math.PI + 0.6;
  const owner = { x: fromX - 15, y: f.y, w: 30, h: 40, facing: fromX < f.x ? 1 : -1, attackKind: "heavy", move: null };
  applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: hit.dmg, knockback: hit.kb, angle, owner });
  out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "lightning", weight: "heavy" });
}

// the bolt lands: any fighter in its column is hit, and if it lands on a car that car goes electric for a moment
function strikeBolt(hz, fighters, out, sec) {
  const live = fighters.filter((f) => !f.ko);
  if (live.length === 0) {
    return;
  }
  const mid = live.reduce((sum, f) => sum + f.x + f.w / 2, 0) / live.length;
  const x = mid + (Math.random() * 2 - 1) * BOLT_REACH;
  hz.bolt = { x, t: 0 };
  for (const f of fighters) {
    // the bolt comes down from the sky to the roof, so a fighter down on the track is out of its path
    if (f.ko || f.invuln > 0 || f.y + f.h > FLOOR_TOP + 20) {
      continue;
    }
    if (f.x + f.w < x - BOLT_HALF || f.x > x + BOLT_HALF) {
      continue;
    }
    hitFighter(f, x, BOLT_HIT, out);
  }
  const car = CARS.find((c) => x >= c.x0 && x <= c.x1);
  if (car) {
    hz.elec = { x0: car.x0, x1: car.x1, until: sec + ELEC_SEC, hit: [] };
  }
}

// a car that is electric: a fighter standing on it (or only just off its roof) takes one shock, once per electric spell
function shockFighters(hz, fighters, out) {
  const e = hz.elec;
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || e.hit.includes(f)) {
      continue;
    }
    if (f.x + f.w < e.x0 || f.x > e.x1) {
      continue;
    }
    if (f.y + f.h < FLOOR_TOP - SHOCK_REACH) {
      continue;
    }
    e.hit.push(f);
    hitFighter(f, (e.x0 + e.x1) / 2, SHOCK_HIT, out);
  }
}

function tickLightning(hz, fighters, out) {
  const { sec, stamp } = stormClock();
  if (stamp !== hz.stamp) {
    // a new fight: the storm rolls again
    Object.assign(hz, { stamp, on: null, nextAt: 0, flash: 0, bolt: null, elec: null });
  }
  if (hz.flash > 0) {
    hz.flash--;
  }
  if (hz.bolt) {
    hz.bolt.t++;
    if (hz.bolt.t >= BOLT_FRAMES) {
      hz.bolt = null;
    }
  }
  if (hz.elec) {
    if (sec >= hz.elec.until) {
      hz.elec = null;
    } else {
      shockFighters(hz, fighters, out);
      // the electric car is a hazard to stand on for its half second (hazardZones.js): the same band shockFighters checks
      markGround(hz.elec.x0, FLOOR_TOP - SHOCK_REACH, hz.elec.x1 - hz.elec.x0, SHOCK_REACH + 1);
    }
  }
  if (stamp === null || sec < STORM_AT) {
    return;
  }
  if (hz.on === null) {
    hz.on = Math.random() < LIGHTNING_CHANCE;
    hz.nextAt = sec + FLASH_GAP[0] + Math.random() * (FLASH_GAP[1] - FLASH_GAP[0]);
  }
  if (!hz.on || sec < hz.nextAt) {
    return;
  }
  hz.nextAt = sec + FLASH_GAP[0] + Math.random() * (FLASH_GAP[1] - FLASH_GAP[0]);
  hz.flash = FLASH_FRAMES;
  if (Math.random() < BOLT_CHANCE) {
    strikeBolt(hz, fighters, out, sec);
  }
}

// the bolt: a jagged white core with a blue glow, from above the screen down to the roof, re-jittered each frame
function drawBolt(ctx, bolt) {
  const top = -400;
  const n = 9;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const y = top + ((FLOOR_TOP - top) * i) / n;
    const jitter = i === 0 || i === n ? 0 : (Math.random() * 2 - 1) * 22;
    pts.push([bolt.x + jitter, y]);
  }
  ctx.save();
  ctx.lineJoin = "round";
  for (const [width, colour] of [
    [9, "rgba(120,170,255,0.45)"],
    [2.5, "#ffffff"],
  ]) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }
  ctx.restore();
}

// the electric car: a blue wash over its roof with crackling arcs along the top, flickering while it lasts
function drawShock(ctx, e) {
  const a = 0.5 + 0.5 * Math.random();
  ctx.save();
  ctx.fillStyle = `rgba(120,190,255,${0.25 * a})`;
  ctx.fillRect(e.x0, FLOOR_TOP - 14, e.x1 - e.x0, 14);
  ctx.strokeStyle = `rgba(200,235,255,${a})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = e.x0; x <= e.x1; x += 18) {
    const y = FLOOR_TOP - 4 - Math.random() * 10;
    if (x === e.x0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawLightning(ctx, hz) {
  if (hz.flash > 0) {
    // the whole run whitens for a moment: a wide rectangle over the stage, fading as the flash runs out
    ctx.save();
    ctx.fillStyle = `rgba(214,226,255,${(0.5 * hz.flash) / FLASH_FRAMES})`;
    ctx.fillRect(-400, -400, 7000, STAGE_H + 800);
    ctx.restore();
  }
  if (hz.elec) {
    drawShock(ctx, hz.elec);
  }
  if (hz.bolt) {
    drawBolt(ctx, hz.bolt);
  }
}

// the panel while it stands: a fighter in the air whose body reaches into it is hit. One on the ground walks under it safely
function hitSign(hz, fighters, out) {
  const panel = { x: hz.x + PANEL.x0, y: PIVOT_Y + PANEL.y0, w: PANEL.x1 - PANEL.x0, h: PANEL.y1 - PANEL.y0 };
  for (const f of fighters) {
    // one hit per fighter per rise, as the other hazards do
    if (f.ko || f.invuln > 0 || hz.hit.includes(f)) {
      continue;
    }
    if (f.onGround) {
      continue;
    }
    const feet = f.y + f.h;
    const top = feet - STAND_TOP;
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

// the panel is a hazard from the moment it starts to rise: a fighter in the air whose body reaches it is hit, so the CPU keeps out from
// under it (hazardZones.js)
function markPanel(hz) {
  if (hz.phase === "rise" || hz.phase === "up") {
    markOverhead(hz.x + PANEL.x0, PIVOT_Y + liftOf(hz) * HIDDEN_DY + PANEL.y0, PANEL.x1 - PANEL.x0, PANEL.y1 - PANEL.y0);
  }
}

function tickSign(hz, fighters, out) {
  hz.t++;
  markPanel(hz);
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
    } else if (hz.kind === "lightning") {
      tickLightning(hz, fighters, out);
    }
  }
  return out;
}

export function drawTrainHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "train-sign") {
      drawSign(ctx, hz);
    } else if (hz.kind === "lightning") {
      drawLightning(ctx, hz);
    }
  }
}
