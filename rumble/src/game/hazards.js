import { isDebug } from "./debug";
import { applyHit } from "./fighter";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { PLATFORMS, PLATFORM_INDEX, WORLD } from "./stages/current";
import { drawLmnopHazards, makeLmnopHazards, tickLmnopHazards } from "./lmnopHazards";
import { drawCumAndStayHazards, makeCumAndStayHazards, tickCumAndStayHazards } from "./cumAndStayHazards";
import { drawCoopHazards, makeCoopHazards, tickCoopHazards } from "./coopHazards";
import { drawBridgeHazards, makeBridgeHazards, tickBridgeHazards } from "./bridgeHazards";
import { drawLeftysHazards, makeAlleyHazards, makeLeftysHazards, tickLeftysHazards } from "./leftysHazards";
import { drawStadiumHazards, makeStadiumHazards, tickStadiumHazards } from "./stadiumHazards";
import { drawRooftopHazards, makeRooftopHazards, tickRooftopHazards } from "./rooftopHazards";
import { drawBasementHazards, makeBasementHazards, tickBasementHazards } from "./basementHazards";
import { drawCrestwoodHazards, makeCrestwoodHazards, tickCrestwoodHazards } from "./crestwoodHazards";
import { drawBarHazards, drawBarHazardsFront, makeBarHazards, tickBarHazards } from "./barHazards";
import { drawSkywalkHazards, makeSkywalkHazards, tickSkywalkHazards } from "./skywalkHazards";
import { drawTrainHazards, makeTrainHazards, tickTrainHazards } from "./trainHazards";
import { drawRiverboatHazards, makeRiverboatHazards, tickRiverboatHazards } from "./riverboatHazards";
import { makeBoggsHazards, setBoggsDepth, tickBoggsHazards } from "./boggsHazards";
import { drawPawnCounterFront } from "./stages/Stage_12_PawnShop";
import { pace } from "./hazardPace";
import { beginZones, markFootprint, markGround, markOverhead } from "./hazardZones";
import { STAGE_H, STAGE_W } from "./types";

// stages with no hazards at all (the arena ring and the dojo); every other stage has its own set.
const NO_HAZARD_STAGES = ["arena", "dojo"];
const TRAIN_IDS = ["train"]; // the downtown train (Stage_16): the WESTCATE signs that rise from behind the roof
const CRESTWOOD_IDS = ["crestwood", "crestwood-outside"];
const ROOM_IDS = ["indoor-bar", "pawn-shop", "apartment"]; // "apartment" is the room above the pawn shop (Stage_13_Apartment)
export const stageHasHazards = (id) => !NO_HAZARD_STAGES.includes(id);

const FLOOR_TOP = STAGE_H - 80;

const DMG = 4;

const KB = 2.6;

const SIGN_CYCLE = pace(600);

const SIGN_WARN = 45;

const SIGN_FALL_SPEED = 9;

const SIGN_DMG = 10;

const VENT_CYCLE = pace(300);

const VENT_WARN = 35;

const VENT_ACTIVE = 30;

const VENT_MAX_H = 110;

const WIRE_OFF = pace(360);

const WIRE_WARN = 40;

const WIRE_ON = 75;

const WIRE_DMG = 6;

const GIRDER_OFF = pace(300);

const GIRDER_WARN = 40;

const GIRDER_ON = 90;

