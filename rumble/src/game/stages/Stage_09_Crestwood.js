// Crestwood Studios: a recording room with a green wall, a drum kit, a mixing desk and a couch.
// The studio painting is drawn at its own scale (STUDIO_K, below), with the wood floor as the fighting floor.
// The studio's EXIT door on the left wall is drawn over with the door sprite: shut, cracked, then open
// (crestwood-door-0/1/2). breakout.js changes the door's frame when a fighter is knocked through it.
import { STAGE_H, STAGE_W } from "../types";
import crestwoodBg from "../../assets/stages/crestwood-bg.webp";
import doorClosed from "../../assets/stages/crestwood-door-0.webp";
import doorCracked from "../../assets/stages/crestwood-door-1.webp";
import doorOpen from "../../assets/stages/crestwood-door-2.webp";
import { FLOOR_TOP, drawCrestPainting, paintLayout } from "./crestwoodPaint";

// the studio painting's scale. At the lot's 0.7 the studio door was 1.3 standing fighters tall and the props up to twice
// a fighter; at 0.55 the door is about one standing fighter (124 px), so the room reads at the fighters' size.
export const STUDIO_K = 0.55;
const STUDIO = paintLayout(STUDIO_K);
const PAINT_S = STUDIO.S;
const PAINT_X = STUDIO.X;
const PAINT_Y = STUDIO.Y;

// the studio door in the painting (outer frame, the base sits on the back wall at y 577)
const DOOR = { x: 75, y: 207, w: 153, h: 370 };
// the door sprite (296 x 584): the door frame is 520 px tall from the lintel (local y 47) to the sill (local y 566),
// centred on local x 147.5. The sign sits above the lintel. It is scaled so that frame matches the studio door's height.
const SPRITE_W = 296;
const SPRITE_H = 584;
const FRAME_CX = 147.5;
const FRAME_BOTTOM = 566;
const FRAME_H = 520;
const DOOR_K = DOOR.h / FRAME_H;
const DOOR_LEFT = PAINT_X + (DOOR.x + DOOR.w / 2 - FRAME_CX * DOOR_K) * PAINT_S;
const DOOR_TOP = PAINT_Y + (DOOR.y + DOOR.h - FRAME_BOTTOM * DOOR_K) * PAINT_S;
const DOOR_W = SPRITE_W * DOOR_K * PAINT_S;
const DOOR_H = SPRITE_H * DOOR_K * PAINT_S;
// world x of the door's right edge: a fighter knocked past it is at the door
export const DOOR_EDGE_X = PAINT_X + (DOOR.x + DOOR.w) * PAINT_S;
// the door's state, read by the draw below and changed by breakout.js: 0 closed, 1 cracked, 2 open (open stays open for the round)
export const crestwoodDoor = { frame: 0 };

function loadImage(src) {
  const img = typeof Image !== "undefined" ? new Image() : null;
  const ready = { ok: false };
  if (img) {
    img.onload = () => {
      ready.ok = true;
    };
    img.src = src;
  }
  return { img, ready };
}

const bg = loadImage(crestwoodBg);
const doorImgs = [loadImage(doorClosed), loadImage(doorCracked), loadImage(doorOpen)];

function draw(ctx) {
  ctx.fillStyle = "#0a0806";
  ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
  if (bg.ready.ok) {
    drawCrestPainting(ctx, bg.img, { top: ["#050403", "#17120e"], bottom: "#0d0806" }, STUDIO);
  }
  const door = doorImgs[crestwoodDoor.frame];
  if (door.ready.ok) {
    ctx.drawImage(door.img, DOOR_LEFT, DOOR_TOP, DOOR_W, DOOR_H);
  }
}

export const CRESTWOOD_STAGE = {
  id: "crestwood",
  name: "CRESTWOOD STUDIOS",
  worldW: STAGE_W,
  // fighters start on the wood floor, well apart from each other
  spawn: [220, STAGE_W - 264],
  // the wood floor is a platform, so fighters land on it instead of falling through
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "crestwood",
};
