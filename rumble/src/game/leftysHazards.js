// Lefty's hazards, all drawn from the hand-painted sheets:
//  - the hanging Lefty's sign off the building corner sparks, snaps and crashes down
//  - the sidewalk steam vent blasts a column of steam that launches you
//  - a downed power line in the puddle by the barricades goes live
//  - the fire escape balcony gets electrified
//  - Big Earl the bouncer opens the door, throws a random drunk out into the street,
//    stomps out, shoves whoever is in front of him, dusts off and goes back inside
import { applyHit, getActiveHitbox, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { pace } from "./hazardPace";
import { addTrauma } from "./fx/shake";
import { PLATFORMS, PLATFORM_INDEX } from "./stages/current";
import { STAGE_W } from "./types";
import { LEFTYS_FLOOR, leftysAt } from "./stages/Stage_02_LeftysRooftop";
import signArt from "../assets/stages/leftys-sign.webp";
import ventArt from "../assets/stages/leftys-vent.webp";
import wireArt from "../assets/stages/leftys-wire.webp";
import girderArt from "../assets/stages/leftys-girder.webp";
import earlArt from "../assets/stages/leftys-earl.webp";
import suitArt from "../assets/stages/leftys-patron-suit.webp";
import redpunkArt from "../assets/stages/leftys-patron-redpunk.webp";
import camoArt from "../assets/stages/leftys-patron-camo.webp";
import afroArt from "../assets/stages/leftys-patron-afro.webp";
import sedanArt from "../assets/stages/alley-sedan.webp";
import { ALLEY_ART_R, ALLEY_FLOOR_Y, alleyAt } from "./stages/Stage_14_LeftysAlley";

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
// strip layouts from the cutter: frame size, anchor point inside a frame, world units per strip px
const SIGN = { img: load(signArt), frames: 6, w: 139, h: 161, ax: 137, ay: 160, k: 0.72 };
const VENT = { img: load(ventArt), frames: 5, w: 109, h: 233, ax: 54, ay: 232, k: 0.92 };
const WIRE = { img: load(wireArt), frames: 4, w: 177, h: 82, ax: 1, ay: 81, k: 0.56 };
const GIRDER = { img: load(girderArt), frames: 4, w: 175, h: 57, ax: 87, ay: 56, k: 0.68, top: 25 };
const EARL = { img: load(earlArt), frames: 8, w: 141, h: 160, ax: 55, ay: 159, k: 0.57 };
const PATRONS = [
  { img: load(suitArt), frames: 4, w: 104, h: 97 },
  { img: load(redpunkArt), frames: 4, w: 105, h: 86 },
  { img: load(camoArt), frames: 4, w: 107, h: 96 },
  { img: load(afroArt), frames: 4, w: 95, h: 102 },
];
const PATRON_K = 0.76;

const ready = (s) => s?.img && s.img.complete && s.img.naturalWidth;

// one frame of a strip, with its anchor at (x, y); flip mirrors around the anchor
function drawFrame(ctx, s, frame, x, y, flip = false, alpha = 1) {
  if (!ready(s)) {
    return;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (flip) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(s.img, frame * s.w, 0, s.w, s.h, -s.ax * s.k, -s.ay * s.k, s.w * s.k, s.h * s.k);
  ctx.restore();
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

// hit every fighter overlapping box once per hazard swing; returns true if anyone got hit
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

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// ---------- the hanging sign ----------
const SIGN_POS = leftysAt(1450, 0).x; // bracket on the building's right corner
const SIGN_LIFT = 64; // how far above its crash spot the sign hangs
function signBox(hz) {
  const s = SIGN;
  return { x: SIGN_POS - (s.ax - 12) * s.k, y: hz.y - 92 * s.k, w: 108 * s.k, h: 60 * s.k };
}
function tickSign(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "hang") {
    hz.y = LEFTYS_FLOOR - SIGN_LIFT;
    if (hz.t > hz.wait) {
      hz.phase = "warn";
      hz.t = 0;
    }
  } else if (hz.phase === "warn") {
    if (hz.t % 6 === 0) {
      burstAt(SIGN_POS - 4, LEFTYS_FLOOR - SIGN_LIFT - 120 * SIGN.k, 1);
    }
    if (hz.t > 55) {
      hz.phase = "snap";
      hz.t = 0;
    }
  } else if (hz.phase === "snap") {
    if (hz.t > 12) {
      hz.phase = "fall";
      hz.t = 0;
      hz.vy = 1;
      hz.hit = [];
    }
  } else if (hz.phase === "fall") {
    hz.vy += 0.9;
    hz.y = Math.min(LEFTYS_FLOOR, hz.y + hz.vy);
    hitFighters(hz, signBox(hz), fighters, out, { dmg: 11, kb: 6, angle: -Math.PI / 2 + 0.3, down: true });
    if (hz.y >= LEFTYS_FLOOR) {
      hz.phase = "crash";
      hz.t = 0;
      addTrauma(0.35);
      burstAt(SIGN_POS - 40, LEFTYS_FLOOR - 6, 3);
      burstAt(SIGN_POS - 15, LEFTYS_FLOOR - 6, 2);
    }
  } else if (hz.phase === "crash") {
    if (hz.t < 6) {
      hitFighters(hz, signBox(hz), fighters, out, { dmg: 11, kb: 6, angle: -Math.PI / 2 + 0.3, down: true });
    }
    if (hz.t > 24) {
      hz.phase = "rubble";
      hz.t = 0;
    }
  } else if (hz.phase === "rubble") {
    if (hz.t > 170) {
      hz.phase = "hang";
      hz.fresh = true;
      hz.t = 0;
      hz.wait = pace(rnd(520, 820));
    }
  }
}
function drawSign(ctx, hz) {
  const frame = { hang: 0, warn: Math.floor(hz.t / 5) % 2, snap: 2, fall: 3, crash: 4, rubble: 5 }[hz.phase];
  let alpha = 1;
  if (hz.phase === "rubble" && hz.t > 140) {
    alpha = Math.max(0, 1 - (hz.t - 140) / 30);
  }
  if (hz.phase === "hang" && hz.t < 20 && hz.fresh) {
    alpha = hz.t / 20; // a new sign fades back in after the last one gets cleared
  }
  // hanging frames sit SIGN_LIFT above the crash spot; the falling frame drops with hz.y
  const y = hz.phase === "fall" ? hz.y : hz.phase === "crash" || hz.phase === "rubble" ? LEFTYS_FLOOR : LEFTYS_FLOOR - SIGN_LIFT;
  drawFrame(ctx, SIGN, frame, SIGN_POS, y, false, alpha);
  if (hz.phase === "warn") {
    warnMark(ctx, SIGN_POS - 40, LEFTYS_FLOOR - SIGN_LIFT - SIGN.h * SIGN.k + 4, hz.t);
  }
}

// ---------- steam vent ----------
const VENT_X = leftysAt(681, 0).x;
function tickVent(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "idle" && hz.t > hz.wait) {
    hz.phase = "warn";
    hz.t = 0;
  } else if (hz.phase === "warn" && hz.t > 42) {
    hz.phase = "blast";
    hz.t = 0;
    hz.hit = [];
  } else if (hz.phase === "blast") {
    const h = hz.t < 8 ? 120 : 165;
    hitFighters(hz, { x: hz.g.ventX - 26, y: hz.g.floor - h, w: 52, h }, fighters, out, { dmg: 6, kb: 8, angle: -Math.PI / 2, down: false, weight: "jab" });
    if (hz.t > 50) {
      hz.phase = "fade";
      hz.t = 0;
    }
  } else if (hz.phase === "fade" && hz.t > 30) {
    hz.phase = "idle";
    hz.t = 0;
    hz.wait = pace(rnd(260, 420));
  }
}
function drawVent(ctx, hz) {
  const frame = { idle: 0, warn: 1, blast: hz.t < 8 ? 2 : 3, fade: 4 }[hz.phase];
  drawFrame(ctx, VENT, frame, hz.g.ventX, hz.g.floor + 3);
}

// ---------- live wire ----------
const WIRE_X = leftysAt(1478, 0).x;
const WIRE_LEN = 168 * WIRE.k;
function tickWire(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "off" && hz.t > hz.wait) {
    hz.phase = "warn";
    hz.t = 0;
  } else if (hz.phase === "warn" && hz.t > 45) {
    hz.phase = "on";
    hz.t = 0;
    hz.hit = [];
  } else if (hz.phase === "on") {
    // a jolt every half second; jump over it
    if (hz.t % 30 === 0) {
      hz.hit = [];
    }
    hitFighters(hz, { x: hz.g.wireX + 6, y: hz.g.floor - 20, w: WIRE_LEN - 12, h: 22 }, fighters, out, { dmg: 6, kb: 4, angle: -Math.PI / 2 + 0.2, weight: "jab" });
    if (hz.t % 5 === 0) {
      burstAt(hz.g.wireX + Math.random() * WIRE_LEN, hz.g.floor - 6, 1);
    }
    if (hz.t > 80) {
      hz.phase = "off";
      hz.t = 0;
      hz.wait = pace(rnd(300, 460));
    }
  }
}
function drawWire(ctx, hz) {
  const frame = hz.phase === "off" ? 0 : hz.phase === "warn" ? (Math.floor(hz.t / 6) % 2 ? 1 : 0) : Math.floor(hz.t / 4) % 2 ? 2 : 3;
  drawFrame(ctx, WIRE, frame, hz.g.wireX, hz.g.floor + 5);
}