export function makeHazards() {
  if (WORLD.id === "basement") {
    return makeBasementHazards();
  }
  // the gym ring has no hazards: falling off the ropes is the only way to drop. The dojo has none either.
  if (!stageHasHazards(WORLD.id)) {
    return [];
  }
  if (TRAIN_IDS.includes(WORLD.id)) {
    return makeTrainHazards();
  }
  if (WORLD.id === "skywalk") {
    return makeSkywalkHazards();
  }
  if (WORLD.id === "lmnop") {
    return makeLmnopHazards();
  }
  if (WORLD.id === "cum-and-stay") {
    return makeCumAndStayHazards();
  }
  if (WORLD.id === "riverboat") {
    return makeRiverboatHazards();
  }
  if (WORLD.id === "boggs-tavern") {
    return makeBoggsHazards();
  }
  if (WORLD.id === "coop") {
    return makeCoopHazards();
  }
  if (WORLD.id === "bridge") {
    return makeBridgeHazards();
  }
  if (WORLD.id === "leftys") {
    return makeLeftysHazards();
  }
  if (WORLD.id === "lefty-alley") {
    return makeAlleyHazards();
  }
  if (WORLD.id === "stadium") {
    return makeStadiumHazards();
  }
  if (WORLD.id === "rooftop") {
    return makeRooftopHazards();
  }
  if (CRESTWOOD_IDS.includes(WORLD.id)) {
    return makeCrestwoodHazards(WORLD.id);
  }
  if (ROOM_IDS.includes(WORLD.id)) {
    return makeBarHazards(WORLD.id);
  }
  const suv = PLATFORMS[PLATFORM_INDEX.suv];
  const signX = Math.round(STAGE_W * 0.48);
  const ventX = Math.round(STAGE_W * 0.28);
  const ventGroundY = FLOOR_TOP;
  const wireX1 = Math.round(STAGE_W * 0.62);
  const wireY1 = FLOOR_TOP - 4;
  const wireX2 = suv ? suv.x + suv.w + 40 : Math.round(STAGE_W * 0.95);
  const wireY2 = FLOOR_TOP - 6;
  const girderIndex = PLATFORM_INDEX.fan;
  return [{ kind: "sign", state: "idle", timer: SIGN_CYCLE - 60, x: signX, y: 70, w: 70, h: 70 }, { kind: "vent", state: "idle", timer: VENT_CYCLE / 2, x: ventX, groundY: ventGroundY, w: 56, h: 0 }, { kind: "wire", state: "off", timer: WIRE_OFF / 2, x1: wireX1, y1: wireY1, x2: wireX2, y2: wireY2, sag: 14 }, { kind: "girder", state: "off", timer: GIRDER_OFF, platformIndex: girderIndex }, { kind: "girder", state: "off", timer: GIRDER_OFF + 90, platformIndex: PLATFORM_INDEX.penthouse }, { kind: "sign", state: "idle", timer: SIGN_CYCLE - 200, x: Math.round(STAGE_W * 0.62), y: 60, w: 60, h: 60 }];
}

export function resetHazards(list) {
  const fresh = makeHazards();
  list.length = 0;
  for (const h of fresh) {
    list.push(h);
  }
}

