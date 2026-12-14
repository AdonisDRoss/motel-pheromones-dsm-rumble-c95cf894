// Cum and Stay: the gas station forecourt at night. The painting is drawn at 0.65 of its file size, so the pumps and the store sit
// near the fighters' height. The painting is shorter than the stage, and the lot ends at its right edge (CUM_W), like Lefty's Alley.
// The fight lane is the lot in front of the store, with no cars in it. The pump guy and the fireball are in cumAndStayHazards.js.
import { STAGE_H, STAGE_W } from "../types";
import cumBg from "../../assets/stages/cum-and-stay.webp";

const FILE_W = 1024;
const FILE_H = 576;
const K = 0.65; // painting scale vs its file size
const FLOOR_FILE_Y = 490; // the painting's floor line (its light lot edge), in file px
const FLOOR_TOP = STAGE_H - 80;
export const CUM_W = Math.round(FILE_W * K);
const CUM_H = Math.round(FILE_H * K);
const CUM_Y = Math.round(FLOOR_TOP - FLOOR_FILE_Y * K); // the painting's top, so its floor line sits on FLOOR_TOP

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = cumBg;
}

function draw(ctx) {
  ctx.fillStyle = "#04060f";
  ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
  // the night sky above the painting, shading into its top edge
  const g = ctx.createLinearGradient(0, 0, 0, CUM_Y + 1);
  g.addColorStop(0, "#04060f");
  g.addColorStop(1, "#0b1430");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CUM_W, CUM_Y + 1);
  if (bgReady) {
    ctx.drawImage(bgImg, 0, 0, FILE_W, FILE_H, 0, CUM_Y, CUM_W, CUM_H);
  }
  // the lot's edge below the painting, and the dark strip past the right edge
  ctx.fillStyle = "#2b3142";
  ctx.fillRect(0, CUM_Y + CUM_H - 1, CUM_W, STAGE_H - (CUM_Y + CUM_H) + 1);
  ctx.fillStyle = "#0b0b0e";
  ctx.fillRect(CUM_W, 0, STAGE_W - CUM_W + 1, STAGE_H);
}

export const CUM_AND_STAY_STAGE = {
  id: "cum-and-stay",
  name: "CUM AND STAY",
  worldW: CUM_W,
  walls: { l: 0, r: CUM_W },
  spawn: [150, CUM_W - 150],
  platforms: [{ x: 0, y: FLOOR_TOP, w: CUM_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "cumAndStay",
};
