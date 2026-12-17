// The gap between the pawn shop and the apartment above it. The apartment floor has a gap at a fixed place, open for every match.
// A trampoline on the shop floor under it throws a fighter up through the shop's ceiling into the apartment, kicked toward the room's
// middle so they come down on the apartment floor beside the gap. A fighter who falls down the gap lands back on the shop floor.
// Sludge that drips through the gap pools on the shop floor instead of the apartment's (barHazards.js).
import { APARTMENT_FLOOR_Y, APARTMENT_ROOM, PAWN_FLOOR_Y, PAWN_ROOM, roomPt } from "./stages/roomPaint";

// the gap: its centre (world px) and its width. The shop's painting and the apartment's share the same x, so one centre serves both.
export const OPENING_X = roomPt(330, 0, APARTMENT_ROOM).x;
export const OPENING_W = 80;
const OPENING_HALF = OPENING_W / 2;
// the apartment floor's wood band above the slab, world px (picture rows 400 to 425)
const WOOD_H = 14;
// a drip or a fighter's centre within this many px of the gap's centre is over it
const HOLE_TOL = OPENING_HALF + 4;

// the trampoline, on the shop floor under the gap
export const TRAMP_X = OPENING_X;
export const TRAMP_W = 64;
// the launch, in px per frame (up is negative). TRAMP_VY clears the shop's ceiling. TRAMP_KICK carries the fighter sideways, so by the
// time they come down on the apartment floor they are past the gap's edge.
export const TRAMP_VY = -17;
export const TRAMP_KICK = 1.8;

// a fighter whose centre is on the mat
export function onTrampoline(f) {
  return Math.abs(f.x + f.w / 2 - TRAMP_X) <= TRAMP_W / 2;
}

// whether the gap is over x (a drip's or a fighter's centre)
export function holeAt(x) {
  return Math.abs(x - OPENING_X) <= HOLE_TOL;
}

// a fighter rising through the shop's ceiling counts as over the gap with a little room either side, so one who drifts sideways still goes up
export function overOpening(x) {
  return Math.abs(x - OPENING_X) <= OPENING_HALF + 12;
}

// the apartment floor's gap: dark, with a wood lip on each side (the floor is split around it in Stage_13)
export function drawApartmentOpening(ctx) {
  const x0 = OPENING_X - OPENING_HALF;
  const y0 = APARTMENT_FLOOR_Y - WOOD_H;
  ctx.fillStyle = "#0b0605";
  ctx.fillRect(x0, y0, OPENING_W, WOOD_H + 8);
  ctx.fillStyle = "#6b4226";
  ctx.fillRect(x0, y0, 3, WOOD_H);
  ctx.fillRect(x0 + OPENING_W - 3, y0, 3, WOOD_H);
}

// the same gap in the shop's ceiling (the bottom edge of the slab in the shop's painting)
export function drawShopCeilingOpening(ctx) {
  const y = roomPt(0, 0, PAWN_ROOM).y;
  ctx.fillStyle = "#0b0605";
  ctx.fillRect(OPENING_X - OPENING_HALF, y, OPENING_W, 8);
}

// the trampoline: a red mat on springs and legs, on the shop floor. The mat's top surface is the floor line, where a fighter's feet stand.
export function drawPawnTrampoline(ctx) {
  const x0 = TRAMP_X - TRAMP_W / 2;
  const top = PAWN_FLOOR_Y;
  ctx.fillStyle = "#4a4a52";
  ctx.fillRect(x0 + 6, top + 7, 4, 10);
  ctx.fillRect(x0 + TRAMP_W - 10, top + 7, 4, 10);
  ctx.strokeStyle = "#c8c8d0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const x = x0 + 8 + (i * (TRAMP_W - 16)) / 8;
    const y = top + (i % 2 ? 12 : 7);
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
  ctx.fillStyle = "#d2402f";
  ctx.fillRect(x0, top, TRAMP_W, 5);
  ctx.fillStyle = "#3a0d08";
  ctx.fillRect(x0, top + 5, TRAMP_W, 2);
}