function makeHitbox(x, y, w, h, ownerY) {
  const dummyOwner = { facing: 1, x, y, w, h, damage: 0 };
  return { x, y, w, h, damage: DMG, knockback: KB, angle: -Math.PI / 2 + (y > ownerY ? 0.2 : -0.2), owner: dummyOwner };
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// the list is built for the stage it is ticked on. A door break changes the stage mid-round (the studio to the lot,
// Lefty's bar to the alley), so the list is rebuilt for the new half; otherwise the old half's props would carry on.
function syncHazardsToStage(list) {
  if (list.stageId === undefined) {
    list.stageId = WORLD.id;
  } else if (list.stageId !== WORLD.id) {
    resetHazards(list);
    list.stageId = WORLD.id;
  }
}

// the floor span of each hazard that has one (a press reach, a dryer column, a vent, a sign), whether or not it is hitting now
function markFootprints(list) {
  for (const hz of list) {
    if (hz.x === undefined) {
      continue;
    }
    const half = hz.reach ?? (hz.w ? hz.w / 2 : 0);
    if (half > 0) {
      markFootprint(hz.x - half, hz.x + half);
    }
  }
}

export function tickHazards(list, fighters) {
  // the CPU's danger zones are rebuilt from scratch each frame (hazardZones.js)
  beginZones();
  syncHazardsToStage(list);
  markFootprints(list);
  if (WORLD.id === "basement") {
    return tickBasementHazards(list, fighters);
  }
  if (!stageHasHazards(WORLD.id)) {
    return [];
  }
  if (TRAIN_IDS.includes(WORLD.id)) {
    return tickTrainHazards(list, fighters);
  }
  if (WORLD.id === "skywalk") {
    return tickSkywalkHazards(list, fighters);
  }
  if (WORLD.id === "lmnop") {
    return tickLmnopHazards(list, fighters);
  }
  if (WORLD.id === "cum-and-stay") {
    return tickCumAndStayHazards(list, fighters);
  }
  if (WORLD.id === "riverboat") {
    return tickRiverboatHazards(list, fighters);
  }
  if (WORLD.id === "boggs-tavern") {
    return tickBoggsHazards(list, fighters);
  }
  if (WORLD.id === "coop") {
    return tickCoopHazards(list, fighters);
  }
  if (WORLD.id === "bridge") {
    return tickBridgeHazards(list, fighters);
  }
  if (WORLD.id === "leftys" || WORLD.id === "lefty-alley") {
    return tickLeftysHazards(list, fighters);
  }
  if (WORLD.id === "stadium") {
    return tickStadiumHazards(list, fighters);
  }
  if (WORLD.id === "rooftop") {
    return tickRooftopHazards(list, fighters);
  }
  if (CRESTWOOD_IDS.includes(WORLD.id)) {
    return tickCrestwoodHazards(list, fighters);
  }
  if (ROOM_IDS.includes(WORLD.id)) {
    return tickBarHazards(list, fighters);
  }
  const out = [];
  for (const hz of list) {
    switch (hz.kind) {
      case "sign":
        tickSign(hz, fighters, out);
        break;
      case "vent":
        tickVent(hz, fighters, out);
        break;
      case "wire":
        tickWire(hz, fighters, out);
        break;
      case "girder":
        tickGirder(hz, fighters, out);
        break;
    }
    markBaseZones(hz);
  }
  return out;
}

// the danger zones of the base stage's hazards, for the CPU: the same rectangles their hits use (see hazardZones.js). Sign, vent
// and girder hit anyone standing in them; the wire only hits a fighter in the air.
function markBaseZones(hz) {
  if (hz.kind === "sign") {
    if (hz.state === "warn" || hz.state === "fall") {
      markGround(hz.x - hz.w / 2, 0, hz.w, FLOOR_TOP);
    }
  } else if (hz.kind === "vent") {
    if (hz.state === "warn" || hz.state === "active") {
      markGround(hz.x - hz.w / 2, hz.groundY - hz.h, hz.w, hz.h);
    }
  } else if (hz.kind === "wire") {
    if (hz.state === "warn" || hz.state === "on") {
      markOverhead(Math.min(hz.x1, hz.x2), wireMidY(hz) - 8, Math.abs(hz.x2 - hz.x1), 16);
    }
  } else if (hz.kind === "girder") {
    const p = PLATFORMS[hz.platformIndex];
    if (p && (hz.state === "warn" || hz.state === "on")) {
      markGround(p.x, p.y - 10, p.w, 14);
    }
  }
}

function tryHit(hb, fighters, kind, out) {
  for (const f of fighters) {
    if (!(f.ko || f.invuln > 0 || f.hitstun > 0)) {
      if (rectsOverlap(hb.x, hb.y, hb.w, hb.h, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
        applyHit(f, hb);
        out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind });
      }
    }
  }
}

