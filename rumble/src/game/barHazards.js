// The indoor bar (Lefty's inside): the bartender throws from behind the counter, two bottles at a time, one each way.
// A throw is beer most of the time and water a quarter of the time. Beer hurts a fighter it hits, water heals one, and each
// bottle smashes on the floor. The pawn shop: the fridge door swings out of the cooler on the back wall, and drinks and food spill out.
// A spilled item touches fighters only while it is falling: water, beans and bread heal, soda and the green bottle hurt,
// and the crushed can, bag and box are junk.
// Sprites: bar-bottle-a (beer bottle), bar-fridge-closed and bar-fridge-open (cut from the bottle and fridge sheets),
// fridge-* (the drinks and food, cut from the drinks and food sheet; fridge-water is also the bartender's water bottle).
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { pace } from "./hazardPace";
import { ROOM_S, ROOM_W, ROOM_X0, roomPt } from "./stages/roomPaint";
import { STAGE_H } from "./types";
import bottleUpArt from "../assets/stages/bar-bottle-a.webp";
import fridgeClosedArt from "../assets/stages/bar-fridge-closed.webp";
import fridgeOpenArt from "../assets/stages/bar-fridge-open.webp";
import crushedCanArt from "../assets/stages/fridge-can-crushed.webp";
import greenBottleArt from "../assets/stages/fridge-bottle-green.webp";
import bagArt from "../assets/stages/fridge-bag.webp";
import boxArt from "../assets/stages/fridge-box.webp";
import beansArt from "../assets/stages/fridge-can-beans.webp";
import waterArt from "../assets/stages/fridge-water.webp";
import sodaArt from "../assets/stages/fridge-soda.webp";
import breadArt from "../assets/stages/fridge-bread.webp";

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
  water: load(waterArt),
  fridgeClosed: load(fridgeClosedArt),
  fridgeOpen: load(fridgeOpenArt),
};
const ready = (im) => im && im.complete && im.naturalWidth;

// sprite pixel sizes (the cut sheets), used to set world sizes without waiting for the images to load
const BOTTLE_UP_W = 68;
const BOTTLE_UP_H = 184;
const WATER_CUT_W = 82;
const WATER_CUT_H = 200;
const FRIDGE_SPRITE_H = 342;
const FRIDGE_CLOSED_W = 177;
const FRIDGE_OPEN_W = 243;

// a thrown bottle is a fighter-scale object: about half a fighter tall
const BOTTLE_H = 60;
const BOTTLE_UP_WORLD_W = BOTTLE_H * (BOTTLE_UP_W / BOTTLE_UP_H);
const WATER_W = BOTTLE_H * (WATER_CUT_W / WATER_CUT_H);

// the bartender (the bar girl) stands behind the counter at painting point (660, 400). Her bottles leave her hand just above the counter top.
const THROW_FROM = roomPt(660, 400);
const THROW_X = THROW_FROM.x;
const THROW_Y = THROW_FROM.y - 22;
const THROW_CYCLE = pace(420);
const THROW_WARN = 40;
const THROW_FLIGHT = 46; // frames from the release to the floor
const THROW_ARC = 110; // how high a bottle rises over its flight, in world px
const THROW_DMG = 6; // beer
const THROW_SPREAD = 220; // how far the bottle going the other way lands from the bar
const WATER_CHANCE = 0.25; // share of throws that are water instead of beer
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

