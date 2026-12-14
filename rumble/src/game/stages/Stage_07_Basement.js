// The Basement Party: a house-party basement with a stage, PA speakers and amps. Stairs at the far right
// climb to a backyard deck with a bonfire. The deck is a second walkable level.
import { STAGE_H, STAGE_W } from "../types";
import basementBg from "../../assets/stages/basement-bg.webp";
import { drawBasementCrowd } from "./basementCrowd";

// painting 2172 x 724. It is drawn at BASEMENT_K of the size that fills the screen width, so the whole level
// (painting and crowd) sits a little smaller next to the fighters. The painting is centred, and the gap at each side
// is the dark backdrop.
export const BASEMENT_K = 0.9;
export const BASEMENT_S = (STAGE_W / 2172) * BASEMENT_K;
const PAINT_W = 2172 * BASEMENT_S;
const PAINT_H = 724 * BASEMENT_S;
const PX0 = Math.round((STAGE_W - PAINT_W) / 2);
export const BASEMENT_W = STAGE_W;
// painting x to world x
const wx = (px) => Math.round(PX0 + px * BASEMENT_S);
const FLOOR_TOP = STAGE_H - 80;
export const BASEMENT_FLOOR_Y = FLOOR_TOP;
// the fighters stand on the painted floor at painting y 640 (the middle of the floor plane, not the back wall),
// so they read as standing on the ground
export const BASEMENT_BG_Y = FLOOR_TOP - 640 * BASEMENT_S;
// the yard deck's surface is at painting y 262, starting at painting x 1330
const DECK_TOP = Math.round(BASEMENT_BG_Y + 262 * BASEMENT_S);
const DECK_LEFT = wx(1330);
// a landing on the stairs (painting y 430) so the deck can be reached by a jump from the floor
const STAIR_Y = Math.round(BASEMENT_BG_Y + 430 * BASEMENT_S);
const STAIR_LEFT = wx(1420);
const STAIR_W = Math.round(110 * BASEMENT_S);

// the bonfire in the yard (painting x 1800), flaring up from the deck surface
export const BASEMENT_FIRE_X = wx(1800);
export const BASEMENT_FIRE_Y = DECK_TOP;
// the live PA cable on the floor in front of the stage (painting x 560 to 1040)
export const BASEMENT_ZAP = { x1: wx(560), x2: wx(1040), floorY: FLOOR_TOP };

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
  // the landing halfway up the stairs (pass-through: hold down to drop to the floor)
  { x: STAIR_LEFT, y: STAIR_Y, w: STAIR_W, h: 12, passThrough: true },
  // the backyard deck: fighters can fight up here (pass-through: hold down to drop to the floor)
  { x: DECK_LEFT, y: DECK_TOP, w: BASEMENT_W - DECK_LEFT, h: 16, passThrough: true },
];

// the DJ table: the crate stack and the wire basket in the painting (painting x 1668 to 1820, y 425 to 543). It is
// painted into the background, so it is drawn again after the crowd. The selfie girl stands behind it, and the table
// hides her from the waist down, including her cut-off legs.
const DJ_TABLE = { x0: 1668, y0: 425, x1: 1820, y1: 543 };

function draw(ctx) {
  ctx.fillStyle = "#0b0810";
  ctx.fillRect(-200, -200, BASEMENT_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  ctx.drawImage(bgImg, 0, 0, iw, 1, 0, 0, BASEMENT_W, BASEMENT_BG_Y + 1);
  ctx.drawImage(bgImg, 0, 0, iw, ih, PX0, BASEMENT_BG_Y, PAINT_W, PAINT_H);
  ctx.drawImage(bgImg, 0, ih - 1, iw, 1, 0, BASEMENT_BG_Y + PAINT_H - 1, BASEMENT_W, STAGE_H - (BASEMENT_BG_Y + PAINT_H) + 2);
  drawBasementCrowd(ctx, Date.now(), { floorY: FLOOR_TOP, deckY: DECK_TOP, k: BASEMENT_K, px0: PX0 });
  // the DJ table again, in front of the crowd (same painting pixels, so the only change is the figures behind it)
  const { x0, y0, x1, y1 } = DJ_TABLE;
  ctx.drawImage(bgImg, x0, y0, x1 - x0, y1 - y0, PX0 + x0 * BASEMENT_S, BASEMENT_BG_Y + y0 * BASEMENT_S, (x1 - x0) * BASEMENT_S, (y1 - y0) * BASEMENT_S);
}

export const BASEMENT_STAGE = {
  id: "basement",
  name: "BASEMENT PARTY",
  worldW: BASEMENT_W,
  // fighters start on the basement floor, either side of the stage
  spawn: [wx(700), wx(1000)],
  spawnFeet: FLOOR_TOP,
  // the fighter art has a few empty pixels under its feet; push it down so the feet sit on the painted floor
  spriteDrop: 6,
  platforms: PLATFORMS,
  platformIndex: { floor: 0, stairs: 1, deck: 2 },
  draw,
  music: "basement",
};
