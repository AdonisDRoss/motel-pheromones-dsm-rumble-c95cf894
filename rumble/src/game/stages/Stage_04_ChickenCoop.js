// The Chicken Coop: DIY skate shed venue. Same scale rule as LMNOP: the painting is
// drawn at 0.30 (props in this painting run big) so they match the fighters, and the camera keeps it filling the screen.
// A skater drops in off the half pipe on the right and rides across the floor (coopHazards.js).
import { STAGE_H } from "../types";
import coopBg from "../../assets/stages/coop-bg.jpg";

const FLOOR_TOP = STAGE_H - 80;
export const COOP_S = 0.30; // world px per px of the original 2057x764 painting
const PAINT_W = 2057 * COOP_S;
const PAINT_H = 764 * COOP_S;
// the concrete floor where people stand (y=712 in the painting) lands on the fighters' floor
export const COOP_BG_Y = FLOOR_TOP - 712 * COOP_S;
export const COOP_W = Math.round(PAINT_W);
export const COOP_FLOOR = FLOOR_TOP;
// painting coords -> world coords
export const coopAt = (px, py) => ({ x: px * COOP_S, y: COOP_BG_Y + py * COOP_S });

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = coopBg;
}

const PLATFORMS = [
  { x: 0, y: FLOOR_TOP, w: COOP_W, h: STAGE_H - FLOOR_TOP, passThrough: false },
  // everyone fights on the concrete in front of the pallet stage, where the skater rides
];

function draw(ctx) {
  ctx.fillStyle = "#1a1220";
  ctx.fillRect(-200, COOP_BG_Y - 200, COOP_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  ctx.drawImage(bgImg, 0, 0, iw, ih, 0, COOP_BG_Y, PAINT_W, PAINT_H);
  const strip = Math.round(ih * 0.04);
  ctx.drawImage(bgImg, 0, ih - strip, iw, strip, 0, COOP_BG_Y + PAINT_H - 1, PAINT_W, STAGE_H - (COOP_BG_Y + PAINT_H) + 40);
}

export const COOP_STAGE = {
  id: "coop",
  name: "THE CHICKEN COOP",
  worldW: COOP_W,
  spawn: [Math.round(737 * COOP_S), Math.round(1263 * COOP_S)], // painting x 737 / 1263
  platforms: PLATFORMS,
  platformIndex: { floor: 0 },
  cameraTop: Math.round(COOP_BG_Y),
  cameraBottom: Math.round(COOP_BG_Y + PAINT_H) - 2,
  // zoom limits scale with the painting so it always fills the screen
  minZoom: 2 * 0.38 / COOP_S,
  maxZoom: 2.3 * 0.38 / COOP_S,
  draw,
  music: "coop",
};