// the spilled items. Each is drawn with its longest side at ITEM_MAX world px (the cut sheet is 200 px on its longest side).
// Only a touch while the item is still falling counts: water, beans and bread heal, soda and the green bottle hurt, the rest is junk.
const ITEM_MAX = 40;
const ITEM_SCALE = ITEM_MAX / 200;
const SPILL = [
  { im: load(crushedCanArt), w: 200, h: 145, effect: "none" },
  { im: load(greenBottleArt), w: 77, h: 200, effect: "hurt" },
  { im: load(bagArt), w: 200, h: 168, effect: "none" },
  { im: load(boxArt), w: 200, h: 145, effect: "none" },
  { im: load(beansArt), w: 134, h: 200, effect: "heal" },
  { im: load(waterArt), w: WATER_CUT_W, h: WATER_CUT_H, effect: "heal" },
  { im: load(sodaArt), w: 116, h: 200, effect: "hurt" },
  { im: load(breadArt), w: 200, h: 190, effect: "heal" },
];
const SPILL_FIRST = 8; // frames into the opening before the first item leaves the door
const SPILL_EVERY = 11; // frames between items
const SPILL_LAST = 60; // no new items after this many frames of the opening
const SPILL_KICK_MIN = 1.2; // leftward speed when an item leaves the door
const SPILL_KICK_MAX = 3.4;
const SPILL_GRAV = 0.42;
const SPILL_LIFE = 150; // frames an item lies on the floor before it fades
const SPILL_FADE = 20;
const SPILL_HEAL = 0.06; // share of max HP a touch restores
const SPILL_HURT = 4;
const SPILL_OUT_X = FRIDGE_X + FRIDGE_OPEN_WORLD_W * 0.5;
const SPILL_OUT_Y = FRIDGE_BASE - FRIDGE_H * 0.55;

// the junk on the shelf above the bar: three pieces (the crushed can, bag and box). One drops when a fighter is knocked around the bar's furniture.
const JUNK = SPILL.filter((s) => s.effect === "none");
const JUNK_SHELF_Y = 352; // the top of the shelf above the bar, world px
const JUNK_SLOT_X = [430, 505, 600];
const JUNK_FURN_X0 = 340; // the bar's furniture (the stools and the floor in front of the counter), world px
const JUNK_FURN_X1 = 700;
const JUNK_COOL = 60; // frames between drops
const JUNK_RESPAWN = 480; // frames before a dropped piece goes back on the shelf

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

// a drink or food restores HP to each fighter it touches, once per item
function healOnce(hz, box, fighters) {
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || hz.hit.includes(f)) {
      continue;
    }
    if (!rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 4, f.w - 8, f.h - 6)) {
      continue;
    }
    hz.hit.push(f);
    f.hp = Math.min(f.maxHp, f.hp + f.maxHp * SPILL_HEAL);
    burstAt(f.x + f.w / 2, f.y + f.h / 2, 3);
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

// the hazards for one room: the bartender's throws in the bar, the fridge door in the pawn shop
export function makeBarHazards(stageId) {
  if (stageId === "pawn-shop") {
    return [{ kind: "bar-fridge", state: "idle", timer: Math.round(FRIDGE_CYCLE / 2), hit: [], items: [] }];
  }
  return [
    { kind: "bar-throw", state: "idle", timer: Math.round(THROW_CYCLE / 2), shots: [], hit: [] },
    { kind: "bar-junk", slots: JUNK_SLOT_X.map((x, i) => ({ x, up: true, back: 0, sp: JUNK[i] })), items: [], was: [], cool: 0 },
  ];
}

// the width of a thrown bottle's sprite in world px
const shotW = (s) => (s.drink === "water" ? WATER_W : BOTTLE_UP_WORLD_W);

