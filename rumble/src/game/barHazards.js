// The indoor bar (Lefty's inside): the bartender throws a bottle from behind the counter at the nearest fighter, and it
// smashes on the floor. The pawn shop: the fridge door swings out of the cooler on the back wall.
// Sprites: bar-bottle-a (upright bottle), bar-fridge-closed and bar-fridge-open (cut from the bottle and fridge sheets).
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { pace } from "./hazardPace";
import { ROOM_S, roomPt } from "./stages/roomPaint";
import { STAGE_H } from "./types";
import bottleUpArt from "../assets/stages/bar-bottle-a.webp";
import fridgeClosedArt from "../assets/stages/bar-fridge-closed.webp";
import fridgeOpenArt from "../assets/stages/bar-fridge-open.webp";

const FLOOR_TOP = STAGE_H - 80;

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
const ART = {
  bottleUp: load(bottleUpArt),
  fridgeClosed: load(fridgeClosedArt),
  fridgeOpen: load(fridgeOpenArt),
};
const ready = (im) => im && im.complete && im.naturalWidth;

// sprite pixel sizes (the cut sheets), used to set world sizes without waiting for the images to load
const BOTTLE_UP_W = 68;
const BOTTLE_UP_H = 184;
const FRIDGE_SPRITE_H = 342;
const FRIDGE_CLOSED_W = 177;
const FRIDGE_OPEN_W = 243;

// the thrown bottle is a fighter-scale object: about half a fighter tall
const BOTTLE_H = 60;
const BOTTLE_UP_WORLD_W = BOTTLE_H * (BOTTLE_UP_W / BOTTLE_UP_H);

// the bartender (the bar girl) stands behind the counter at painting point (660, 400). The bottle leaves her hand just above the counter top.
const THROW_FROM = roomPt(660, 400);
const THROW_X = THROW_FROM.x;
const THROW_Y = THROW_FROM.y - 22;
const THROW_CYCLE = pace(420);
const THROW_WARN = 40;
const THROW_FLIGHT = 46; // frames from the release to the floor
const THROW_ARC = 110; // how high the bottle rises over its flight, in world px
const THROW_DMG = 6;
// the bottle's centre when it lands on the floor
const BOTTLE_LAND_Y = FLOOR_TOP - BOTTLE_H / 2;

// the pawn shop's cooler, in painting px: its left edge, the floor it stands on (y 480, hidden behind the counter), and its height from the top (y 213)
const FRIDGE_PAINT = { x: 748, base: 480, h: 267 };
const FRIDGE_X = roomPt(FRIDGE_PAINT.x, 0).x;
const FRIDGE_BASE = roomPt(0, FRIDGE_PAINT.base).y;
const FRIDGE_H = FRIDGE_PAINT.h * ROOM_S;
const FRIDGE_K = FRIDGE_H / FRIDGE_SPRITE_H;
const FRIDGE_CLOSED_WORLD_W = FRIDGE_CLOSED_W * FRIDGE_K;
const FRIDGE_OPEN_WORLD_W = FRIDGE_OPEN_W * FRIDGE_K;
const FRIDGE_CYCLE = pace(540);
const FRIDGE_WARN = 45;
const FRIDGE_OPEN = 70;
const FRIDGE_DMG = 8;

// one hit per swing. Knocks the fighter away from the hazard's centre.
function hitOnce(hz, box, fighters, out, dmg, kb) {
  const cx = box.x + box.w / 2;
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || hz.hit.includes(f)) {
      continue;
    }
    if (!rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 4, f.w - 8, f.h - 6)) {
      continue;
    }
    hz.hit.push(f);
    const away = f.x + f.w / 2 >= cx ? 1 : -1;
    const angle = away > 0 ? -0.6 : Math.PI + 0.6;
    const owner = { x: cx - 15, y: f.y, w: 30, h: 40, facing: -away, attackKind: "heavy", move: null };
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: dmg, knockback: kb, angle, owner });
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: hz.kind, weight: "heavy" });
  }
}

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

// the hazards for one room: the bartender's throw in the bar, the fridge door in the pawn shop
export function makeBarHazards(stageId) {
  if (stageId === "pawn-shop") {
    return [{ kind: "bar-fridge", state: "idle", timer: Math.round(FRIDGE_CYCLE / 2), hit: [] }];
  }
  return [{ kind: "bar-throw", state: "idle", timer: Math.round(THROW_CYCLE / 2), x: THROW_X, y: THROW_Y, tx: THROW_X, spin: 0, hit: [] }];
}

