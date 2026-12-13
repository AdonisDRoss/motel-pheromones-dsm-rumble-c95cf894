// The Dojo: a quiet training hall with a tatami floor, shoji screens and a garden view.
// No hazards. Training always fights here; it can also be picked in any other mode.
import { STAGE_H } from "../types";
import dojoBg from "../../assets/stages/dojo-bg.webp";

// painting 1672 x 941. It is drawn at DOJO_K of the 1024-wide world's scale, so the room's props (the left doors most of all)
// come out smaller next to the fighters; the strips either side of it are filled with its edge columns.
const PAINT_W = 1672;
const PAINT_H = 941;
export const DOJO_W = 1024;
const DOJO_K = 0.7;
const DOJO_S = (DOJO_W / PAINT_W) * DOJO_K;
const DOJO_H = Math.round(PAINT_H * DOJO_S);
const DOJO_X = Math.round((DOJO_W - PAINT_W * DOJO_S) / 2);
const DOJO_PAINT_W = Math.round(PAINT_W * DOJO_S);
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
  // the ceiling above the smaller painting is a dark wood gradient (the painting's own top rows would repeat the garden window)
  const ceiling = ctx.createLinearGradient(0, 0, 0, DOJO_BG_Y);
  ceiling.addColorStop(0, "#0d0806");
  ceiling.addColorStop(1, "#2a1c12");
  ctx.fillStyle = ceiling;
  ctx.fillRect(0, 0, DOJO_W, DOJO_BG_Y + 1);
  // the strips either side of the smaller painting are mirrored copies of its outside columns (flipped, so the seam is continuous)
  const srcL = Math.min(iw, Math.ceil(DOJO_X / DOJO_S));
  ctx.save();
  ctx.translate(DOJO_X, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(bgImg, 0, 0, srcL, ih, 0, DOJO_BG_Y, DOJO_X, DOJO_H);
  ctx.restore();
  const rightW = DOJO_W - (DOJO_X + DOJO_PAINT_W);
  const srcR = Math.min(iw, Math.ceil(rightW / DOJO_S));
  ctx.save();
  ctx.translate(DOJO_W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(bgImg, iw - srcR, 0, srcR, ih, 0, DOJO_BG_Y, rightW, DOJO_H);
  ctx.restore();
  ctx.drawImage(bgImg, 0, 0, iw, ih, DOJO_X, DOJO_BG_Y, DOJO_PAINT_W, DOJO_H);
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
