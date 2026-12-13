// The Skywalk's hazards, two of them:
// - the vending machine on the bridge spits out a snack or a drink every few seconds. Most are hurtful (the bag and box hurt a little, the soda and the green bottle more);
//   a water (a quarter of the time) heals. Like the bar's spilled drinks, only a touch while an item is still airborne counts, and it lies on the floor for a while after.
// - an exposed ceiling wire hangs from the steel truss and sparks at its tip. The art is the four-frame strip in skywalk-haz-wire.webp: frames 0-2 spark, frame 3 is the dead wire.
import { applyHit, rectsOverlap } from "./fighter";
import { markGround, markOverhead } from "./hazardZones";
import { burstAt } from "./fx/particles";
import { pace } from "./hazardPace";
import { STAGE_H } from "./types";
import bagArt from "../assets/stages/fridge-bag.webp";
import boxArt from "../assets/stages/fridge-box.webp";
import sodaArt from "../assets/stages/fridge-soda.webp";
import greenBottleArt from "../assets/stages/fridge-bottle-green.webp";
import waterArt from "../assets/stages/fridge-water.webp";
import wireArt from "../assets/stages/skywalk-haz-wire.webp";

const FLOOR_TOP = STAGE_H - 80;
const KB = 2.6;

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
const ready = (im) => im && im.complete && im.naturalWidth;

// the vending machine is in the painting. Its dispenser slot (world px) is where the items leave the machine.
const VEND_OUT = { x: 692, y: 438 };
const VEND_CYCLE = pace(300);
const VEND_WARN = 35;
const VEND_GRAV = 0.42;
const VEND_LIFE = 150; // frames an item lies on the floor before it fades
const VEND_FADE = 20;
const VEND_WATER = 0.25; // share of items that are water
const VEND_HEAL = 0.06; // share of max HP a water restores
// each item is drawn with its longest side at ITEM_MAX world px (the cut sheets are 200 px on their longest side), as at the bar
const ITEM_MAX = 40;
const ITEM_SCALE = ITEM_MAX / 200;
const SNACK_HURT = 3;
const DRINK_HURT = 4;
const ITEMS = [
  { im: load(bagArt), w: 200, h: 168, hurt: SNACK_HURT },
  { im: load(boxArt), w: 200, h: 145, hurt: SNACK_HURT },
  { im: load(sodaArt), w: 116, h: 200, hurt: DRINK_HURT },
  { im: load(greenBottleArt), w: 77, h: 200, hurt: DRINK_HURT },
];
const WATER = { im: load(waterArt), w: 82, h: 200 };

// the wire strip: four frames, each 332 x 605 world px, side by side. The strip's left edge puts the tip at x 560.
const WIRE_IM = load(wireArt);
const WIRE_FW = 332;
const WIRE_FH = 605;
const WIRE_X = 385;
const WIRE_OFF = pace(360);
const WIRE_WARN = 40;
const WIRE_ON = 75;
const WIRE_DMG = 6;
const WIRE_FRAME_MS = 5; // frames each spark frame shows
const WIRE_DEAD = 3; // the frame of the dead wire
// the tip zone on the floor: where the sparks land
const WIRE_HIT = { x: 526, y: FLOOR_TOP - 90, w: 68, h: 90 };
const WIRE_TIP = { x: 560, y: FLOOR_TOP - 40 };

export function makeSkywalkHazards() {
  return [
    { kind: "skywalk-vend", state: "idle", timer: Math.round(VEND_CYCLE / 2), items: [] },
    { kind: "skywalk-wire", state: "off", timer: Math.round(WIRE_OFF / 2) },
  ];
}

export function tickSkywalkHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "skywalk-vend") {
      tickVend(hz, fighters, out);
    } else if (hz.kind === "skywalk-wire") {
      tickWire(hz, fighters, out);
    }
  }
  return out;
}

export function drawSkywalkHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "skywalk-vend") {
      drawVend(ctx, hz);
    } else if (hz.kind === "skywalk-wire") {
      drawWire(ctx, hz);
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

// --- vending machine ---

function spawnItem(hz) {
  const water = Math.random() < VEND_WATER;
  const sp = water ? WATER : ITEMS[Math.floor(Math.random() * ITEMS.length)];
  const side = Math.random() < 0.5 ? -1 : 1;
  hz.items.push({
    sp,
    water,
    w: sp.w * ITEM_SCALE,
    h: sp.h * ITEM_SCALE,
    x: VEND_OUT.x,
    y: VEND_OUT.y,
    vx: side * (1.2 + Math.random() * 2.2),
    vy: -(5 + Math.random() * 2.5),
    ang: 0,
    spin: (Math.random() - 0.5) * 0.3,
    air: true,
    bounces: 0,
    life: 0,
    hit: [],
  });
  burstAt(VEND_OUT.x, VEND_OUT.y, 2);
}

// one hit per item, knocking the fighter away from the item's centre (as the bar's spilled items do)
function hitOnce(it, box, fighters, out, dmg, kb) {
  markGround(box.x, box.y, box.w, box.h); // the CPU's danger zone while the item is live (hazardZones.js)
  const cx = box.x + box.w / 2;
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || it.hit.includes(f)) {
      continue;
    }
    if (!rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 4, f.w - 8, f.h - 6)) {
      continue;
    }
    it.hit.push(f);
    const away = f.x + f.w / 2 >= cx ? 1 : -1;
    const angle = away > 0 ? -0.6 : Math.PI + 0.6;
    const owner = { x: cx - 15, y: f.y, w: 30, h: 40, facing: -away, attackKind: "heavy", move: null };
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: dmg, knockback: kb, angle, owner });
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "skywalk-vend", weight: "heavy" });
  }
}

