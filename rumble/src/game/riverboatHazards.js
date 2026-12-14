// Riverboat hazard: the paddle wheel at the right edge turns all the time and gives no warning. It sits behind the boat, its hub
// on the deck's top edge, so the deck covers the lower half of it. Its paddles reach down past the rail: a paddle that touches a
// standing fighter hits them, knocking them toward the middle of the deck. Each time a paddle reaches the bottom of the turn, a
// splash plays just left of the wheel, a little way off the paddle tip, its bottom hidden by the planks. The splash is only a
// picture: it does not hit.
// Every number here is a placeholder, to be tuned by feel.
import { applyHit, rectsOverlap } from "./fighter";
import wheelArt from "../assets/stages/riverboat-paddle-wheel.webp";
import splashArt from "../assets/stages/riverboat-splash.webp";
import { markGround } from "./hazardZones";
import { WATER_Y, WHEEL_X, WHEEL_Y } from "./stages/Stage_18_Riverboat";

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const img = new Image();
  img.src = src;
  return img;
};
const wheelImg = load(wheelArt);
const splashImg = load(splashArt);

const PADDLES = 6;
const WHEEL_R = 170; // the paddle tips reach this far from the hub: the wheel is 340 px across
const TURN_TICKS = 150; // one full turn, 2.5 seconds; each paddle reaches the bottom once per sixth of it
const WHEEL_FRAMES = 6; // the wheel strip: one frame per 10 degrees, six frames to a paddle spacing (60 degrees)
const TIP_HALF = 12; // a paddle's hit box half-size, placed at two points along its length
const PADDLE_DAMAGE = 8;
const PADDLE_KB = 6;
const UPWARD = 0.35;
const SPLASH_FRAMES = 4;
const SPLASH_FRAME_TICKS = 6;
const SPLASH_LIFE = SPLASH_FRAMES * SPLASH_FRAME_TICKS;
// the cut (tools/sprites/riverboat/cut.py) leaves SPLASH_PAD px around each splash frame, so the frames' bottom row is
// SPLASH_PAD + 1 px above the strip's bottom edge
const SPLASH_PAD = 2;
const SPLASH_GAP = 12; // the splash's right edge sits this far left of the paddle tip at the wheel's left reach

// who a paddle hit is credited to: a stand-in owner for applyHit, like the fire's owner in cumAndStayHazards.js
const PADDLE_OWNER = { x: WHEEL_X, y: WHEEL_Y, w: 40, h: 40, facing: -1, attackKind: "heavy", move: null };

export function makeRiverboatHazards() {
  return [{ kind: "wheel", stage: "riverboat", x: WHEEL_X, y: WHEEL_Y, t: 0, step: -1 }];
}

// which paddle step the wheel is on: it advances once each time a paddle passes the bottom of the turn
// (the bottom is at a quarter turn, which is half a step past the step boundaries, hence the 0.5)
function stepAt(t) {
  return Math.floor((PADDLES * t) / TURN_TICKS - 0.5);
}

function paddleHit(px, py, fighters, out) {
  for (const f of fighters) {
    // only a standing fighter is hit: a jump over the deck or a fall clears the paddle
    if (!f.onGround || f.ko || f.invuln > 0 || f.hitstun > 0) {
      continue;
    }
    if (!rectsOverlap(px - TIP_HALF, py - TIP_HALF, TIP_HALF * 2, TIP_HALF * 2, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
      continue;
    }
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: PADDLE_DAMAGE, knockback: PADDLE_KB, angle: Math.PI + UPWARD, owner: PADDLE_OWNER });
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "paddle", weight: 1 });
  }
}

function tickWheel(hz, list, fighters, out) {
  hz.t++;
  // the CPU keeps out of the paddles' reach: the lower half of the wheel, over the deck
  markGround(hz.x - WHEEL_R, hz.y, WHEEL_R * 2, WHEEL_R);
  const step = stepAt(hz.t);
  if (step !== hz.step) {
    hz.step = step;
    list.push({ kind: "splash", stage: "riverboat", x: hz.x, age: 0 });
  }
  const phase = (2 * Math.PI * hz.t) / TURN_TICKS;
  for (let k = 0; k < PADDLES; k++) {
    const a = phase + (k * Math.PI) / 3;
    // only the paddles in the lower half of the turn sweep the deck
    if (Math.sin(a) <= 0) {
      continue;
    }
    for (const r of [WHEEL_R * 0.8, WHEEL_R]) {
      paddleHit(hz.x + r * Math.cos(a), hz.y + r * Math.sin(a), fighters, out);
    }
  }
}

function tickSplash(hz, list) {
  hz.age++;
  if (hz.age >= SPLASH_LIFE) {
    list.splice(list.indexOf(hz), 1);
  }
}

export function tickRiverboatHazards(list, fighters) {
  const out = [];
  for (const hz of [...list]) {
    if (hz.kind === "wheel") {
      tickWheel(hz, list, fighters, out);
    } else if (hz.kind === "splash") {
      tickSplash(hz, list);
    }
  }
  return out;
}

// which frame of the wheel to show. The art turns 10 degrees a frame and repeats every 60 (one paddle spacing), and its paddles
// sit at 30 degrees, 90, 150 and so on. The hits use the same angle (phase, plus 60 for each paddle), so the picture and the
// hits turn together: at 30 degrees the art is at frame 1.
function frameAt(t) {
  const deg = ((360 * t) / TURN_TICKS) % 60;
  const offset = (((deg - 30) % 60) + 60) % 60; // degrees past frame 1
  return Math.round(offset / 10) % WHEEL_FRAMES;
}

function drawWheel(ctx, hz) {
  if (!wheelImg || !wheelImg.complete || !wheelImg.naturalWidth) {
    return;
  }
  const cell = wheelImg.naturalWidth / WHEEL_FRAMES;
  const size = wheelImg.naturalHeight;
  const frame = frameAt(hz.t);
  // the cell's centre is the hub
  ctx.drawImage(wheelImg, frame * cell, 0, cell, size, hz.x - size / 2, hz.y - size / 2, size, size);
}

function drawSplash(ctx, hz) {
  if (!splashImg || !splashImg.complete || !splashImg.naturalWidth) {
    return;
  }
  const cell = splashImg.naturalWidth / SPLASH_FRAMES;
  const ch = splashImg.naturalHeight;
  const frame = Math.min(SPLASH_FRAMES - 1, Math.floor(hz.age / SPLASH_FRAME_TICKS));
  // just left of the paddle tip at the wheel's left reach: the widest frame's right edge sits SPLASH_GAP left of the tip
  const x = hz.x - WHEEL_R - SPLASH_GAP + SPLASH_PAD - cell;
  // the frames' bottom row sits on WATER_Y, under the planks
  const y = WATER_Y - (ch - SPLASH_PAD - 1);
  ctx.drawImage(splashImg, frame * cell, 0, cell, ch, x, y, cell, ch);
}

export function drawRiverboatHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "wheel") {
      drawWheel(ctx, hz);
    } else if (hz.kind === "splash") {
      drawSplash(ctx, hz);
    }
  }
}
