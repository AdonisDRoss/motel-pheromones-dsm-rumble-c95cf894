// Rider Way Suspension Bridge (Des Moines), painted like the Coop and Arena stages.
// The painting's deck surface is at painting y 458 and lands on the fighters' floor (FLOOR_TOP).
// The painted railing has been erased, so the railing you see in front is drawn in code (drawRail),
// over the fighters. Anyone knocked off the deck drops into the river (fighter.js respawn).
import { STAGE_H } from "../types";
import bridgeBg from "../../assets/stages/bridge-bg.jpg";

const FLOOR_TOP = STAGE_H - 80;
export const BRIDGE_S = 0.5; // world px per px of the 2172x724 painting
const PAINT_W = 2172 * BRIDGE_S;
const PAINT_H = 724 * BRIDGE_S;
const DECK_Y = 458; // painting y of the deck walking surface
// the painted deck sat ~15 world px below the fighters' feet, so the painting moves up to meet them
const DECK_NUDGE = -8;
export const BRIDGE_BG_Y = FLOOR_TOP - DECK_Y * BRIDGE_S + DECK_NUDGE;
export const BRIDGE_W = Math.round(PAINT_W);
export const BRIDGE_FLOOR = FLOOR_TOP;
// the deck runs between the piers (painting x 115 and 2057); its edges drop into the river
export const DECK_L = Math.round(115 * BRIDGE_S);
export const DECK_R = Math.round(2057 * BRIDGE_S);
// the walkable deck runs over the whole painting, pier caps included; only a knockback past either end drops into the river
export const WALK_L = 0;
export const WALK_R = Math.round(PAINT_W);
const RAIL_H = 40;

const PLATFORMS = [{ x: WALK_L, y: FLOOR_TOP, w: WALK_R - WALK_L, h: STAGE_H - FLOOR_TOP, passThrough: false }];

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = bridgeBg;
}

function draw(ctx) {
  // sky above the painting, river below it, out past both ends
  ctx.fillStyle = "#e8a060";
  ctx.fillRect(-400, BRIDGE_BG_Y - 800, BRIDGE_W + 800, 800 + 1);
  ctx.fillStyle = "#1f5a72";
  ctx.fillRect(-400, BRIDGE_BG_Y + PAINT_H - 2, BRIDGE_W + 800, STAGE_H + 1200);
  if (!bgReady) {
    return;
  }
  ctx.drawImage(bgImg, 0, 0, bgImg.naturalWidth, bgImg.naturalHeight, 0, BRIDGE_BG_Y, PAINT_W, PAINT_H);
}

// the near railing: drawn after the fighters, so it sits in front of them on the deck
function drawRail(ctx) {
  const top = FLOOR_TOP - RAIL_H;
  const len = WALK_R - WALK_L;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(WALK_L, top + 3, len, 5);
  ctx.fillStyle = "#e9edf3";
  ctx.fillRect(WALK_L, top, len, 5);
  ctx.fillStyle = "#8d96a3";
  for (let x = WALK_L; x <= WALK_R; x += 40) {
    ctx.fillRect(x, top, 4, RAIL_H);
  }
}

export const BRIDGE_STAGE = {
  id: "bridge",
  name: "RIDER WAY BRIDGE",
  worldW: BRIDGE_W,
  spawn: [Math.round(420 * BRIDGE_S), Math.round(1750 * BRIDGE_S)],
  platforms: PLATFORMS,
  platformIndex: { deck: 0 },
  edgeDrop: true,
  draw,
  drawFront: drawRail,
  // off the deck (or fallen below it) a fighter draws over the railing, same as the arena ropes
  overFront: (f) => f.x < WALK_L || f.x > WALK_R || f.y + f.h > FLOOR_TOP + 1,
  music: "bridge",
};
