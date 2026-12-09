// LMNOP: the warehouse venue + screen-print shop. 1.6 screens wide; the spinning
// carousel press sits on the far left (see lmnopHazards.js).
import { STAGE_H } from "../types";
import warehouseBg from "../../assets/stages/lmnop-warehouse.jpg";

// background art is drawn at 0.8x of the 2048x768 painting, shifted up 80px so the
// concrete in front of the stage lines up with the fighters' floor
const BG_Y = -80;
const FLOOR_TOP = STAGE_H - 80;
export const LMNOP_W = 1638;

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
  // the plywood band stage you can jump up onto
  { x: 656, y: 400, w: 900, h: 14, passThrough: true },
];

function draw(ctx) {
  ctx.fillStyle = "#1a1418";
  ctx.fillRect(-200, -200, LMNOP_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  ctx.imageSmoothingEnabled = false;
  const h = bgImg.naturalHeight;
  ctx.drawImage(bgImg, 0, BG_Y);
  // the painting ends just above the bottom of the screen: stretch its last strip of floor down
  const strip = 30;
  ctx.drawImage(bgImg, 0, h - strip, bgImg.naturalWidth, strip, 0, BG_Y + h - 2, LMNOP_W, STAGE_H - (BG_Y + h) + 60);
  // soft shading so fighters read against the busy mural
  const vg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  vg.addColorStop(0, "rgba(10,6,14,0.25)");
  vg.addColorStop(0.55, "rgba(10,6,14,0)");
  vg.addColorStop(1, "rgba(10,6,14,0.3)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, LMNOP_W, STAGE_H);
}

export const LMNOP_STAGE = {
  id: "lmnop",
  name: "LMNOP WAREHOUSE",
  worldW: LMNOP_W,
  spawn: [700, 1020],
  platforms: PLATFORMS,
  platformIndex: { floor: 0, bandstage: 1 },
  draw,
  music: "leftys",
};