function tickSign(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "idle") {
    hz.y = 70;
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = SIGN_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "fall";
      hz.timer = 200;
    }
  } else if (hz.state === "fall") {
    hz.y += SIGN_FALL_SPEED;
    const colX = hz.x - hz.w / 2;
    const hb = makeHitbox(colX, hz.y, hz.w, hz.h, hz.y);
    hb.damage = SIGN_DMG;
    tryHit(hb, fighters, "sign", out);
    let landY = FLOOR_TOP - hz.h;
    for (const p of PLATFORMS) {
      if (hz.x >= p.x && hz.x <= p.x + p.w) {
        const candidate = p.y - hz.h;
        if (candidate < landY && candidate > hz.y - 200) {
          landY = candidate;
        }
      }
    }
    if (hz.y >= landY) {
      hz.y = landY;
      hz.state = "settle";
      hz.timer = 35;
      burstAt(hz.x, hz.y + hz.h, 3);
      burstAt(hz.x - 20, hz.y + hz.h, 2);
      burstAt(hz.x + 20, hz.y + hz.h, 2);
      addTrauma(0.35);
    }
  } else {
    if (hz.state === "settle" && hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = SIGN_CYCLE;
    }
  }
}

function tickVent(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "idle") {
    hz.h = 0;
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = VENT_WARN;
    }
  } else if (hz.state === "warn") {
    hz.h = 6;
    if (hz.timer <= 0) {
      hz.state = "active";
      hz.timer = VENT_ACTIVE;
    }
  } else if (hz.state === "active") {
    const t = 1 - hz.timer / VENT_ACTIVE;
    hz.h = Math.sin(Math.min(1, t * 1.4) * Math.PI) * VENT_MAX_H;
    const hb = makeHitbox(hz.x - hz.w / 2, hz.groundY - hz.h, hz.w, hz.h, hz.groundY);
    tryHit(hb, fighters, "vent", out);
    if (hz.timer % 4 === 0 && hz.h > 20) {
      burstAt(hz.x + (Math.random() - 0.5) * hz.w, hz.groundY - hz.h * 0.7, 1);
    }
    if (hz.timer <= 0) {
      hz.state = "idle";
      hz.timer = VENT_CYCLE;
      hz.h = 0;
    }
  }
}

function wireMidY(hz) {
  return (hz.y1 + hz.y2) / 2 + hz.sag;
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
    const minX = Math.min(hz.x1, hz.x2);
    const maxX = Math.max(hz.x1, hz.x2);
    const midY = wireMidY(hz);
    const hb = makeHitbox(minX, midY - 8, maxX - minX, 16, midY);
    hb.damage = WIRE_DMG;
    tryHit(hb, fighters, "wire", out);
    if (hz.timer % 3 === 0) {
      const t = Math.random();
      const sx = hz.x1 + (hz.x2 - hz.x1) * t;
      const sy = hz.y1 + (hz.y2 - hz.y1) * t + hz.sag * 4 * t * (1 - t);
      burstAt(sx, sy, 1);
    }
    if (hz.timer <= 0) {
      hz.state = "off";
      hz.timer = WIRE_OFF;
    }
  }
}

function tickGirder(hz, fighters, out) {
  hz.timer--;
  if (hz.state === "off") {
    if (hz.timer <= 0) {
      hz.state = "warn";
      hz.timer = GIRDER_WARN;
    }
  } else if (hz.state === "warn") {
    if (hz.timer <= 0) {
      hz.state = "on";
      hz.timer = GIRDER_ON;
    }
  } else if (hz.state === "on") {
    const p = PLATFORMS[hz.platformIndex];
    if (p) {
      const hb = makeHitbox(p.x, p.y - 10, p.w, 14, p.y);
      tryHit(hb, fighters, "girder", out);
      if (hz.timer % 4 === 0) {
        burstAt(p.x + Math.random() * p.w, p.y - 4, 1);
      }
    }
    if (hz.timer <= 0) {
      hz.state = "off";
      hz.timer = GIRDER_OFF;
    }
  }
}

