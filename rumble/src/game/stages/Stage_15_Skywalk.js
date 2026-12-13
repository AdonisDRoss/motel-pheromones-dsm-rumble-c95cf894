// The Skywalk: an enclosed, climate-controlled walkway in downtown Des Moines at dusk, the city lit up through the glass.
// Jackson's stage. Hazards live in skywalkHazards.js: a vending machine that spits out snacks and drinks (water heals), and an exposed ceiling wire that sparks at its tip.
import { STAGE_H } from "../types";
import skywalkBg from "../../assets/stages/skywalk-bg.webp";

// painting 2172 x 724, drawn at the 1024-wide world's scale. The walkway floor's front rows sit below the fighters' feet,
// so the fighters stand on the tile at painting y 610.
export const SKYWALK_W = 1024;
const SKY_S = SKYWALK_W / 2172;
const SKY_PAINT_H = 724 * SKY_S;
const FLOOR_TOP = STAGE_H - 80;
const SKY_BG_Y = Math.round(FLOOR_TOP - 610 * SKY_S);

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = skywalkBg;
}

function draw(ctx) {
  ctx.fillStyle = "#07090d";
  ctx.fillRect(-200, -200, SKYWALK_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  // above the painting: a dark steel gradient (the painting's top rows would streak if stretched)
  const ceiling = ctx.createLinearGradient(0, 0, 0, SKY_BG_Y);
  ceiling.addColorStop(0, "#07090d");
  ceiling.addColorStop(1, "#1a202b");
  ctx.fillStyle = ceiling;
  ctx.fillRect(0, 0, SKYWALK_W, SKY_BG_Y + 1);
  ctx.drawImage(bgImg, 0, 0, iw, ih, 0, SKY_BG_Y, SKYWALK_W, SKY_PAINT_H);
  // below the painting: its front tile rows stretched down to the bottom of the stage
  ctx.drawImage(bgImg, 0, ih - 1, iw, 1, 0, SKY_BG_Y + SKY_PAINT_H - 1, SKYWALK_W, STAGE_H - (SKY_BG_Y + SKY_PAINT_H) + 2);
}

export const SKYWALK_STAGE = {
  id: "skywalk",
  name: "DES MOINES SKYWALK",
  worldW: SKYWALK_W,
  // fighters start on the tile, well apart from each other
  spawn: [220, SKYWALK_W - 264],
  spawnFeet: FLOOR_TOP,
  // the tile floor is a platform, like the dojo's, so fighters land on it
  platforms: [{ x: 0, y: FLOOR_TOP, w: SKYWALK_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "jackson",
};