// ---------- electrified fire escape ----------
function tickGirder(hz, fighters, out) {
  hz.t++;
  const p = PLATFORMS[PLATFORM_INDEX.fireEscape];
  if (!p) {
    return;
  }
  if (hz.phase === "off" && hz.t > hz.wait) {
    hz.phase = "warn";
    hz.t = 0;
  } else if (hz.phase === "warn" && hz.t > 45) {
    hz.phase = "on";
    hz.t = 0;
    hz.hit = [];
  } else if (hz.phase === "on") {
    if (hz.t % 30 === 0) {
      hz.hit = [];
    }
    hitFighters(hz, { x: p.x, y: p.y - 14, w: p.w, h: 18 }, fighters, out, { dmg: 6, kb: 5, angle: -Math.PI / 2, weight: "jab" });
    if (hz.t % 4 === 0) {
      burstAt(p.x + Math.random() * p.w, p.y - 4, 1);
    }
    if (hz.t > 90) {
      hz.phase = "off";
      hz.t = 0;
      hz.wait = pace(rnd(300, 480));
    }
  }
}
function drawGirder(ctx, hz) {
  const p = PLATFORMS[PLATFORM_INDEX.fireEscape];
  if (!p || !ready(GIRDER)) {
    return;
  }
  const g = GIRDER;
  const k = p.w / 170;
  const x = p.x + p.w / 2;
  const y = p.y - g.top * k + g.ay * k;
  const s = { ...g, k };
  if (hz.phase === "off") {
    // quiet: just the beam, no sparks
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x - 10, p.y - 2, p.w + 20, 60);
    ctx.clip();
    drawFrame(ctx, s, 0, x, y);
    ctx.restore();
    return;
  }
  const frame = hz.phase === "warn" ? (Math.floor(hz.t / 6) % 2 ? 0 : 3) : Math.floor(hz.t / 4) % 2 ? 1 : 2;
  drawFrame(ctx, s, frame, x, y);
}