function tickThrow(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "idle") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = THROW_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      // aim at the fighter nearest the bar as the bottle leaves
      let near = null;
      for (const f of fighters) {
        if (!f.ko && (!near || Math.abs(f.x - THROW_X) < Math.abs(near.x - THROW_X))) {
          near = f;
        }
      }
      hz.tx = near ? near.x + near.w / 2 : THROW_X;
      hz.state = "throw";
      hz.timer = THROW_FLIGHT;
      hz.hit = [];
      hz.spin = 0;
    }
  } else if (hz.state === "throw") {
    const p = Math.min(1, (THROW_FLIGHT - hz.timer) / THROW_FLIGHT);
    hz.x = THROW_X + (hz.tx - THROW_X) * p;
    hz.y = THROW_Y + (BOTTLE_LAND_Y - THROW_Y) * p - THROW_ARC * 4 * p * (1 - p);
    hz.spin = p * 9;
    hitOnce(hz, { x: hz.x - BOTTLE_UP_WORLD_W / 2, y: hz.y - BOTTLE_H / 2, w: BOTTLE_UP_WORLD_W, h: BOTTLE_H }, fighters, out, THROW_DMG, 2.2);
    if (hz.timer <= 0) {
      burstAt(hz.tx, FLOOR_TOP, 4);
      addTrauma(0.2);
      hz.state = "smash";
      hz.timer = 12;
    }
  } else if (hz.state === "smash") {
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = THROW_CYCLE;
      hz.x = THROW_X;
      hz.y = THROW_Y;
    }
  }
}

function tickFridge(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "idle") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = FRIDGE_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "open";
      hz.timer = FRIDGE_OPEN;
      hz.hit = [];
      burstAt(FRIDGE_X + FRIDGE_OPEN_WORLD_W, FRIDGE_BASE - FRIDGE_H * 0.5, 2);
    }
  } else if (hz.state === "open") {
    // the swung-out door: its strip beside the fridge, from the top of the fridge down to the floor
    const doorX = FRIDGE_X + FRIDGE_OPEN_WORLD_W * 0.55;
    const top = FRIDGE_BASE - FRIDGE_H;
    hitOnce(hz, { x: doorX, y: top, w: FRIDGE_X + FRIDGE_OPEN_WORLD_W + 6 - doorX, h: FLOOR_TOP - top }, fighters, out, FRIDGE_DMG, 2.6);
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = FRIDGE_CYCLE;
    }
  }
}

export function tickBarHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "bar-throw") {
      tickThrow(hz, fighters, out);
    } else if (hz.kind === "bar-fridge") {
      tickFridge(hz, fighters, out);
    }
  }
  return out;
}

export function drawBarHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "bar-throw") {
      drawThrow(ctx, hz);
    } else if (hz.kind === "bar-fridge") {
      drawFridge(ctx, hz);
    }
  }
}

function drawThrow(ctx, hz) {
  if (hz.state === "warn") {
    warnMark(ctx, THROW_X, THROW_Y - 52, hz.timer);
    return;
  }
  if (hz.state === "throw" && ready(ART.bottleUp)) {
    ctx.save();
    ctx.translate(hz.x, hz.y);
    ctx.rotate(hz.spin);
    ctx.drawImage(ART.bottleUp, -BOTTLE_UP_WORLD_W / 2, -BOTTLE_H / 2, BOTTLE_UP_WORLD_W, BOTTLE_H);
    ctx.restore();
  }
}

function drawFridge(ctx, hz) {
  const warn = hz.state === "warn";
  const open = hz.state === "open";
  const im = open ? ART.fridgeOpen : ART.fridgeClosed;
  if (!ready(im)) {
    return;
  }
  const w = open ? FRIDGE_OPEN_WORLD_W : FRIDGE_CLOSED_WORLD_W;
  const shake = warn ? Math.sin(hz.timer * 1.3) * 3 : 0;
  ctx.drawImage(im, FRIDGE_X + shake, FRIDGE_BASE - FRIDGE_H, w, FRIDGE_H);
  if (warn) {
    warnMark(ctx, FRIDGE_X + w / 2, FRIDGE_BASE - FRIDGE_H - 10, hz.timer);
  }
}
