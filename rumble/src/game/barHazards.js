// The indoor bar (Lefty's inside): beer bottles come off the back shelf, land and roll across the floor,
// and the fridge door swings out into the room. Sprites: bar-bottle-a (upright), bar-bottle-b (lying),
// bar-fridge-closed and bar-fridge-open (cut from the bottle and fridge sheets).
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { pace } from "./hazardPace";
import { ROOM_S, roomPt } from "./stages/roomPaint";
import { STAGE_H } from "./types";
import bottleUpArt from "../assets/stages/bar-bottle-a.webp";
import bottleLieArt from "../assets/stages/bar-bottle-b.webp";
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
  bottleLie: load(bottleLieArt),
  fridgeClosed: load(fridgeClosedArt),
  fridgeOpen: load(fridgeOpenArt),
};
const ready = (im) => im && im.complete && im.naturalWidth;

// sprite pixel sizes (the cut sheets), used to set world sizes without waiting for the images to load
const BOTTLE_UP_W = 68;
const BOTTLE_UP_H = 184;
const BOTTLE_LIE_W = 185;
const BOTTLE_LIE_H = 68;
const FRIDGE_SPRITE_H = 342;
const FRIDGE_CLOSED_W = 177;
const FRIDGE_OPEN_W = 243;

// the room is drawn at ROOM_S. The sizes below were first set at 0.68, so they scale with the room (K)
const SET_AT_S = 0.68;
const K = ROOM_S / SET_AT_S;

// world sizes
const BOTTLE_H = 60 * K; // upright bottle, about half a fighter at 0.68
const BOTTLE_UP_WORLD_W = BOTTLE_H * (BOTTLE_UP_W / BOTTLE_UP_H);
const BOTTLE_ROLL_W = 60 * K; // a bottle lying on its side
const BOTTLE_ROLL_H = BOTTLE_ROLL_W * (BOTTLE_LIE_H / BOTTLE_LIE_W);
const FRIDGE_H = 130 * K; // about one fighter at 0.68
const FRIDGE_K = FRIDGE_H / FRIDGE_SPRITE_H;
const FRIDGE_CLOSED_WORLD_W = FRIDGE_CLOSED_W * FRIDGE_K;
const FRIDGE_OPEN_WORLD_W = FRIDGE_OPEN_W * FRIDGE_K;

// anchors in painting px: the back shelf's bottles, its shelf line, and the fridge in the painting
const BOTTLE_X = roomPt(372, 0).x;
const BOTTLE_SHELF_Y = roomPt(0, 272).y;
const BOTTLE_CYCLE = pace(420);
const BOTTLE_WARN = 40;
const BOTTLE_FALL = 12;
const BOTTLE_DMG = 6;
const BOTTLE_ROLL = 100 * K;
const BOTTLE_ROLL_SPEED = 2.2 * K;

const FRIDGE_X = roomPt(799, 0).x;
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

export function makeBarHazards() {
  return [
    { kind: "bar-bottle", state: "idle", timer: Math.round(BOTTLE_CYCLE / 2), x: BOTTLE_X, y: BOTTLE_SHELF_Y, hit: [] },
    { kind: "bar-fridge", state: "idle", timer: Math.round(FRIDGE_CYCLE / 2), hit: [] },
  ];
}

function tickBottle(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "idle") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = BOTTLE_WARN;
      hz.y = BOTTLE_SHELF_Y;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "fall";
      hz.hit = [];
    }
  } else if (hz.state === "fall") {
    hz.y += BOTTLE_FALL;
    hitOnce(hz, { x: hz.x - BOTTLE_UP_WORLD_W / 2, y: hz.y, w: BOTTLE_UP_WORLD_W, h: BOTTLE_H }, fighters, out, BOTTLE_DMG, 2.2);
    if (hz.y + BOTTLE_H >= FLOOR_TOP) {
      hz.state = "roll";
      hz.timer = BOTTLE_ROLL;
      hz.hit = [];
      hz.y = FLOOR_TOP - BOTTLE_ROLL_H;
      burstAt(hz.x, FLOOR_TOP, 3);
      addTrauma(0.2);
    }
  } else if (hz.state === "roll") {
    hz.x -= BOTTLE_ROLL_SPEED;
    hitOnce(hz, { x: hz.x - BOTTLE_ROLL_W / 2, y: FLOOR_TOP - BOTTLE_ROLL_H, w: BOTTLE_ROLL_W, h: BOTTLE_ROLL_H }, fighters, out, BOTTLE_DMG, 1.8);
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = BOTTLE_CYCLE;
      hz.x = BOTTLE_X;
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
      burstAt(FRIDGE_X + FRIDGE_OPEN_WORLD_W, FLOOR_TOP - FRIDGE_H * 0.5, 2);
    }
  } else if (hz.state === "open") {
    // the swung-out door: its strip beside the fridge, from the top of the fridge to the floor
    const doorX = FRIDGE_X + FRIDGE_OPEN_WORLD_W * 0.55;
    hitOnce(hz, { x: doorX, y: FLOOR_TOP - FRIDGE_H, w: FRIDGE_X + FRIDGE_OPEN_WORLD_W + 6 - doorX, h: FRIDGE_H - 6 }, fighters, out, FRIDGE_DMG, 2.6);
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = FRIDGE_CYCLE;
    }
  }
}

export function tickBarHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "bar-bottle") {
      tickBottle(hz, fighters, out);
    } else if (hz.kind === "bar-fridge") {
      tickFridge(hz, fighters, out);
    }
  }
  return out;
}

export function drawBarHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "bar-bottle") {
      drawBottle(ctx, hz);
    } else if (hz.kind === "bar-fridge") {
      drawFridge(ctx, hz);
    }
  }
}

function drawBottle(ctx, hz) {
  if (hz.state === "warn") {
    warnMark(ctx, hz.x, BOTTLE_SHELF_Y - 16, hz.timer);
    return;
  }
  if (hz.state === "fall" && ready(ART.bottleUp)) {
    ctx.drawImage(ART.bottleUp, hz.x - BOTTLE_UP_WORLD_W / 2, hz.y, BOTTLE_UP_WORLD_W, BOTTLE_H);
  } else if (hz.state === "roll" && ready(ART.bottleLie)) {
    ctx.drawImage(ART.bottleLie, hz.x - BOTTLE_ROLL_W / 2, hz.y, BOTTLE_ROLL_W, BOTTLE_ROLL_H);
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
  ctx.drawImage(im, FRIDGE_X + shake, FLOOR_TOP - FRIDGE_H, w, FRIDGE_H);
  if (warn) {
    warnMark(ctx, FRIDGE_X + w / 2, FLOOR_TOP - FRIDGE_H - 10, hz.timer);
  }
}
