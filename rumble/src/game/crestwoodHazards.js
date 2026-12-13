// Crestwood's hazards. The studio's props stay in the studio; they do not follow a fighter out the door.
//  studio:  - a crash cymbal comes down from the rig over the room, lands on the floor and lies there a moment
//           - the mic stand by the drum kit tips over and sweeps across the floor toward the couch
//           - a live cable on the floor by the amps sparks, then stays live
//  lot:     - a car crosses the lot at road level, one pass every 15 seconds, knocking whoever is in its way. The passes alternate:
//             right to left, then left to right, and so on
//             (the car is the alley sedan sprite: see drawCar)
// Sizes are set in world px: props are a third to six tenths of a fighter (a standing fighter is about 122 px).
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { pace } from "./hazardPace";
import { markGround } from "./hazardZones";
import { STAGE_H, STAGE_W } from "./types";
import { STUDIO_ROOM_W } from "./stages/Stage_09_Crestwood";
import cymbalArt from "../assets/stages/crestwood-haz-cymbal.webp";
import micArt from "../assets/stages/crestwood-haz-micstand.webp";
import cableArt from "../assets/stages/crestwood-haz-cable.webp";
import carArt from "../assets/stages/alley-sedan.webp";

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
  cymbal: load(cymbalArt),
  mic: load(micArt),
  cable: load(cableArt),
  car: load(carArt),
};
const ready = (im) => im && im.complete && im.naturalWidth;

// world heights/widths of each prop (the sheet is cut at the sheet's own pixel size).
// PLAYER_H is a standing fighter on screen, feet to top of head: Zach's idle figure (about 108 of its 128 sheet px,
// drawn at 122 px) is about 104 px. The studio's props are sized against it.
const PLAYER_H = 104;
const CYMBAL_W = Math.round(PLAYER_H * 0.3); // a cymbal laid flat: about three tenths of a fighter across
const CYMBAL_W_HIT = CYMBAL_W * 0.85; // its hitbox is a little tighter than the picture
const MIC_H = Math.round(PLAYER_H * 0.6); // mic stand, base to top: a little under two thirds of a fighter
// the art is a mic stand lying on its side at about 49 degrees (the base plate at the lower left, the mic at the top right).
// It is turned upright about its base plate, so the stand stands before it tips over; the fall still goes to the right.
const MIC_ART_LEAN = 0.85; // radians the art leans clockwise
const MIC_PLATE = { x: 33, y: 201, r: 39 }; // the base plate's centre and half-height, in sheet px
const MIC_BOOM = 289; // sheet px from the base plate's centre to the mic's top
const CABLE_W = Math.round(PLAYER_H * 0.35); // live cable coil: lies along the floor, about a third of a fighter long
const CAR_W = 170; // a car in side view: about one and a half fighters long
const CAR_H = Math.round(CAR_W * (119 / 420)); // the sedan sprite's own shape (alley-sedan.webp is 420 x 119): wheels on the road

const CYMBAL_CYCLE = pace(600);
const CYMBAL_WARN = 40;
const CYMBAL_FALL = 10;
const CYMBAL_SETTLE = 40;
const CYMBAL_DMG = 8;
// the studio's anchors (cymbal, mic stand, cable) are fractions of the room's width, so they stay on the painted kit, mic and
// cable spots when the studio painting is scaled (they were 440, 369 and 102 px at the 0.55 scale)
const CYMBAL_X = Math.round(STUDIO_ROOM_W * 0.781);

const MIC_CYCLE = pace(480);
const MIC_WARN = 50;
const MIC_FALL = 18;
const MIC_DOWN = 40;
const MIC_DMG = 6;
const MIC_BASE_X = Math.round(STUDIO_ROOM_W * 0.655);

const CABLE_OFF = pace(360);
const CABLE_WARN = 40;
const CABLE_ON = 75;
const CABLE_DMG = 6;
const CABLE_X1 = Math.round(STUDIO_ROOM_W * 0.181);
// where the studio's props stand (world x), for the checks in the scratchpad test
export const STUDIO_PROP_X = { cymbal: CYMBAL_X, mic: MIC_BASE_X, cable: CABLE_X1 };