// a water restores HP to each fighter it touches, once per item
function healOnce(it, box, fighters) {
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || it.hit.includes(f)) {
      continue;
    }
    if (!rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 4, f.w - 8, f.h - 6)) {
      continue;
    }
    it.hit.push(f);
    f.hp = Math.min(f.maxHp, f.hp + f.maxHp * VEND_HEAL);
    burstAt(f.x + f.w / 2, f.y + f.h / 2, 3);
  }
}

function touchItem(it, fighters, out) {
  const box = { x: it.x - it.w / 2, y: it.y - it.h / 2, w: it.w, h: it.h };
  if (it.water) {
    healOnce(it, box, fighters);
  } else {
    hitOnce(it, box, fighters, out, it.sp.hurt, 1.2);
  }
}

function tickItem(it, fighters, out) {
  if (!it.air) {
    it.life++;
    it.vx *= 0.9;
    it.x += it.vx;
    return;
  }
  it.vy += VEND_GRAV;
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

function tickVend(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "idle") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = VEND_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      spawnItem(hz);
      hz.state = "idle";
      hz.timer = VEND_CYCLE;
    }
  }
  for (const it of hz.items) {
    tickItem(it, fighters, out);
  }
  hz.items = hz.items.filter((it) => it.air || it.life <= VEND_LIFE + VEND_FADE);
}

function drawVend(ctx, hz) {
  if (hz.state === "warn") {
    warnMark(ctx, VEND_OUT.x, VEND_OUT.y - 30, hz.timer);
  }
  for (const it of hz.items) {
    if (!ready(it.sp.im)) {
      continue;
    }
    const fade = it.life > VEND_LIFE ? Math.max(0, 1 - (it.life - VEND_LIFE) / VEND_FADE) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(it.x, it.y);
    ctx.rotate(it.ang);
    ctx.drawImage(it.sp.im, -it.w / 2, -it.h / 2, it.w, it.h);
    ctx.restore();
  }
}

// --- exposed ceiling wire ---

// one touch per tick, as the other shocks do: the fighter's hitstun and invuln stop it from being hit again straight away
function tryHit(hb, fighters, out) {
  markOverhead(hb.x, hb.y, hb.w, hb.h); // the ceiling wire's spark: it reaches fighters in the air (hazardZones.js)
  for (const f of fighters) {
    if (!(f.ko || f.invuln > 0 || f.hitstun > 0)) {
      if (rectsOverlap(hb.x, hb.y, hb.w, hb.h, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
        applyHit(f, hb);
        out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "skywalk-wire" });
      }
    }
  }
}

function tickWire(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "off") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = WIRE_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "on";
      hz.timer = WIRE_ON;
    }
  } else if (hz.state === "on") {
    const hb = {
      x: WIRE_HIT.x,
      y: WIRE_HIT.y,
      w: WIRE_HIT.w,
      h: WIRE_HIT.h,
      damage: WIRE_DMG,
      knockback: KB,
      angle: -Math.PI / 2,
      owner: { facing: 1, x: WIRE_HIT.x, y: WIRE_HIT.y, w: WIRE_HIT.w, h: WIRE_HIT.h, damage: 0 },
    };
    tryHit(hb, fighters, out);
    if (hz.timer % 3 === 0) {
      burstAt(WIRE_TIP.x + (Math.random() - 0.5) * 40, WIRE_TIP.y + Math.random() * 40, 1);
    }
    if (hz.timer <= 0) {
      hz.state = "off";
      hz.timer = WIRE_OFF;
    }
  }
}

function drawWire(ctx, hz) {
  if (!ready(WIRE_IM)) {
    return;
  }
  let frame = WIRE_DEAD;
  if (hz.state === "on") {
    frame = Math.floor((WIRE_ON - hz.timer) / WIRE_FRAME_MS) % 3;
  }
  ctx.drawImage(WIRE_IM, frame * WIRE_FW, 0, WIRE_FW, WIRE_FH, WIRE_X, 0, WIRE_FW, WIRE_FH);
  if (hz.state === "warn") {
    warnMark(ctx, WIRE_TIP.x, WIRE_HIT.y - 14, hz.timer);
  }
}