// one throw is two bottles, one each way: the first flies at the fighter nearest the bar, the second lands on the other side of the bar.
// Both are beer, or both are water a quarter of the time.
function pickShots(fighters) {
  let near = null;
  for (const f of fighters) {
    if (!f.ko && (!near || Math.abs(f.x - THROW_X) < Math.abs(near.x - THROW_X))) {
      near = f;
    }
  }
  const aim = near ? near.x + near.w / 2 : THROW_X;
  const side = aim >= THROW_X ? 1 : -1;
  const lo = ROOM_X0 + 30;
  const hi = ROOM_X0 + ROOM_W - 30;
  const clamp = (x) => Math.min(hi, Math.max(lo, x));
  const drink = Math.random() < WATER_CHANCE ? "water" : "beer";
  return [clamp(aim), clamp(THROW_X - side * THROW_SPREAD)].map((tx) => ({ kind: "bar-throw", drink, tx, x: THROW_X, y: THROW_Y, spin: 0, hit: [] }));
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
      hz.shots = pickShots(fighters);
      hz.state = "throw";
      hz.timer = THROW_FLIGHT;
    }
  } else if (hz.state === "throw") {
    const p = Math.min(1, (THROW_FLIGHT - hz.timer) / THROW_FLIGHT);
    for (const s of hz.shots) {
      s.x = THROW_X + (s.tx - THROW_X) * p;
      s.y = THROW_Y + (BOTTLE_LAND_Y - THROW_Y) * p - THROW_ARC * 4 * p * (1 - p);
      s.spin = p * 9;
      const w = shotW(s);
      const box = { x: s.x - w / 2, y: s.y - BOTTLE_H / 2, w, h: BOTTLE_H };
      if (s.drink === "water") {
        healOnce(s, box, fighters);
      } else {
        hitOnce(s, box, fighters, out, THROW_DMG, 2.2);
      }
    }
    if (hz.timer <= 0) {
      for (const s of hz.shots) {
        burstAt(s.tx, FLOOR_TOP, 4);
      }
      addTrauma(0.2);
      hz.state = "smash";
      hz.timer = 12;
    }
  } else if (hz.state === "smash") {
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = THROW_CYCLE;
      hz.shots = [];
    }
  }
}

function spawnItem(hz) {
  const sp = SPILL[Math.floor(Math.random() * SPILL.length)];
  const kick = SPILL_KICK_MIN + Math.random() * (SPILL_KICK_MAX - SPILL_KICK_MIN);
  hz.items.push({
    kind: "bar-fridge",
    sp,
    w: sp.w * ITEM_SCALE,
    h: sp.h * ITEM_SCALE,
    x: SPILL_OUT_X,
    y: SPILL_OUT_Y,
    vx: -kick,
    vy: -(4.5 + Math.random() * 2.5),
    ang: 0,
    spin: (Math.random() - 0.5) * 0.3,
    air: true,
    bounces: 0,
    life: 0,
    hit: [],
  });
}

// a falling item touches fighters only while it is airborne; food and water restore HP, soda and bottles hurt
function touchItem(it, fighters, out) {
  const box = { x: it.x - it.w / 2, y: it.y - it.h / 2, w: it.w, h: it.h };
  if (it.sp.effect === "hurt") {
    hitOnce(it, box, fighters, out, SPILL_HURT, 1.2);
  } else if (it.sp.effect === "heal") {
    healOnce(it, box, fighters);
  }
}

function tickItem(it, fighters, out) {
  if (!it.air) {
    it.life++;
    it.vx *= 0.9;
    it.x += it.vx;
    return;
  }
  it.vy += SPILL_GRAV;
  it.x += it.vx;
  it.y += it.vy;
  it.ang += it.spin;
  touchItem(it, fighters, out);
  const landY = FLOOR_TOP - it.h / 2;
  if (it.y >= landY) {
    it.y = landY;
    if (it.bounces === 0 && it.vy > 2) {
      // one small bounce, then it lies where it lands
      it.vy = -it.vy * 0.35;
      it.vx *= 0.6;
      it.bounces = 1;
    } else {
      it.air = false;
      it.vy = 0;
      it.spin = 0;
    }
  }
}

// the shelf junk: a piece drops from above the nearest slot to a fighter who was just knocked around the bar's furniture
function dropJunk(hz, f) {
  const cx = f.x + f.w / 2;
  let best = null;
  for (const s of hz.slots) {
    if (s.up && (!best || Math.abs(s.x - cx) < Math.abs(best.x - cx))) {
      best = s;
    }
  }
  if (!best) {
    return;
  }
  best.up = false;
  best.back = JUNK_RESPAWN;
  const sp = { ...best.sp, effect: "hurt" };
  const w = sp.w * ITEM_SCALE;
  const h = sp.h * ITEM_SCALE;
  hz.items.push({ kind: "bar-junk", sp, w, h, x: best.x, y: JUNK_SHELF_Y - h / 2, vx: 0, vy: 0, ang: 0, spin: (Math.random() - 0.5) * 0.3, air: true, bounces: 0, life: 0, hit: [] });
}

