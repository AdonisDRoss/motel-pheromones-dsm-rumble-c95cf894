// Lefty's alley: the street outside the bar's left door. A fighter who breaks the door lands here, and a fighter who goes off
// this side's left edge is sent back in through the door (see breakout.js). The alley painting (1916 x 821) is drawn at 0.8 of its
// full-width size, scaled about the road the fighters stand on, so its cars and street props read at the fighters' size.
import { STAGE_H, STAGE_W } from "../types";
import alleyBg from "../../assets/stages/lefty-alley.webp";

const ALLEY_W = 1916;
const ALLEY_H = 821;
// the painting's scale: at full width the cars and street props were too big beside the fighters
const ALLEY_K = 0.8;
const S = (STAGE_W / ALLEY_W) * ALLEY_K; // world px per painting px
// the painting row the fighters stand on: the road in front of the curb
const FLOOR_PAINT_Y = 672;
const PAINT_W = ALLEY_W * S;
const PAINT_H = ALLEY_H * S;
const FLOOR_TOP = STAGE_H - 80;
const PAINT_Y = FLOOR_TOP - FLOOR_PAINT_Y * S;
// the painting's right edge is the street's right wall: fighters stop at the art, and the camera never shows past it
const ART_R = Math.round(PAINT_W);
// the alley's hazards place themselves in painting px (the same painting the stage draws): alleyAt(px, py) is a world point
export const alleyAt = (px, py) => ({ x: px * S, y: PAINT_Y + py * S });
export const ALLEY_FLOOR_Y = FLOOR_TOP;
export const ALLEY_ART_R = ART_R;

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
  // the painting's right edge fades into the dark, and the strip beyond it is dark too (no mirrored copy, so nothing repeats)
  ctx.fillStyle = "#0b0b0e";
  ctx.fillRect(PAINT_W - 80, PAINT_Y, STAGE_W - PAINT_W + 80, PAINT_H);
  if (bgReady) {
    ctx.drawImage(bgImg, 0, 0, ALLEY_W, ALLEY_H, 0, PAINT_Y, PAINT_W, PAINT_H);
  }
  const fade = ctx.createLinearGradient(PAINT_W - 80, 0, PAINT_W, 0);
  fade.addColorStop(0, "rgba(11,11,14,0)");
  fade.addColorStop(1, "rgba(11,11,14,1)");
  ctx.fillStyle = fade;
  ctx.fillRect(PAINT_W - 80, PAINT_Y, 80, PAINT_H);
  // the band below the painting
  const bottom = PAINT_Y + PAINT_H;
  if (bottom < STAGE_H) {
    ctx.fillStyle = "#0b0b0e";
    ctx.fillRect(0, bottom - 1, STAGE_W, STAGE_H - bottom + 1);
  }
}

export const LEFTYS_ALLEY_STAGE = {
  id: "lefty-alley",
  name: "LEFTY'S ALLEY",
  worldW: ART_R,
  walls: { l: 0, r: ART_R },
  spawn: [220, STAGE_W - 264],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "leftysInside",
};
