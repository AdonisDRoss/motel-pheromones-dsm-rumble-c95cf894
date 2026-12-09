// LMNOP: the warehouse venue + screen-print shop.
// The painting is drawn at 0.38 scale so its props match the fighters (the band
// stage riser comes up to about knee height); the camera stays zoomed in so the
// painting always fills the screen, and the room scrolls about 1.3 screens wide.
import { STAGE_H } from "../types";
import warehouseBg from "../../assets/stages/lmnop-warehouse.jpg";

const FLOOR_TOP = STAGE_H - 80;
const SCALE = 0.38; // world px per px of the original 2048x768 painting
const PAINT_W = 2048 * SCALE;
const PAINT_H = 768 * SCALE;
// the painted floor where people stand (y=721 in the painting) lands on the fighters' floor
const BG_Y = FLOOR_TOP - 721 * SCALE;
const at = (px) => px * SCALE; // painting x -> world x
export const LMNOP_W = Math.round(PAINT_W);
export const LMNOP_PRESS = { x: Math.round(at(150)), footY: Math.round(BG_Y + 668 * SCALE), scale: 0.66 };
export const LMNOP_DRYER = { x: Math.round(at(198)), lampY: Math.round(BG_Y + 215 * SCALE), w: 74 };

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = warehouseBg;
}

const PLATFORMS = [
  { x: 0, y: FLOOR_TOP, w: LMNOP_W, h: STAGE_H - FLOOR_TOP, passThrough: false },
  // the plywood band stage: a knee-high hop up
  { x: Math.round(at(818)), y: Math.round(BG_Y + 600 * SCALE), w: Math.round(at(1948 - 818)), h: 10, passThrough: true },
];

function draw(ctx) {
  ctx.fillStyle = "#1a1418";
  ctx.fillRect(-200, BG_Y - 200, LMNOP_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  ctx.drawImage(bgImg, 0, 0, iw, ih, 0, BG_Y, PAINT_W, PAINT_H);
  // the painting ends just above the bottom of the screen: stretch its last strip of floor down
  const strip = Math.round(ih * 0.04);
  ctx.drawImage(bgImg, 0, ih - strip, iw, strip, 0, BG_Y + PAINT_H - 1, PAINT_W, STAGE_H - (BG_Y + PAINT_H) + 40);
  const vg = ctx.createLinearGradient(0, BG_Y, 0, STAGE_H);
  vg.addColorStop(0, "rgba(10,6,14,0.25)");
  vg.addColorStop(0.55, "rgba(10,6,14,0)");
  vg.addColorStop(1, "rgba(10,6,14,0.3)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, BG_Y, LMNOP_W, STAGE_H - BG_Y);
}

export const LMNOP_STAGE = {
  id: "lmnop",
  name: "LMNOP WAREHOUSE",
  worldW: LMNOP_W,
  spawn: [300, 470],
  platforms: PLATFORMS,
  platformIndex: { floor: 0, bandstage: 1 },
  cameraTop: Math.round(BG_Y),
  cameraBottom: Math.round(BG_Y + PAINT_H) - 2,
  minZoom: 2,
  maxZoom: 2.3,
  draw,
  music: "leftys",
};
