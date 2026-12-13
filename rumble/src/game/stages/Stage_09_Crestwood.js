// Crestwood Studios: a recording room with a green wall, a drum kit, a mixing desk and a couch.
// The studio painting is drawn at its own scale (STUDIO_K, below), with the wood floor as the fighting floor.
// The studio's EXIT door on the left wall is drawn over with the barred door sprite. Shut, it is the broken picture (darkened);
// knocked through, that picture breaks into pieces (doorPieces.js), then the open picture shows. breakout.js changes the
// door's frame when a fighter is knocked through it.
import { STAGE_H, STAGE_W } from "../types";
import crestwoodBg from "../../assets/stages/crestwood-bg.webp";
import doorBroken from "../../assets/stages/crestwood-door-barred-broken.webp";
import doorOpen from "../../assets/stages/crestwood-door-barred-open.webp";
import { FLOOR_TOP, drawCrestPainting, paintLayout } from "./crestwoodPaint";
import { darkened, drawDoorPieces } from "../doorPieces";
import { drawDoorFx } from "../doorFx";

// the studio painting's scale. At the lot's 0.7 the studio door was 1.3 standing fighters tall and the props up to twice
// a fighter; at 0.55 the desk and drum kit still read too big beside the fighters, so the painting is scaled down a little
// more (the room fills the screen, so the fighters come out larger against the painted props).
export const STUDIO_K = 0.47;
const STUDIO = paintLayout(STUDIO_K);
// the room's width in world px (the painting's full width at this scale). The spawns and the studio props are fractions of it.
export const STUDIO_ROOM_W = STUDIO.W;
const PAINT_S = STUDIO.S;
const PAINT_X = STUDIO.X;
const PAINT_Y = STUDIO.Y;

// the studio door in the painting (outer frame, the base sits on the back wall at y 577)
const DOOR = { x: 75, y: 207, w: 153, h: 370 };
// the barred door sprite (864 x 1152): the door frame runs from y 51 (the lintel) to y 1103 (the sill), centred on x 432.
// It is scaled so that frame matches the studio door's height.
const SPRITE_W = 864;
const SPRITE_H = 1152;
const FRAME_CX = 432;
const FRAME_TOP = 51;
const FRAME_BOTTOM = 1103;
const FRAME_H = FRAME_BOTTOM - FRAME_TOP;
const DOOR_K = DOOR.h / FRAME_H;
const DOOR_LEFT = PAINT_X + (DOOR.x + DOOR.w / 2 - FRAME_CX * DOOR_K) * PAINT_S;
const DOOR_TOP = PAINT_Y + (DOOR.y + DOOR.h - FRAME_BOTTOM * DOOR_K) * PAINT_S;
const DOOR_W = SPRITE_W * DOOR_K * PAINT_S;
const DOOR_H = SPRITE_H * DOOR_K * PAINT_S;
// world x of the door's right edge: a fighter knocked past it is at the door
export const DOOR_EDGE_X = PAINT_X + (DOOR.x + DOOR.w) * PAINT_S;
// the break: the door sprite's box, and the point the pieces fly out from (the door's middle, a little above it)
export const CRESTWOOD_DOOR_BREAK = {
  rect: { x: DOOR_LEFT, y: DOOR_TOP, w: DOOR_W, h: DOOR_H },
  impact: { x: DOOR_LEFT + DOOR_W / 2, y: DOOR_TOP + DOOR_H * 0.45 },
};
// the door's state, read by the draw below and changed by breakout.js: 0 shut, 1 broken (the pieces fly), 2 open (open stays open for the round)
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
const doorBrokenImg = loadImage(doorBroken);
const doorOpenImg = loadImage(doorOpen);

function draw(ctx) {
  ctx.fillStyle = "#0a0806";
  ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
  if (bg.ready.ok) {
    // cropped at the couch: the painting ends on it, and the room's wall carries on past it (no mirrored repeat of the couch)
    drawCrestPainting(ctx, bg.img, { top: ["#050403", "#17120e"], bottom: "#0d0806" }, STUDIO, { mirror: false, wall: ["#1f1b13", "#080604"] });
  }
  const frame = crestwoodDoor.frame;
  // shut shows the broken picture; once it is open, the open picture. Between the two (frame 1) the pieces fly (doorPieces.js).
  const door = frame === 2 ? doorOpenImg : doorBrokenImg;
  if (frame !== 1 && door.ready.ok) {
    const src = darkened(door.img);
    if (src) {
      ctx.drawImage(src, DOOR_LEFT, DOOR_TOP, DOOR_W, DOOR_H);
    }
  }
  if (doorBrokenImg.ready.ok) {
    drawDoorPieces(ctx, darkened(doorBrokenImg.img));
  }
  // the smoke and sparks of a door that has just broken, over everything (as in Lefty's bar)
  drawDoorFx(ctx);
}

// the cropped room: the painting's left edge to the couch's wall (its right edge). The fight stays inside it, and the
// camera frames just this part, so the dark strip past the couch never shows.
const ROOM_L = STUDIO.X;
const ROOM_R = Math.round(STUDIO.X + STUDIO.W);

export const CRESTWOOD_STAGE = {
  id: "crestwood",
  name: "CRESTWOOD STUDIOS",
  worldW: ROOM_R,
  // the room's walls: the painting's edges, inset a little (fighters can't walk out past them)
  walls: { l: ROOM_L + 6, r: ROOM_R - 6 },
  cameraTop: Math.round(STUDIO.Y),
  cameraBottom: Math.round(STUDIO.Y + STUDIO.H) - 2,
  // fighters start on the wood floor, well apart from each other, inside the room (as fractions of the room's width)
  spawn: [Math.round(STUDIO_ROOM_W * 0.302), Math.round(STUDIO_ROOM_W * 0.764)],
  // the wood floor is a platform, so fighters land on it instead of falling through
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "crestwood",
};