// ---------- Big Earl and the people he throws out ----------
const DOOR = { x0: leftysAt(838, 0).x, x1: leftysAt(958, 0).x, y0: leftysAt(0, 372).y, y1: leftysAt(0, 571).y };
const DOOR_CX = (DOOR.x0 + DOOR.x1) / 2;
// [phase, frames]; earl frames: 0-1 doorway, 2 point, 3-4 stomp, 5-6 shove, 7 dust off
const EARL_SEQ = [["door", 40], ["look", 34], ["point", 34], ["stomp", 30], ["shove", 24], ["dust", 30], ["back", 30], ["door2", 22]];
function earlBox(hz) {
  return { x: hz.dir > 0 ? hz.x + 8 : hz.x - 46, y: hz.g.earlY - 66, w: 38, h: 64 };
}
function tickEarl(hz, fighters, out) {
  hz.t++;
  if (hz.phase === "closed") {
    if (hz.t > hz.wait) {
      // throw them toward whoever is further away from the door, so it reads on screen
      const live = fighters.filter((f) => !f.ko);
      const far = live.sort((a, b) => Math.abs(b.x - hz.g.doorCx) - Math.abs(a.x - hz.g.doorCx))[0];
      hz.dir = far ? (far.x + far.w / 2 >= hz.g.doorCx ? 1 : -1) : Math.random() < 0.5 ? -1 : 1;
      hz.phase = "door";
      hz.t = 0;
      hz.x = hz.g.doorCx;
      hz.hit = [];
    }
    return;
  }
  const idx = EARL_SEQ.findIndex(([p]) => p === hz.phase);
  const [, len] = EARL_SEQ[idx];
  if (hz.phase === "point" && hz.t === 1) {
    // out goes the drunk
    const pick = rnd(0, PATRONS.length - 1);
    hz.patron = { pick: pick === hz.lastPick ? (pick + 1) % PATRONS.length : pick, x: hz.g.doorCx + hz.dir * 6, y: hz.g.earlY - 30, vx: hz.dir * 6.2, vy: -5.2, rot: 0, phase: "fly", t: 0, hit: [], kind: "patron", floor: hz.g.floor };
    hz.lastPick = hz.patron.pick;
  }
  if (hz.phase === "stomp") {
    hz.x += hz.dir * 1.2;
  }
  if (hz.phase === "back") {
    hz.x -= hz.dir * 1.2;
  }
  if (hz.phase === "shove" && hz.t > 6 && hz.t < 18) {
    hitFighters(hz, earlBox(hz), fighters, out, { dmg: 7, kb: 9, fromX: hz.x - hz.dir * 20, down: true });
  }
  // knock Earl's own shove off course if somebody punches him first? No: Earl doesn't flinch.
  if (hz.t >= len) {
    hz.t = 0;
    const next = EARL_SEQ[idx + 1];
    if (next) {
      hz.phase = next[0];
    } else {
      hz.phase = "closed";
      hz.wait = pace(rnd(620, 950));
    }
  }
}
function tickPatron(pz, fighters, out) {
  if (!pz) {
    return;
  }
  pz.t++;
  if (pz.phase === "fly") {
    pz.vy += 0.32;
    pz.x += pz.vx;
    pz.y += pz.vy;
    pz.rot += pz.vx * 0.012;
    const box = { x: pz.x - 22, y: pz.y - 38, w: 44, h: 40 };
    for (const f of fighters) {
      const hb = getActiveHitbox(f);
      if (hb && !f.ko && rectsOverlap(hb.x, hb.y, hb.w, hb.h, box.x, box.y, box.w, box.h)) {
        // batted away: he drops right there
        pz.vx = -pz.vx * 0.35;
        pz.vy = Math.min(pz.vy, -2);
      }
    }
    hitFighters(pz, box, fighters, out, { dmg: 8, kb: 7, fromX: pz.x - pz.vx * 4, down: true });
    if (pz.y >= pz.floor && pz.vy > 0) {
      pz.y = pz.floor;
      pz.phase = "land";
      pz.t = 0;
      pz.rot = 0;
      burstAt(pz.x, pz.floor - 4, 2);
      addTrauma(0.15);
    }
  } else if (pz.phase === "land") {
    pz.x += pz.vx;
    pz.vx *= 0.86;
    if (pz.t > 22) {
      pz.phase = "down";
      pz.t = 0;
    }
  } else if (pz.phase === "down" && pz.t > 110) {
    pz.phase = "gone";
  }
}
function drawEarl(ctx, hz) {
  if (hz.phase === "closed") {
    return;
  }
  // door's open: dark, warm bar light inside
  const g = ctx.createLinearGradient(0, hz.g.door.y0, 0, hz.g.door.y1);
  g.addColorStop(0, "#3a1426");
  g.addColorStop(1, "#140810");
  ctx.fillStyle = g;
  ctx.fillRect(hz.g.door.x0, hz.g.door.y0, hz.g.door.x1 - hz.g.door.x0, hz.g.door.y1 - hz.g.door.y0);
  ctx.fillStyle = "rgba(255,140,90,0.18)";
  ctx.fillRect(hz.g.door.x0, hz.g.door.y0, hz.g.door.x1 - hz.g.door.x0, 10);
  const inDoor = hz.phase === "door" || hz.phase === "look" || hz.phase === "door2";
  const frame = { door: 0, look: 1, point: 2, stomp: 3 + (Math.floor(hz.t / 8) % 2), shove: hz.t < 10 ? 5 : 6, dust: 7, back: 3 + (Math.floor(hz.t / 8) % 2), door2: 0 }[hz.phase];
  const flip = hz.phase === "back" ? hz.dir > 0 : hz.dir < 0;
  // the doorway frames stand on the threshold; out on the sidewalk he stands on the floor
  drawFrame(ctx, EARL, frame, inDoor ? hz.g.doorCx : hz.x, inDoor ? hz.g.door.y1 + 2 : hz.g.earlY + 2, inDoor ? false : flip);
  if (hz.phase === "look") {
    warnMark(ctx, hz.g.doorCx, hz.g.door.y0 - 6, hz.t);
  }
}
function drawPatron(ctx, pz) {
  if (!pz || pz.phase === "gone") {
    return;
  }
  const s = PATRONS[pz.pick];
  if (!ready(s)) {
    return;
  }
  const frame = pz.phase === "fly" ? Math.floor(pz.t / 7) % 2 : pz.phase === "land" ? 2 : 3;
  const alpha = pz.phase === "down" && pz.t > 80 ? Math.max(0, 1 - (pz.t - 80) / 30) : 1;
  const k = PATRON_K;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(pz.x, pz.y);
  // sheets face right; thrown left, mirror them
  if (pz.vx < 0 || (pz.phase !== "fly" && pz.dirLeft)) {
    ctx.scale(-1, 1);
  }
  if (pz.phase === "fly") {
    pz.dirLeft = pz.vx < 0;
    ctx.rotate(Math.abs(pz.rot) * 0.5);
  }
  ctx.drawImage(s.img, frame * s.w, 0, s.w, s.h, -s.w * k / 2, -s.h * k + 2, s.w * k, s.h * k);
  ctx.restore();
}

