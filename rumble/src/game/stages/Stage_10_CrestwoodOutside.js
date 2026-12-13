// Crestwood's outside: the church and its lot. A fighter knocked through the studio's EXIT door lands here,
// and a fighter who goes off this side's left edge is sent back in (see breakout.js). The lot is the same floor line
// and the same painting scale as the studio (crestwoodPaint.js), so fighters stand at the same height and size in both halves.
import { STAGE_H, STAGE_W } from "../types";
import churchBg from "../../assets/stages/crestwood-church.webp";
import { FLOOR_TOP, drawCrestPainting } from "./crestwoodPaint";

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = churchBg;
}

function draw(ctx) {
  ctx.fillStyle = "#070a14";
  ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
  if (bgReady) {
    drawCrestPainting(ctx, bgImg, { top: ["#04060f", "#0b1430"], bottom: "#0a0d16" });
  }
}

export const CRESTWOOD_OUTSIDE_STAGE = {
  id: "crestwood-outside",
  name: "CHURCH LOT",
  worldW: STAGE_W,
  spawn: [220, STAGE_W - 264],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "crestwood",
};