// the car: one pass every 15 seconds (900 frames at 60 a second), and the passes alternate direction. A pass is a warning
// (CAR_WARN), then the drive (CAR_DRIVE frames across the lot), then the rest; the rest is what is left of the 15 seconds.
const CAR_EVERY = 900;
const CAR_WARN = 50;
const CAR_SPEED = 9;
const CAR_DMG = 10;
const CAR_TRAVEL = STAGE_W + 40 + CAR_W; // from just off one edge of the lot to just off the other
const CAR_DRIVE = Math.ceil(CAR_TRAVEL / CAR_SPEED);
const CAR_REST = CAR_EVERY - CAR_WARN - CAR_DRIVE;

// one hit per swing, the way the other stages' hazards hit
function hitOnce(hz, box, fighters, out, spec) {
  markGround(box.x, box.y, box.w, box.h); // the CPU's danger zone while it is live (hazardZones.js)
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || hz.hit.includes(f)) {
      continue;
    }
    if (!rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 4, f.w - 8, f.h - 6)) {
      continue;
    }
    hz.hit.push(f);
    const owner = { x: spec.fromX - 15, y: f.y, w: 30, h: 40, facing: spec.facing, attackKind: "heavy", move: null };
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: spec.dmg, knockback: spec.kb, angle: spec.angle, owner });
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: hz.kind, weight: "heavy" });
  }
}

// the live cable hits whoever is over it each frame they are not already in hitstun, like the wire on the other stages
function hitRepeat(box, fighters, out, kind, dmg) {
  markGround(box.x, box.y, box.w, box.h); // the live cable and the passing car (hazardZones.js)
  for (const f of fighters) {
    if (f.ko || f.invuln > 0 || f.hitstun > 0) {
      continue;
    }
    if (rectsOverlap(box.x, box.y, box.w, box.h, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
      const owner = { x: box.x, y: f.y, w: 30, h: 40, facing: 1, attackKind: "heavy", move: null };
      applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: dmg, knockback: 1.6, angle: -Math.PI / 2 + 0.2, owner });
      out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind });
    }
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

export function makeCrestwoodHazards(id) {
  if (id === "crestwood") {
    return [
      { kind: "crest-cymbal", state: "idle", timer: Math.round(CYMBAL_CYCLE / 2), x: CYMBAL_X, y: 40, homeY: 40, hit: [] },
      { kind: "crest-mic", state: "idle", timer: Math.round(MIC_CYCLE / 2), x: MIC_BASE_X, angle: 0, t: 0, hit: [] },
      { kind: "crest-cable", state: "off", timer: Math.round(CABLE_OFF / 2), x: CABLE_X1, hit: [] },
    ];
  }
  if (id === "crestwood-outside") {
    return [{ kind: "crest-car", state: "off", dir: -1, timer: CAR_REST, x: STAGE_W + 40, hit: [] }];
  }
  return [];
}

// the cymbal drops from the rig and lands on the floor. Updates hz in place.
function tickDrop(hz, fighters, out, spec) {
  hz.timer--;
  if (hz.state === "idle") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = spec.warn;
      hz.y = hz.homeY;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "fall";
      hz.hit = [];
    }
  } else if (hz.state === "fall") {
    hz.y += spec.fallSpeed;
    const landY = FLOOR_TOP - spec.h;
    hitOnce(hz, { x: hz.x - spec.w / 2, y: hz.y, w: spec.w, h: spec.h }, fighters, out, {
      dmg: spec.dmg,
      kb: 2.2,
      angle: -Math.PI / 2,
      fromX: hz.x,
      facing: 1,
    });
    if (hz.y >= landY) {
      hz.y = landY;
      hz.state = "settle";
      hz.timer = spec.settle;
      burstAt(hz.x, hz.y + spec.h, 3);
      addTrauma(0.3);
    }
  } else if (hz.state === "settle" && hz.timer <= 0) {
    hz.state = "idle";
    hz.timer = spec.cycle;
  }
}

function tickMic(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "idle") {
    hz.angle = 0;
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = MIC_WARN;
    }
  } else if (hz.state === "warn") {
    // a wobble before it goes
    hz.angle = Math.sin(hz.timer * 0.9) * 0.06;
    if (hz.timer <= 0) {
      hz.state = "fall";
      hz.timer = MIC_FALL;
      hz.hit = [];
    }
  } else if (hz.state === "fall") {
    const t = 1 - hz.timer / MIC_FALL;
    hz.angle = t * (Math.PI / 2);
    // the swept area: from the base out to the mic's tip, from the tip down to the floor
    const reach = MIC_H * 0.9;
    const tipX = hz.x + Math.sin(hz.angle) * reach;
    const tipY = FLOOR_TOP - Math.cos(hz.angle) * reach;
    const left = Math.min(hz.x, tipX);
    const width = Math.max(14, Math.abs(tipX - hz.x));
    hitOnce(hz, { x: left, y: tipY, w: width, h: FLOOR_TOP - tipY }, fighters, out, {
      dmg: MIC_DMG,
      kb: 2.4,
      angle: -0.5,
      fromX: hz.x,
      facing: 1,
    });
    if (hz.timer <= 0) {
      hz.state = "down";
      hz.timer = MIC_DOWN;
      hz.angle = Math.PI / 2;
      burstAt(hz.x + reach, FLOOR_TOP, 2);
    }
  } else if (hz.state === "down") {
    hz.angle = Math.PI / 2;
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = MIC_CYCLE;
    }
  }
}

