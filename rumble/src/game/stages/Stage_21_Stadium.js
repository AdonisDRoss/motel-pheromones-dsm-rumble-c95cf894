// The Stadium: Don Yeti's level, the secret last fight of the arcade ladder. A sold-out arena with the stage and its pyro behind a
// flat concrete floor. The pyro jets (stadiumHazards.js) fire from the floor and burn anyone in the column.
import { STAGE_H, STAGE_W } from "../types";
import stadiumBg from "../../assets/stages/stadium-bg.webp";

// the arena floor sits 32 units higher than the standard line, so the fighters stand on the top of the road cases at the lower right
// (their lids run from about y 458 to 470 in the art). The floor, the fighters, the pyro jets and the stage platform all use this line.
export const STADIUM_FLOOR_Y = STAGE_H - 80 - 32;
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

export const STADIUM_STAGE = {
  id: "stadium",
  name: "THE STADIUM",
  worldW: STAGE_W,
  // fighters start between the pyro jets' columns (stadiumHazards.js)
  spawn: [330, 690],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  // the stadium dressing is big next to the fighters, so they are drawn larger here (the same way Rooftop and Riverboat do it)
  spriteScale: 1.2,
  // "Power" (music.js, stadium)
  music: "stadium",
  // TEST: unlocked in the stage picker for testing. Set to true before release so it stays hidden until Don Yeti is beaten in arcade.
  secret: false,
};