export function drawHazards(ctx, list) {
  if (WORLD.id === "basement") {
    drawBasementHazards(ctx, list);
    return;
  }
  if (!stageHasHazards(WORLD.id)) {
    return;
  }
  if (TRAIN_IDS.includes(WORLD.id)) {
    drawTrainHazards(ctx, list);
    return;
  }
  if (WORLD.id === "skywalk") {
    drawSkywalkHazards(ctx, list);
    return;
  }
  if (WORLD.id === "lmnop") {
    drawLmnopHazards(ctx, list);
    return;
  }
  if (WORLD.id === "cum-and-stay") {
    drawCumAndStayHazards(ctx, list);
    return;
  }
  if (WORLD.id === "riverboat") {
    drawRiverboatHazards(ctx, list);
    return;
  }
  if (WORLD.id === "boggs-tavern") {
    // the mosher is drawn in the stage's front pass (Stage_20_Boggs.js); here only his depth is set for the fighters' draw order
    setBoggsDepth(list);
    return;
  }
  if (WORLD.id === "coop") {
    drawCoopHazards(ctx, list);
    return;
  }
  if (WORLD.id === "bridge") {
    drawBridgeHazards(ctx, list);
    return;
  }
  if (WORLD.id === "stadium") {
    drawStadiumHazards(ctx, list);
    return;
  }
  if (WORLD.id === "rooftop") {
    drawRooftopHazards(ctx, list);
    return;
  }
  if (WORLD.id === "leftys" || WORLD.id === "lefty-alley") {
    drawLeftysHazards(ctx, list);
    if (isDebug()) {
      drawHazardDebug(ctx, list);
    }
    return;
  }
  if (CRESTWOOD_IDS.includes(WORLD.id)) {
    drawCrestwoodHazards(ctx, list);
    return;
  }
  if (ROOM_IDS.includes(WORLD.id)) {
    drawBarHazards(ctx, list);
    // the pawn counter's front is drawn again over the cooler, so the fridge's lower half stays behind the glass
    if (WORLD.id === "pawn-shop") {
      drawPawnCounterFront(ctx);
    }
    // the spilled drinks and food, and the junk falling off the bar's shelf, fly and land over the counter
    drawBarHazardsFront(ctx, list);
    return;
  }
  for (const hz of list) {
    switch (hz.kind) {
      case "sign":
        drawSign(ctx, hz);
        break;
      case "vent":
        drawVent(ctx, hz);
        break;
      case "wire":
        drawWire(ctx, hz);
        break;
      case "girder":
        drawGirder(ctx, hz);
        break;
    }
  }
  if (isDebug()) {
    drawHazardDebug(ctx, list);
  }
}

