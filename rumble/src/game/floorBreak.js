// The pawn shop's floor break. A fighter knocked up into the shop's ceiling goes up through the apartment floor above it, and
// the floor stays broken for the rest of the round: a hole in the apartment floor. Sludge that drips through a hole pools on the
// shop floor instead of the apartment's (barHazards.js).
import { APARTMENT_FLOOR_Y, APARTMENT_WALLS, PAWN_ROOM_S, ROOM_S } from "./stages/roomPaint";
import floorBreak0 from "../assets/stages/floor-break-0.webp";
import floorBreak1 from "../assets/stages/floor-break-1.webp";
import floorBreak2 from "../assets/stages/floor-break-2.webp";
import floorBreak3 from "../assets/stages/floor-break-3.webp";

// the hole is drawn at the floor line, 140 px wide (the sprite is 214 x 201)
// the hole is drawn at the pawn level's room scale (its art is the same, the room is drawn smaller)
const HOLE_SCALE = PAWN_ROOM_S / ROOM_S;
const HOLE_W = 140 * HOLE_SCALE;
const HOLE_H = HOLE_W * (201 / 214);
// a drip within this many px of a hole's centre comes down through it
const HOLE_HALF = 50 * HOLE_SCALE;
// frames per crack frame: 0 to 2 are the crack and the bursts, 3 is the settled hole with its smoke
const FRAME_FRAMES = 6;
const HOLE_MAX_T = FRAME_FRAMES * 3;

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
const FRAMES = [floorBreak0, floorBreak1, floorBreak2, floorBreak3].map(load);
const ready = (im) => im && im.complete && im.naturalWidth;

// the breaks in the apartment floor: x is the centre of each one, t the frames since it broke
let holes = [];

// a break happens only over the apartment floor, between its walls, and the whole hole is kept between them
export function inFloorSpan(x) {
  return x >= APARTMENT_WALLS.l && x <= APARTMENT_WALLS.r;
}

export function breakFloorAt(x) {
  const half = HOLE_W / 2;
  const cx = Math.max(APARTMENT_WALLS.l + half, Math.min(APARTMENT_WALLS.r - half, x));
  holes.push({ x: cx, t: 0 });
}

// the hole a drip or a fighter at x is over, or null
export function holeAt(x) {
  return holes.find((h) => Math.abs(x - h.x) <= HOLE_HALF) ?? null;
}

export function tickHoles() {
  for (const h of holes) {
    h.t = Math.min(h.t + 1, HOLE_MAX_T);
  }
}

// a new round starts with the floor whole
export function resetHoles() {
  holes = [];
}

export function drawHoles(ctx) {
  for (const h of holes) {
    const im = FRAMES[Math.min(3, Math.floor(h.t / FRAME_FRAMES))];
    if (!ready(im)) {
      continue;
    }
    ctx.drawImage(im, h.x - HOLE_W / 2, APARTMENT_FLOOR_Y + 4 - HOLE_H, HOLE_W, HOLE_H);
  }
}
