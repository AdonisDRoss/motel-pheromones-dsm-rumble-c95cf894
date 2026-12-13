// Lefty's alley: the street outside the bar's left door. A fighter who breaks the door lands here, and a fighter who goes off
// this side's left edge is sent back in through the door (see breakout.js). The alley painting (1916 x 821) fills the stage's
// width and sits on the bottom edge, so the road is the fighters' floor.
import { STAGE_H, STAGE_W } from "../types";
import alleyBg from "../../assets/stages/lefty-alley.webp";

const ALLEY_W = 1916;
const ALLEY_H = 821;
const S = STAGE_W / ALLEY_W; // world px per painting px
const PAINT_H = ALLEY_H * S;
const PAINT_Y = STAGE_H - PAINT_H;
const FLOOR_TOP = STAGE_H - 80;

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = alleyBg;
}

function draw(ctx) {
  ctx.fillStyle = "#070a14";
  ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
  // the sky band above the painting: a dark night blue, shading into the painting's top edge
  const g = ctx.createLinearGradient(0, 0, 0, PAINT_Y + 1);
  g.addColorStop(0, "#04060f");
  g.addColorStop(1, "#0b1430");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, PAINT_Y + 1);
  if (bgReady) {
    ctx.drawImage(bgImg, 0, 0, ALLEY_W, ALLEY_H, 0, PAINT_Y, STAGE_W, PAINT_H);
  }
}

export const LEFTYS_ALLEY_STAGE = {
  id: "lefty-alley",
  name: "LEFTY'S ALLEY",
  worldW: STAGE_W,
  spawn: [220, STAGE_W - 264],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "leftys",
};