function tickCable(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "off") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = CABLE_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer % 6 === 0) {
      burstAt(hz.x + CABLE_W - 8, FLOOR_TOP - 8, 1);
    }
    if (hz.timer <= 0) {
      hz.state = "on";
      hz.timer = CABLE_ON;
    }
  } else if (hz.state === "on") {
    hitRepeat({ x: hz.x, y: FLOOR_TOP - 14, w: CABLE_W, h: 18 }, fighters, out, "crest-cable", CABLE_DMG);
    if (hz.timer % 4 === 0) {
      burstAt(hz.x + Math.random() * CABLE_W, FLOOR_TOP - 6, 1);
    }
    if (hz.timer <= 0) {
      hz.state = "off";
      hz.timer = CABLE_OFF;
    }
  }
}

// the car drives across the lot at road level, hitting whoever is in its way. It comes from the right edge when dir is -1 (leftward)
// and from the left edge when dir is 1 (rightward); each pass flips dir, so the passes alternate.
function tickCar(hz, fighters, out) {
  hz.timer--;
  const leftward = hz.dir < 0;
  if (hz.state === "off") {
    hz.x = leftward ? STAGE_W + 40 : -CAR_W - 40;
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = CAR_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "drive";
      hz.hit = [];
    }
  } else if (hz.state === "drive") {
    hz.x += hz.dir * CAR_SPEED;
    hitOnce(hz, { x: hz.x, y: FLOOR_TOP - CAR_H, w: CAR_W, h: CAR_H }, fighters, out, {
      dmg: CAR_DMG,
      kb: 3,
      // knocked away from the way it drives: a leftward car sends them left (up), a rightward car sends them right
      angle: leftward ? Math.PI + 0.35 : -0.35,
      fromX: hz.x + CAR_W / 2,
      facing: hz.dir,
    });
    const gone = leftward ? hz.x < -CAR_W : hz.x > STAGE_W;
    if (gone) {
      hz.dir = -hz.dir;
      hz.state = "off";
      hz.timer = CAR_REST;
    }
  }
}

export function tickCrestwoodHazards(list, fighters) {
  const out = [];
  for (const hz of list) {
    switch (hz.kind) {
      case "crest-cymbal":
        tickDrop(hz, fighters, out, {
          warn: CYMBAL_WARN,
          fallSpeed: CYMBAL_FALL,
          settle: CYMBAL_SETTLE,
          cycle: CYMBAL_CYCLE,
          w: CYMBAL_W_HIT,
          h: CYMBAL_W_HIT * (159 / 161),
          dmg: CYMBAL_DMG,
        });
        break;
      case "crest-mic":
        tickMic(hz, fighters, out);
        break;
      case "crest-cable":
        tickCable(hz, fighters, out);
        break;
      case "crest-car":
        tickCar(hz, fighters, out);
        break;
    }
  }
  return out;
}

export function drawCrestwoodHazards(ctx, list) {
  for (const hz of list) {
    switch (hz.kind) {
      case "crest-cymbal":
        drawCymbal(ctx, hz);
        break;
      case "crest-mic":
        drawMic(ctx, hz);
        break;
      case "crest-cable":
        drawCable(ctx, hz);
        break;
      case "crest-car":
        drawCar(ctx, hz);
        break;
    }
  }
}

function drawCymbal(ctx, hz) {
  const im = ART.cymbal;
  if (!ready(im) || hz.state === "idle") {
    return;
  }
  // it shakes while it is about to go, and lies flat on the floor after it lands
  const shake = hz.state === "warn" ? Math.sin(hz.timer * 1.3) * 4 : 0;
  const h = (CYMBAL_W * im.naturalHeight) / im.naturalWidth;
  if (hz.state === "warn") {
    warnMark(ctx, hz.x, 26, hz.timer);
  }
  ctx.drawImage(im, hz.x - CYMBAL_W / 2 + shake, hz.y, CYMBAL_W, h);
}

