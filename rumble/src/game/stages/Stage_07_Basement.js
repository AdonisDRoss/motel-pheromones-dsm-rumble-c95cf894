// The Basement Party: a house-party basement with a stage, PA speakers and amps. Stairs at the far right
// climb to a backyard deck with a bonfire. The deck is a second walkable level.
import { STAGE_H } from "../types";
import basementBg from "../../assets/stages/basement-bg.webp";
import { drawBasementCrowd } from "./basementCrowd";

// painting 2172 x 724, drawn 1024 wide so it fills the screen width (about 0.47 scale, so the props sit
// slightly smaller next to the fighters)
export const BASEMENT_S = 1024 / 2172;
const PAINT_W = 2172 * BASEMENT_S;
const PAINT_H = 724 * BASEMENT_S;
export const BASEMENT_W = Math.round(PAINT_W);
const FLOOR_TOP = STAGE_H - 80;
export const BASEMENT_FLOOR_Y = FLOOR_TOP;
// the fighters stand on the painted floor at painting y 640 (the middle of the floor plane, not the back wall),
// so they read as standing on the ground
export const BASEMENT_BG_Y = FLOOR_TOP - 640 * BASEMENT_S;
// the yard deck's surface is at painting y 262, starting at painting x 1330
const DECK_TOP = Math.round(BASEMENT_BG_Y + 262 * BASEMENT_S);
const DECK_LEFT = Math.round(1330 * BASEMENT_S);
// a landing on the stairs (painting y 430) so the deck can be reached by a jump from the floor
const STAIR_Y = Math.round(BASEMENT_BG_Y + 430 * BASEMENT_S);
const STAIR_LEFT = Math.round(1420 * BASEMENT_S);
const STAIR_W = Math.round(110 * BASEMENT_S);

// the bonfire in the yard (painting x 1800), flaring up from the deck surface
export const BASEMENT_FIRE_X = Math.round(1800 * BASEMENT_S);
export const BASEMENT_FIRE_Y = DECK_TOP;
// the live PA cable on the floor in front of the stage (painting x 560 to 1040)
export const BASEMENT_ZAP = { x1: Math.round(560 * BASEMENT_S), x2: Math.round(1040 * BASEMENT_S), floorY: FLOOR_TOP };

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = basementBg;
}

const PLATFORMS = [
  // the basement floor, full width
  { x: 0, y: FLOOR_TOP, w: BASEMENT_W, h: STAGE_H - FLOOR_TOP, passThrough: false },
  // the landing halfway up the stairs
  { x: STAIR_LEFT, y: STAIR_Y, w: STAIR_W, h: 12, passThrough: false },
  // the backyard deck: fighters can fight up here
  { x: DECK_LEFT, y: DECK_TOP, w: BASEMENT_W - DECK_LEFT, h: 16, passThrough: false },
];

function draw(ctx) {
  ctx.fillStyle = "#0b0810";
  ctx.fillRect(-200, -200, BASEMENT_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  ctx.drawImage(bgImg, 0, 0, iw, 1, 0, 0, BASEMENT_W, BASEMENT_BG_Y + 1);
  ctx.drawImage(bgImg, 0, 0, iw, ih, 0, BASEMENT_BG_Y, PAINT_W, PAINT_H);
  ctx.drawImage(bgImg, 0, ih - 1, iw, 1, 0, BASEMENT_BG_Y + PAINT_H - 1, BASEMENT_W, STAGE_H - (BASEMENT_BG_Y + PAINT_H) + 2);
  drawBasementCrowd(ctx, Date.now(), { floorY: FLOOR_TOP, deckY: DECK_TOP });
}

export const BASEMENT_STAGE = {
  id: "basement",
  name: "BASEMENT PARTY",
  worldW: BASEMENT_W,
  // fighters start on the basement floor, either side of the stage
  spawn: [Math.round(700 * BASEMENT_S), Math.round(1000 * BASEMENT_S)],
  spawnFeet: FLOOR_TOP,
  // the fighter art has a few empty pixels under its feet; push it down so the feet sit on the painted floor
  spriteDrop: 6,
  platforms: PLATFORMS,
  platformIndex: { floor: 0, stairs: 1, deck: 2 },
  draw,
  music: "basement",
};
