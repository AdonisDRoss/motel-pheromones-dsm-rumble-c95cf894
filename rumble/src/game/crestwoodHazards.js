// Crestwood's hazards, from the hand-keyed sheet (cymbal, mic stand, live cable, traffic barricade, loose brick):
//  studio:  - a crash cymbal comes down from the rig over the room, lands on the floor and lies there a moment
//           - the mic stand by the drum kit tips over and sweeps across the floor toward the couch
//           - a live cable on the floor by the amps sparks, then stays live
//  lot:     - a traffic barricade is shoved across the lot from the right edge, knocking whoever is in its way
//           - a loose brick drops off the church ledge onto the lot
//           - a trash can rolls across the lot from the right edge, turning over as it goes
// Sizes are set in world px: props are a third to six tenths of a fighter (a standing fighter is about 122 px).
import { applyHit, rectsOverlap } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { pace } from "./hazardPace";
import { STAGE_H, STAGE_W } from "./types";
import cymbalArt from "../assets/stages/crestwood-haz-cymbal.webp";
import micArt from "../assets/stages/crestwood-haz-micstand.webp";
import cableArt from "../assets/stages/crestwood-haz-cable.webp";
import barricadeArt from "../assets/stages/crestwood-haz-barricade.webp";
import brickArt from "../assets/stages/crestwood-haz-brick.webp";
import trash0Art from "../assets/stages/crest-trash-0.webp";
import trash1Art from "../assets/stages/crest-trash-1.webp";
import trash2Art from "../assets/stages/crest-trash-2.webp";
import trash3Art from "../assets/stages/crest-trash-3.webp";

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
  barricade: load(barricadeArt),
  brick: load(brickArt),
  trash: [load(trash0Art), load(trash1Art), load(trash2Art), load(trash3Art)],
};
const ready = (im) => im && im.complete && im.naturalWidth;

// world heights/widths of each prop (the sheet is cut at the sheet's own pixel size)
const CYMBAL_W = 42; // a cymbal laid flat: about a third of a fighter across
const CYMBAL_W_HIT = CYMBAL_W * 0.85; // its hitbox is a little tighter than the picture
const MIC_H = 76; // mic stand, base to top: about six tenths of a fighter
// the art is a mic stand lying on its side at about 49 degrees (the base plate at the lower left, the mic at the top right).
// It is turned upright about its base plate, so the stand stands before it tips over; the fall still goes to the right.
const MIC_ART_LEAN = 0.85; // radians the art leans clockwise
const MIC_PLATE = { x: 33, y: 201, r: 39 }; // the base plate's centre and half-height, in sheet px
const MIC_BOOM = 289; // sheet px from the base plate's centre to the mic's top
const CABLE_W = 80; // live cable coil: lies along the floor
const BARRICADE_H = 66; // traffic barricade: about half a fighter
const BRICK_W = 46; // loose brick pile: about a third of a fighter across

const CYMBAL_CYCLE = pace(600);
const CYMBAL_WARN = 40;
const CYMBAL_FALL = 10;
const CYMBAL_SETTLE = 40;
const CYMBAL_DMG = 8;
// the studio's anchors (cymbal, mic stand, cable) follow the studio painting, which is at 0.55 scale now (they were 560, 470 and 130 at 0.7)
const CYMBAL_X = 440;

const MIC_CYCLE = pace(480);
const MIC_WARN = 50;
const MIC_FALL = 18;
const MIC_DOWN = 40;
const MIC_DMG = 6;
const MIC_BASE_X = 369;

const CABLE_OFF = pace(360);
const CABLE_WARN = 40;
const CABLE_ON = 75;
const CABLE_DMG = 6;
const CABLE_X1 = 102;

const BARRICADE_CYCLE = pace(420);
const BARRICADE_WARN = 40;
const BARRICADE_SPEED = 6;
const BARRICADE_DMG = 8;

const BRICK_CYCLE = pace(520);
const BRICK_WARN = 35;
const BRICK_FALL = 10;
const BRICK_SETTLE = 30;
const BRICK_DMG = 6;
const BRICK_X = 520;
const BRICK_LEDGE_Y = 120;

const TRASH_H = 40; // a trash can rolling on its side: about a third of a fighter tall
const TRASH_W = TRASH_H * (223 / 176); // its sprite is 223 x 176
const TRASH_CYCLE = pace(380);
const TRASH_WARN = 40;
const TRASH_SPEED = 4.5;
const TRASH_TURN = 12; // px rolled for each of the four turning frames
const TRASH_DMG = 6;