function drawMic(ctx, hz) {
  const im = ART.mic;
  if (!ready(im)) {
    return;
  }
  // the sheet is drawn at the scale that makes the stand's length (plate to top) MIC_H
  const k = MIC_H / MIC_BOOM;
  const w = im.naturalWidth * k;
  const h = im.naturalHeight * k;
  const px = MIC_PLATE.x * k;
  const py = MIC_PLATE.y * k;
  ctx.save();
  // the base plate's centre sits one plate-radius above the floor, so the plate lies on the floor as the stand tips
  ctx.translate(hz.x, FLOOR_TOP - MIC_PLATE.r * k);
  ctx.rotate(hz.angle - MIC_ART_LEAN);
  ctx.drawImage(im, -px, -py, w, h);
  ctx.restore();
  if (hz.state === "warn") {
    warnMark(ctx, hz.x, FLOOR_TOP - MIC_H - 6, hz.timer);
  }
}

function drawCable(ctx, hz) {
  const im = ART.cable;
  if (!ready(im)) {
    return;
  }
  const h = (CABLE_W * im.naturalHeight) / im.naturalWidth;
  const live = hz.state === "on";
  ctx.save();
  if (live && hz.timer % 6 < 3) {
    ctx.shadowColor = "#ff3db4";
    ctx.shadowBlur = 14;
  }
  ctx.drawImage(im, hz.x, FLOOR_TOP + 4 - h, CABLE_W, h);
  ctx.restore();
  if (hz.state === "warn") {
    warnMark(ctx, hz.x + CABLE_W / 2, FLOOR_TOP - h - 8, hz.timer);
  }
}

// the car is the alley sedan sprite (side view, its headlights on the left, so it drives left as drawn). Until that image has
// loaded, the code-drawn car below stands in: a dark side-view car, wheels on the road, headlights to the left.
function drawCar(ctx, hz) {
  if (hz.state === "off") {
    return;
  }
  if (hz.state === "warn") {
    warnMark(ctx, hz.dir < 0 ? STAGE_W - 24 : 24, FLOOR_TOP - CAR_H - 8, hz.timer);
    return;
  }
  const x = hz.x;
  const y = FLOOR_TOP - CAR_H;
  const w = CAR_W;
  const h = CAR_H;
  if (ready(ART.car)) {
    ctx.save();
    if (hz.dir > 0) {
      // driving the other way: turned round, so the headlights still lead
      ctx.translate(x + w / 2, 0);
      ctx.scale(-1, 1);
      ctx.translate(-(x + w / 2), 0);
    }
    ctx.drawImage(ART.car, x, y, w, h);
    ctx.restore();
    return;
  }
  ctx.save();
  if (hz.dir > 0) {
    // driving the other way: the same side view turned round, so the headlight still leads
    ctx.translate(x + w / 2, 0);
    ctx.scale(-1, 1);
    ctx.translate(-(x + w / 2), 0);
  }
  // body
  ctx.fillStyle = "#5b1d27";
  ctx.fillRect(x, y + h * 0.38, w, h * 0.4);
  // cabin, with two dark windows
  ctx.beginPath();
  ctx.moveTo(x + w * 0.22, y + h * 0.4);
  ctx.lineTo(x + w * 0.32, y + h * 0.06);
  ctx.lineTo(x + w * 0.72, y + h * 0.06);
  ctx.lineTo(x + w * 0.82, y + h * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0d1620";
  ctx.beginPath();
  ctx.moveTo(x + w * 0.28, y + h * 0.38);
  ctx.lineTo(x + w * 0.35, y + h * 0.14);
  ctx.lineTo(x + w * 0.47, y + h * 0.14);
  ctx.lineTo(x + w * 0.47, y + h * 0.38);
  ctx.moveTo(x + w * 0.51, y + h * 0.38);
  ctx.lineTo(x + w * 0.51, y + h * 0.14);
  ctx.lineTo(x + w * 0.68, y + h * 0.14);
  ctx.lineTo(x + w * 0.76, y + h * 0.38);
  ctx.closePath();
  ctx.fill();
  // headlight at the front (the left, the way it drives)
  ctx.fillStyle = "#ffe9a6";
  ctx.fillRect(x, y + h * 0.5, w * 0.035, h * 0.1);
  // wheels on the road
  for (const cx of [x + w * 0.22, x + w * 0.78]) {
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.8, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a8f99";
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.8, h * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
