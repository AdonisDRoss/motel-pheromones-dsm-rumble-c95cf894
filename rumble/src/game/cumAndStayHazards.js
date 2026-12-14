// Cum and Stay hazard: the pump guy at the second pump drops his cigarette every 40 seconds (2400 ticks). The pump strip is
// the background prop: it holds on frame 0 (watching him fill the car), and on a drop plays frames 0 to 3 once. The fireball
// leaves on frame 2, the cigarette falling, and rolls down the lot to the right, hitting any fighter in its path.
import { applyHit } from "./fighter";
import pumpArt from "../assets/stages/cum-and-stay-pump.webp";
import fireArt from "../assets/stages/cum-and-stay-fireball.webp";
import { markGround } from "./hazardZones";
import { CUM_W } from "./stages/Stage_17_CumAndStay";
import { STAGE_H } from "./types";

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const img = new Image();
  img.src = src;
  return img;
};
const pumpImg = load(pumpArt);
const fireImg = load(fireArt);

const FLOOR_Y = STAGE_H - 80;
const PUMP_X = 240; // left edge of the pump strip: the lot between the painted pumps and the store
const PUMP_BOTTOM = FLOOR_Y + 4; // the guy's feet sit on the floor line
const PUMP_INTERVAL = 40 * 60; // 40 seconds at 60 ticks a second
// the strip's timeline: [frame, ticks it holds]. The fireball leaves at the start of frame 2 (the cigarette falls).
const PUMP_TIMELINE = [
  [0, 36],
  [1, 30],
  [2, 24],
  [3, 40],
];
const PUMP_LEN = PUMP_TIMELINE.reduce((n, [, t]) => n + t, 0);
const FIRE_FRAME_AT = PUMP_TIMELINE[0][1] + PUMP_TIMELINE[1][1]; // tick 66: start of frame 2
const FIRE_SPEED = 6;
const FIRE_LIFE = 150;
const FIRE_HALF = 28; // hit half-size, in px
const FIRE_DRAW = 84;
const FIRE_DAMAGE = 8;
const FIRE_KB = 5;
const UPWARD = 0.35;

export function makeCumAndStayHazards() {
  return [{ kind: "pump", stage: "cum", x: PUMP_X, phase: "idle", t: PUMP_INTERVAL, drop: 0 }];
}

// the pump strip's frame at a tick of its drop
function frameAt(t) {
  let at = 0;
  for (const [frame, len] of PUMP_TIMELINE) {
    if (t < at + len) {
      return frame;
    }
    at += len;
  }
  return 3;
}

function spawnFire(list) {
  const fw = pumpImg && pumpImg.naturalWidth ? pumpImg.naturalWidth / 4 : 139;
  list.push({ kind: "fire", stage: "cum", x: PUMP_X + fw * 0.5, y: FLOOR_Y - 34, vx: FIRE_SPEED, age: 0, life: FIRE_LIFE, hit: [] });
}

function tickPump(hz, list) {
  if (hz.phase === "idle") {
    hz.t--;
    if (hz.t <= 0) {
      hz.phase = "drop";
      hz.drop = 0;
    }
    return;
  }
  hz.drop++;
  if (hz.drop === FIRE_FRAME_AT) {
    spawnFire(list);
  }
  if (hz.drop >= PUMP_LEN) {
    hz.phase = "idle";
    hz.t = PUMP_INTERVAL;
    hz.drop = 0;
  }
}

function fireHit(f, hz, out) {
  const fromLeft = f.x + f.w / 2 >= hz.x;
  const angle = fromLeft ? -UPWARD : Math.PI + UPWARD;
  const owner = { x: hz.x - 20, y: f.y, w: 40, h: 40, facing: fromLeft ? 1 : -1, attackKind: "heavy", move: null };
  applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: FIRE_DAMAGE, knockback: FIRE_KB, angle, owner });
  out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "fire", weight: 1 });
}

function tickFire(hz, list, fighters, out) {
  hz.age++;
  hz.x += hz.vx;
  if (hz.age >= hz.life || hz.x > CUM_W + 60) {
    list.splice(list.indexOf(hz), 1);
    return;
  }
  markGround(hz.x - 40, FLOOR_Y - 80, 80, 80);
  for (const f of fighters) {
    if (hz.hit.includes(f)) {
      continue;
    }
    const overlap = f.x < hz.x + FIRE_HALF && f.x + f.w > hz.x - FIRE_HALF && f.y < hz.y + FIRE_HALF && f.y + f.h > hz.y - FIRE_HALF;
    if (overlap) {
      hz.hit.push(f);
      fireHit(f, hz, out);
    }
  }
}

export function tickCumAndStayHazards(list, fighters) {
  const out = [];
  for (const hz of [...list]) {
    if (hz.kind === "pump") {
      tickPump(hz, list);
    } else if (hz.kind === "fire") {
      tickFire(hz, list, fighters, out);
    }
  }
  return out;
}

function drawPump(ctx, hz) {
  if (!pumpImg || !pumpImg.complete || !pumpImg.naturalWidth) {
    return;
  }
  const fw = pumpImg.naturalWidth / 4;
  const fh = pumpImg.naturalHeight;
  const frame = hz.phase === "drop" ? frameAt(hz.drop) : 0;
  ctx.drawImage(pumpImg, frame * fw, 0, fw, fh, PUMP_X, PUMP_BOTTOM - fh, fw, fh);
}

function drawFire(ctx, hz) {
  if (!fireImg || !fireImg.complete || !fireImg.naturalWidth) {
    return;
  }
  const cell = fireImg.naturalWidth / 6;
  const ch = fireImg.naturalHeight;
  // the flame ball loops frames 1 and 2 of the strip; it fades over its last 20 ticks
  const frame = 1 + (Math.floor(hz.age / 5) % 2);
  const fade = hz.age > hz.life - 20 ? Math.max(0, (hz.life - hz.age) / 20) : 1;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.drawImage(fireImg, frame * cell, 0, cell, ch, hz.x - FIRE_DRAW / 2, hz.y - FIRE_DRAW / 2, FIRE_DRAW, FIRE_DRAW);
  ctx.restore();
}

export function drawCumAndStayHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "pump") {
      drawPump(ctx, hz);
    } else if (hz.kind === "fire") {
      drawFire(ctx, hz);
    }
  }
}
