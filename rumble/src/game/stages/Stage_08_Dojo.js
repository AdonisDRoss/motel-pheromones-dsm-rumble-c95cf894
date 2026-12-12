// The Dojo: a quiet training hall with a tatami floor, shoji screens and a garden view.
// No hazards. Training always fights here; it can also be picked in any other mode.
import { STAGE_H } from "../types";
import dojoBg from "../../assets/stages/dojo-bg.webp";

// painting 1672 x 941, drawn at the 1024-wide world's scale (the painting is 16:9-ish, so the height follows)
const PAINT_W = 1672;
const PAINT_H = 941;
export const DOJO_W = 1024;
const DOJO_S = DOJO_W / PAINT_W;
const DOJO_H = Math.round(PAINT_H * DOJO_S);
const FLOOR_TOP = STAGE_H - 80;
// the fighters stand on the tatami a little up from the wooden step's lip (painting y 712, the lip is at 721)
const DOJO_BG_Y = Math.round(FLOOR_TOP - 712 * DOJO_S);

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = dojoBg;
}

function draw(ctx) {
  ctx.fillStyle = "#120a06";
  ctx.fillRect(-200, -200, DOJO_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  // the top row of the painting stretches up to fill the strip above it, so the ceiling reads as solid
  ctx.drawImage(bgImg, 0, 0, iw, 1, 0, 0, DOJO_W, DOJO_BG_Y + 1);
  ctx.drawImage(bgImg, 0, 0, iw, ih, 0, DOJO_BG_Y, DOJO_W, DOJO_H);
}

export const DOJO_STAGE = {
  id: "dojo",
  name: "THE DOJO",
  worldW: DOJO_W,
  // fighters start on the tatami, well apart from each other
  spawn: [220, DOJO_W - 264],
  // the tatami floor is a platform, like the arena's, so fighters land on it instead of falling through
  platforms: [{ x: 0, y: FLOOR_TOP, w: DOJO_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "dojo",
};
