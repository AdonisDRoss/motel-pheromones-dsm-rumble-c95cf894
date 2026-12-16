// The Stadium: Don Yeti's level, the secret last fight of the arcade ladder. A sold-out arena with the stage and its pyro behind a
// flat concrete floor. The pyro jets (stadiumHazards.js) fire from the floor and burn anyone in the column.
import { STAGE_H, STAGE_W } from "../types";
import stadiumBg from "../../assets/stages/stadium-bg.webp";

// the arena floor sits 16 units higher than the standard line. The lower-right road case is in front of the fighters: its front (from the lid's
// front edge, about y 468, down) is drawn over them (drawFront), so their shoes and ankles go behind it. The floor, the fighters,
// the pyro jets and the stage platform all use this line.
export const STADIUM_FLOOR_Y = STAGE_H - 80 - 16;
const FLOOR_TOP = STADIUM_FLOOR_Y;

const bgImg = typeof Image !== "undefined" ? new Image() : null;
if (bgImg) {
  bgImg.src = stadiumBg;
}

function draw(ctx) {
  if (bgImg && bgImg.complete && bgImg.naturalWidth) {
    ctx.drawImage(bgImg, 0, 0, STAGE_W, STAGE_H);
  }
}

// the road case at the lower right is in front of the fighters: its front, from the lid's front edge down, is painted again over them.
// The outline follows the case's outer edge (the slant at its bottom-left), so the floor beside it is not painted over
const CASE_FRONT = [[930, 468], [1024, 468], [1024, 576], [964, 576], [963, 553], [930, 534]];
function drawFront(ctx) {
  if (!bgImg || !bgImg.complete || !bgImg.naturalWidth) {
    return;
  }
  ctx.save();
  ctx.beginPath();
  CASE_FRONT.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(bgImg, 0, 0, STAGE_W, STAGE_H);
  ctx.restore();
}

export const STADIUM_STAGE = {
  id: "stadium",
  name: "THE STADIUM",
  worldW: STAGE_W,
  // fighters start between the pyro jets' columns (stadiumHazards.js)
  spawn: [330, 690],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  drawFront,
  // the stadium dressing is big next to the fighters, so they are drawn larger here (the same way Rooftop and Riverboat do it)
  spriteScale: 1.2,
  // "Power" (music.js, stadium)
  music: "stadium",
  // TEST: unlocked in the stage picker for testing. Set to true before release so it stays hidden until Don Yeti is beaten in arcade.
  secret: false,
};