function tickJunk(hz, fighters, out) {
  for (const s of hz.slots) {
    if (!s.up && --s.back <= 0) {
      s.up = true;
    }
  }
  // a fighter who has just gone into hitstun over the bar's furniture brings a piece down onto them
  const stunned = fighters.filter((f) => !f.ko && f.hitstun > 0);
  for (const f of stunned) {
    const cx = f.x + f.w / 2;
    if (!hz.was.includes(f) && hz.cool <= 0 && cx > JUNK_FURN_X0 && cx < JUNK_FURN_X1) {
      dropJunk(hz, f);
      hz.cool = JUNK_COOL;
    }
  }
  hz.was = stunned;
  if (hz.cool > 0) {
    hz.cool--;
  }
  tickSpill(hz, fighters, out);
}

function drawJunkShelf(ctx, hz) {
  for (const s of hz.slots) {
    if (!s.up || !ready(s.sp.im)) {
      continue;
    }
    const w = s.sp.w * ITEM_SCALE;
    const h = s.sp.h * ITEM_SCALE;
    ctx.drawImage(s.sp.im, s.x - w / 2, JUNK_SHELF_Y - h, w, h);
  }
}

function tickSpill(hz, fighters, out) {
  for (const it of hz.items) {
    tickItem(it, fighters, out);
  }
  hz.items = hz.items.filter((it) => it.air || it.life <= SPILL_LIFE + SPILL_FADE);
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
    // items leave the door every SPILL_EVERY frames, from the first one at SPILL_FIRST up to SPILL_LAST
    const elapsed = FRIDGE_OPEN - hz.timer;
    if (elapsed >= SPILL_FIRST && elapsed <= SPILL_LAST && (elapsed - SPILL_FIRST) % SPILL_EVERY === 0) {
      spawnItem(hz);
    }
    // the swung-out door: its strip beside the fridge, from the top of the fridge down to the floor
    const doorX = FRIDGE_X + FRIDGE_OPEN_WORLD_W * 0.55;
    const top = FRIDGE_BASE - FRIDGE_H;
    hitOnce(hz, { x: doorX, y: top, w: FRIDGE_X + FRIDGE_OPEN_WORLD_W + 6 - doorX, h: FLOOR_TOP - top }, fighters, out, FRIDGE_DMG, 2.6);
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = FRIDGE_CYCLE;
    }
  }
  tickSpill(hz, fighters, out);
}

export function tickBarHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "bar-throw") {
      tickThrow(hz, fighters, out);
    } else if (hz.kind === "bar-fridge") {
      tickFridge(hz, fighters, out);
    } else if (hz.kind === "bar-junk") {
      tickJunk(hz, fighters, out);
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
    } else if (hz.kind === "bar-junk") {
      drawJunkShelf(ctx, hz);
    }
  }
}

// the spilled items, drawn after the pawn counter's front so they fly and land over the glass
export function drawBarHazardsFront(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "bar-fridge" || hz.kind === "bar-junk") {
      drawSpill(ctx, hz);
    }
  }
}

function drawThrow(ctx, hz) {
  if (hz.state === "warn") {
    warnMark(ctx, THROW_X, THROW_Y - 52, hz.timer);
    return;
  }
  if (hz.state !== "throw") {
    return;
  }
  for (const s of hz.shots) {
    const im = s.drink === "water" ? ART.water : ART.bottleUp;
    if (!ready(im)) {
      continue;
    }
    const w = shotW(s);
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.spin);
    ctx.drawImage(im, -w / 2, -BOTTLE_H / 2, w, BOTTLE_H);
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

function drawSpill(ctx, hz) {
  for (const it of hz.items) {
    if (!ready(it.sp.im)) {
      continue;
    }
    const fade = it.life > SPILL_LIFE ? Math.max(0, 1 - (it.life - SPILL_LIFE) / SPILL_FADE) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(it.x, it.y);
    ctx.rotate(it.ang);
    ctx.drawImage(it.sp.im, -it.w / 2, -it.h / 2, it.w, it.h);
    ctx.restore();
  }
}