// ---------- the sedan (Lefty's alley only) ----------
// A rusty sedan drives down the street every ten seconds (600 frames, not paced). It takes the near lane, on the road where the
// fighters stand (it hits them), or the far lane, across the top of the street (behind them: no hit). The lane is random each pass and
// the direction alternates. A near-lane pass gets a "!" on the end it comes from, 40 frames before it. The art faces left, so it drives
// nose first to the left, and is turned round to drive right.
const SEDAN_SPR = { img: load(sedanArt) };
// the near lane's length in world px: about two and a half fighters long, and 85 px (about seven tenths of a fighter) tall. The far lane is FAR_SCALE of it
const SEDAN_W = 300;
const FAR_SCALE = 0.8;
const SEDAN_ASPECT = 0.2833; // height over width of the cut art
const SEDAN_CYCLE = 600;
const SEDAN_WARN = 40;
const SEDAN_SPEED = 12;
const SEDAN_DMG = 10;

function sedanSize(lane) {
  const w = SEDAN_W * (lane === "far" ? FAR_SCALE : 1);
  return { w, h: w * SEDAN_ASPECT };
}
function tickSedan(hz, fighters, out) {
  hz.t++;
  if (hz.t === SEDAN_CYCLE - SEDAN_WARN) {
    // the next pass: a random lane, and the way the last one didn't go
    hz.nextLane = Math.random() < 0.5 ? "near" : "far";
    hz.nextDir = -hz.dir;
    hz.warn = hz.nextLane === "near";
  }
  if (hz.t >= SEDAN_CYCLE) {
    hz.t = 0;
    hz.lane = hz.nextLane;
    hz.dir = hz.nextDir;
    hz.warn = false;
    hz.drive = true;
    hz.hit = [];
    const { w } = sedanSize(hz.lane);
    hz.x = hz.dir < 0 ? hz.g.artR + 4 : -w - 4; // starts just off the art edge it comes from
  }
  if (!hz.drive) {
    return;
  }
  hz.x += hz.dir * SEDAN_SPEED;
  const { w } = sedanSize(hz.lane);
  if (hz.lane === "near") {
    hitFighters(hz, { x: hz.x + 8, y: hz.g.floor - 60, w: w - 16, h: 60 }, fighters, out, { dmg: SEDAN_DMG, kb: 9, angle: hz.dir < 0 ? Math.PI + 0.4 : -0.4, down: true, weight: "heavy" });
  }
  if (hz.dir < 0 ? hz.x + w < -6 : hz.x > hz.g.artR + 6) {
    hz.drive = false;
  }
}
function drawSedan(ctx, hz) {
  if (hz.warn) {
    warnMark(ctx, hz.nextDir < 0 ? hz.g.artR - 40 : 40, hz.g.floor - 150, hz.t);
  }
  if (!hz.drive || !ready(SEDAN_SPR)) {
    return;
  }
  const { w, h } = sedanSize(hz.lane);
  const bottom = hz.lane === "far" ? hz.g.farY : hz.g.floor;
  ctx.save();
  ctx.translate(hz.x + w / 2, bottom - h / 2);
  if (hz.dir > 0) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(SEDAN_SPR.img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

// the two geometries: Lefty's street (the outdoor stage) and the alley. Each hazard carries its own, so the same functions serve both.
const OUTDOOR = { floor: LEFTYS_FLOOR, ventX: VENT_X, wireX: WIRE_X, door: DOOR, doorCx: DOOR_CX, earlY: LEFTYS_FLOOR, farY: LEFTYS_FLOOR, artR: STAGE_W };
// the alley, in painting px: the road is the floor; the storefront door is on the sidewalk (row 440); the vent grate is at x 491; the
// live wire starts at x 170 on the road; the far lane is row 540
const ALLEY = {
  floor: ALLEY_FLOOR_Y,
  ventX: alleyAt(491, 0).x,
  wireX: alleyAt(170, 0).x,
  door: { x0: alleyAt(1078, 0).x, x1: alleyAt(1172, 0).x, y0: alleyAt(0, 200).y, y1: alleyAt(0, 440).y },
  doorCx: (alleyAt(1078, 0).x + alleyAt(1172, 0).x) / 2,
  earlY: alleyAt(0, 440).y,
  farY: alleyAt(0, 540).y,
  artR: ALLEY_ART_R,
};

export function makeLeftysHazards() {
  return [
    { kind: "sign", phase: "hang", t: 0, wait: pace(420), y: LEFTYS_FLOOR - SIGN_LIFT, vy: 0, hit: [] },
    { kind: "vent", g: OUTDOOR, phase: "idle", t: 0, wait: pace(200), hit: [] },
    { kind: "wire", g: OUTDOOR, phase: "off", t: 0, wait: pace(300), hit: [] },
    { kind: "girder", phase: "off", t: 0, wait: pace(360), hit: [] },
    { kind: "earl", g: OUTDOOR, phase: "closed", t: 0, wait: pace(300), x: DOOR_CX, dir: 1, hit: [], patron: null, lastPick: -1 },
  ];
}

// the alley's hazards: the vent over the grate, the live wire on the road, Earl at the storefront door and the sedan. No hanging sign
// and no fire escape (the alley has neither).
export function makeAlleyHazards() {
  return [
    { kind: "vent", g: ALLEY, phase: "idle", t: 0, wait: pace(200), hit: [] },
    { kind: "wire", g: ALLEY, phase: "off", t: 0, wait: pace(300), hit: [] },
    { kind: "earl", g: ALLEY, phase: "closed", t: 0, wait: pace(300), x: ALLEY.doorCx, dir: 1, hit: [], patron: null, lastPick: -1 },
    { kind: "sedan", g: ALLEY, t: 300, dir: -1, lane: "far", nextLane: "far", nextDir: 1, drive: false, warn: false, x: 0, hit: [] },
  ];
}

export function tickLeftysHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    if (hz.kind === "sign") {
      tickSign(hz, fighters, out);
    } else if (hz.kind === "vent") {
      tickVent(hz, fighters, out);
    } else if (hz.kind === "wire") {
      tickWire(hz, fighters, out);
    } else if (hz.kind === "girder") {
      tickGirder(hz, fighters, out);
    } else if (hz.kind === "sedan") {
      tickSedan(hz, fighters, out);
    } else if (hz.kind === "earl") {
      tickEarl(hz, fighters, out);
      tickPatron(hz.patron, fighters, out);
      if (hz.patron?.phase === "gone") {
        hz.patron = null;
      }
    }
  }
  return out;
}

export function drawLeftysHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "sign") {
      drawSign(ctx, hz);
    } else if (hz.kind === "vent") {
      drawVent(ctx, hz);
    } else if (hz.kind === "wire") {
      drawWire(ctx, hz);
    } else if (hz.kind === "girder") {
      drawGirder(ctx, hz);
    } else if (hz.kind === "sedan") {
      drawSedan(ctx, hz);
    } else if (hz.kind === "earl") {
      drawEarl(ctx, hz);
      drawPatron(ctx, hz.patron);
    }
  }
}
