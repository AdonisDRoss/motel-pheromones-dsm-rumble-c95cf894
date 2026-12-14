// Cum and Stay: the gas station forecourt at night, the lot in front of the store. The painting is full width (1024 px), and its
// curb edge sits on the floor line (STAGE_H - 80). The second painted pump is erased: the pump guy and his car stand between the
// painted pumps (cumAndStayHazards.js). The fight lane is the lot in front of the store, with no cars in it.
import { STAGE_H, STAGE_W } from "../types";
import cumBg from "../../assets/stages/cum-and-stay.webp";

const FILE_W = 1024;
const FILE_H = 576;
const FLOOR_TOP = STAGE_H - 80;
// the painting's curb edge is at 690 of 941 px, which is 423 px at 1024 wide, so the painting's top sits at FLOOR_TOP - 423
const FLOOR_FILE_Y = 423;
const BG_Y = FLOOR_TOP - FLOOR_FILE_Y;
export const CUM_W = STAGE_W;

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
  const g = ctx.createLinearGradient(0, 0, 0, BG_Y + 1);
  g.addColorStop(0, "#04060f");
  g.addColorStop(1, "#0b1430");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, BG_Y + 1);
  if (bgReady) {
    ctx.drawImage(bgImg, 0, 0, FILE_W, FILE_H, 0, BG_Y, FILE_W, FILE_H);
  }
}

export const CUM_AND_STAY_STAGE = {
  id: "cum-and-stay",
  name: "CUM AND STAY",
  worldW: CUM_W,
  walls: { l: 0, r: CUM_W },
  spawn: [220, CUM_W - 264],
  platforms: [{ x: 0, y: FLOOR_TOP, w: CUM_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "cumAndStay",
};