// one hit per swing, the way the other stages' hazards hit
function hitOnce(hz, box, fighters, out, spec) {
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
    return [
      { kind: "crest-barricade", state: "off", timer: Math.round(BARRICADE_CYCLE / 2), x: STAGE_W + 40, hit: [] },
      { kind: "crest-brick", state: "idle", timer: Math.round(BRICK_CYCLE / 2), x: BRICK_X, y: BRICK_LEDGE_Y, homeY: BRICK_LEDGE_Y, hit: [] },
      { kind: "crest-trash", state: "off", timer: Math.round(TRASH_CYCLE / 2), x: STAGE_W + 40, dist: 0, hit: [] },
    ];
  }
  return [];
}

// the cymbal and the brick both drop from above and land on the floor. Updates hz in place.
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

function tickBarricade(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "off") {
    hz.x = STAGE_W + 40;
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = BARRICADE_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "run";
      hz.hit = [];
    }
  } else if (hz.state === "run") {
    hz.x -= BARRICADE_SPEED;
    const w = BARRICADE_H * (240 / 209);
    hitOnce(hz, { x: hz.x, y: FLOOR_TOP - BARRICADE_H, w, h: BARRICADE_H }, fighters, out, {
      dmg: BARRICADE_DMG,
      kb: 2.8,
      angle: Math.PI + 0.35,
      fromX: hz.x + w / 2,
      facing: -1,
    });
    if (hz.x < -BARRICADE_H) {
      hz.state = "off";
      hz.timer = BARRICADE_CYCLE;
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
      case "crest-brick":
        tickDrop(hz, fighters, out, {
          warn: BRICK_WARN,
          fallSpeed: BRICK_FALL,
          settle: BRICK_SETTLE,
          cycle: BRICK_CYCLE,
          w: BRICK_W * 0.8,
          h: BRICK_W * 0.8 * (111 / 157),
          dmg: BRICK_DMG,
        });
        break;
      case "crest-mic":
        tickMic(hz, fighters, out);
        break;
      case "crest-cable":
        tickCable(hz, fighters, out);
        break;
      case "crest-barricade":
        tickBarricade(hz, fighters, out);
        break;
      case "crest-trash":
        tickTrash(hz, fighters, out);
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
      case "crest-brick":
        drawBrick(ctx, hz);
        break;
      case "crest-mic":
        drawMic(ctx, hz);
        break;
      case "crest-cable":
        drawCable(ctx, hz);
        break;
      case "crest-barricade":
        drawBarricade(ctx, hz);
        break;
      case "crest-trash":
        drawTrash(ctx, hz);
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

function drawBrick(ctx, hz) {
  const im = ART.brick;
  if (!ready(im)) {
    return;
  }
  const w = BRICK_W * 0.8;
  const h = (w * im.naturalHeight) / im.naturalWidth;
  if (hz.state === "warn") {
    warnMark(ctx, hz.x, BRICK_LEDGE_Y - 14, hz.timer);
    return;
  }
  if (hz.state === "idle") {
    return;
  }
  ctx.drawImage(im, hz.x - w / 2, hz.y, w, h);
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

function drawBarricade(ctx, hz) {
  const im = ART.barricade;
  if (!ready(im) || hz.state === "off") {
    return;
  }
  const w = (BARRICADE_H * im.naturalWidth) / im.naturalHeight;
  ctx.drawImage(im, hz.x, FLOOR_TOP - BARRICADE_H, w, BARRICADE_H);
  if (hz.state === "warn") {
    warnMark(ctx, STAGE_W - 24, FLOOR_TOP - BARRICADE_H - 8, hz.timer);
  }
}

// the trash can comes in from the right edge on its side, rolling left and turning over every TRASH_TURN px
function tickTrash(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "off") {
    hz.x = STAGE_W + 40;
    hz.dist = 0;
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = TRASH_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "roll";
      hz.hit = [];
    }
  } else if (hz.state === "roll") {
    hz.x -= TRASH_SPEED;
    hz.dist += TRASH_SPEED;
    hitOnce(hz, { x: hz.x, y: FLOOR_TOP - TRASH_H, w: TRASH_W, h: TRASH_H }, fighters, out, {
      dmg: TRASH_DMG,
      kb: 2.4,
      angle: Math.PI + 0.35,
      fromX: hz.x + TRASH_W / 2,
      facing: -1,
    });
    if (hz.x < -TRASH_W) {
      hz.state = "off";
      hz.timer = TRASH_CYCLE;
    }
  }
}

function drawTrash(ctx, hz) {
  if (hz.state === "off") {
    return;
  }
  if (hz.state === "warn") {
    warnMark(ctx, STAGE_W - 24, FLOOR_TOP - TRASH_H - 8, hz.timer);
    return;
  }
  const im = ART.trash[Math.floor(hz.dist / TRASH_TURN) % ART.trash.length];
  if (!ready(im)) {
    return;
  }
  ctx.drawImage(im, hz.x, FLOOR_TOP - TRASH_H + 3, TRASH_W, TRASH_H);
}