function drawSign(ctx, hz) {
  if (hz.state === "idle" || hz.state === "warn") {
    ctx.strokeStyle = "hsl(0, 0%, 12%)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hz.x - 16, 0);
    ctx.lineTo(hz.x - 16, hz.y);
    ctx.moveTo(hz.x + 16, 0);
    ctx.lineTo(hz.x + 16, hz.y);
    ctx.stroke();
  }
  const flash = hz.state === "warn" && Math.floor(hz.timer / 5) % 2 === 0;
  ctx.save();
  ctx.translate(hz.x - hz.w / 2, hz.y);
  ctx.fillStyle = flash ? "hsl(52, 100%, 70%)" : "hsl(330, 95%, 55%)";
  ctx.fillRect(0, 0, hz.w, hz.h);
  ctx.strokeStyle = "hsl(0, 0%, 8%)";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, hz.w, hz.h);
  ctx.fillStyle = "hsl(52, 100%, 65%)";
  ctx.font = "bold 44px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("L", hz.w / 2, hz.h / 2 + 2);
  ctx.restore();
  if (hz.state === "warn") {
    drawWarnArrow(ctx, hz.x, hz.y + hz.h + 12);
  }
  if (hz.state === "settle") {
    ctx.fillStyle = "hsla(45, 25%, 90%, 0.5)";
    ctx.beginPath();
    const py = hz.y + hz.h;
    ctx.arc(hz.x - 30, py - 4, 14, 0, Math.PI * 2);
    ctx.arc(hz.x + 30, py - 4, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVent(ctx, hz) {
  const gx = hz.x - hz.w / 2;
  ctx.fillStyle = "hsl(0, 0%, 18%)";
  ctx.fillRect(gx, hz.groundY - 4, hz.w, 6);
  ctx.strokeStyle = "hsl(52, 100%, 55%)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const xx = gx + 6 + i * ((hz.w - 12) / 4);
    ctx.beginPath();
    ctx.moveTo(xx, hz.groundY - 3);
    ctx.lineTo(xx, hz.groundY + 1);
    ctx.stroke();
  }
  if (hz.state === "warn") {
    const flash = Math.floor(hz.timer / 4) % 2 === 0;
    ctx.fillStyle = flash ? "hsla(52, 100%, 70%, 0.8)" : "hsla(52, 100%, 70%, 0.2)";
    ctx.fillRect(gx, hz.groundY - 8, hz.w, 4);
  }
  if (hz.state === "active" && hz.h > 2) {
    for (let i = 0; i < 5; i++) {
      const a = 0.18 + i * 0.04;
      const yy = hz.groundY - hz.h * (i + 1) / 5;
      const rx = hz.w / 2 + i * 4;
      ctx.fillStyle = `hsla(45, 30%, 95%, ${a})`;
      ctx.beginPath();
      ctx.ellipse(hz.x, yy, rx, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCatenary(ctx, hz, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  const segs = 20;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = hz.x1 + (hz.x2 - hz.x1) * t;
    const y = hz.y1 + (hz.y2 - hz.y1) * t + hz.sag * 4 * t * (1 - t);
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
}

function drawWire(ctx, hz) {
  drawCatenary(ctx, hz, "hsl(0, 0%, 10%)", 3);
  if (hz.state === "warn") {
    const flash = Math.floor(hz.timer / 4) % 2 === 0;
    drawCatenary(ctx, hz, flash ? "hsla(200, 100%, 70%, 0.9)" : "hsla(200, 100%, 70%, 0.25)", 4);
  } else if (hz.state === "on") {
    ctx.save();
    ctx.shadowColor = "hsl(200, 100%, 75%)";
    ctx.shadowBlur = 12;
    drawCatenary(ctx, hz, "hsl(200, 100%, 78%)", 4);
    ctx.strokeStyle = "hsl(52, 100%, 80%)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const segs = 30;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = hz.x1 + (hz.x2 - hz.x1) * t + (Math.random() - 0.5) * 4;
      const y = hz.y1 + (hz.y2 - hz.y1) * t + hz.sag * 4 * t * (1 - t) + (Math.random() - 0.5) * 5;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawGirder(ctx, hz) {
  const p = PLATFORMS[hz.platformIndex];
  if (!p || hz.state === "off") {
    return;
  }
  if (hz.state === "warn") {
    const flash = Math.floor(hz.timer / 4) % 2 === 0;
    ctx.fillStyle = flash ? "hsla(200, 100%, 70%, 0.8)" : "hsla(200, 100%, 70%, 0.2)";
    ctx.fillRect(p.x, p.y - 4, p.w, 4);
    return;
  }
  ctx.save();
  ctx.strokeStyle = "hsl(200, 100%, 75%)";
  ctx.lineWidth = 2;
  ctx.shadowColor = "hsl(200, 100%, 75%)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  const segs = 24;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = p.x + t * p.w;
    const y = p.y - 4 + (i % 2 === 0 ? -3 : 3) * Math.random();
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function drawWarnArrow(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = "hsl(0, 95%, 55%)";
  ctx.strokeStyle = "hsl(0, 0%, 8%)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 14);
  ctx.lineTo(x - 12, y);
  ctx.lineTo(x + 12, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawHazardDebug(ctx, list) {
  ctx.save();
  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = "hsl(120, 100%, 75%)";
  let y = STAGE_H - 70;
  for (const hz of list) {
    ctx.fillText(`${hz.kind} ${"state" in hz ? hz.state : ""} t=${"timer" in hz ? hz.timer : ""}`, 20, y);
    y += 12;
  }
  ctx.restore();
}
