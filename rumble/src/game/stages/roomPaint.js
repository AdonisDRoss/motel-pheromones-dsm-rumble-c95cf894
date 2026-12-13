// Interior rooms (Lefty's inside, the pawn shop and the apartment above it) are drawn from one 1280 x 720 painting at a single
// scale, so the props match the fighters' size. The painting's anchor point, its floor, sits on the fighters' floor line. The strips
// either side and the bands above and below are dark, and the painting's edges fade into them.
// A room can be drawn at its own scale. The pawn level is drawn smaller than Lefty's, so its props sit at the right size beside the fighters.
import { STAGE_H, STAGE_W } from "../types";

export const ROOM_PAINT_W = 1280;
export const ROOM_PAINT_H = 720;
export const ROOM_FLOOR_TOP = STAGE_H - 80;
// the painting point that sits on the fighters' floor line (centre of the painting, at the floor)
const ANCHOR = { x: 640, y: 560 };

// a room: the painting at scale S, its anchor at the centre of the screen on the fighters' floor line. wide stretches the painting
// sideways (1 is the painting as drawn). Its props are placed by the same stretched x, so they stay on their painted spots.
export function makeRoom(S, wide = 1) {
  const SX = S * wide;
  return { S, SX, wide, X0: STAGE_W / 2 - ANCHOR.x * SX, Y0: ROOM_FLOOR_TOP - ANCHOR.y * S, W: ROOM_PAINT_W * SX, H: ROOM_PAINT_H * S };
}

// world px per painting px. 0.5 makes the doors about 1.1 standing fighters tall (0.68 made them 1.5), the same rule as the
// Crestwood studio. Props that live in the painting shrink with it; the people (the owner, the bar girl, the party goers) keep their size.
export const ROOM_S = 0.5;
export const ROOM = makeRoom(ROOM_S);
// the pawn level (the shop and the apartment above it) is drawn at 0.36: its counter, fridge and TVs read smaller beside the fighters
export const PAWN_ROOM_S = 0.36;
// the pawn level is drawn 1.4 times wider than its painting (about as wide as Lefty's inside), so the shop and the apartment have
// room for the fighters. This stands in until the wider art is made; the painting is stretched until then.
export const PAWN_ROOM_WIDE = 1.4;
export const PAWN_ROOM = makeRoom(PAWN_ROOM_S, PAWN_ROOM_WIDE);
// the painting's left and right edges fade into the dark ground over this many world px (see drawRoom)
export const ROOM_FADE = 36;
// the walls of a room: where the visible art starts and ends, past the fade, so no fighter can stand in the black
export function artWalls(room) {
  return { l: room.X0 + ROOM_FADE, r: room.X0 + room.W - ROOM_FADE };
}
// the apartment's walls are the art's edges (the apartment floor, and the breaks in it, stop at these too)
export const APARTMENT_WALLS = artWalls(PAWN_ROOM);
// the pawn level's floor: the painting's front floor (painting y 624) sits on the fighters' feet
export const PAWN_FLOOR_Y = roomPt(0, 624, PAWN_ROOM).y;
// the apartment's floor is lower (painting y 680), so the fighters stand in front of the TV stands rather than on them. The sprite has
// about 5 px of empty space under its feet, so the shoes are drawn about 15 painting px above this line: at about y 665, on the room's
// front edge (the dark frame starts at about y 664) and in front of the left stand's base (y 648)
export const APARTMENT_FLOOR_Y = roomPt(0, 680, PAWN_ROOM).y;
export const ROOM_X0 = ROOM.X0;
export const ROOM_Y0 = ROOM.Y0;
export const ROOM_W = ROOM.W;
export const ROOM_H = ROOM.H;

// world position of a painting point, in the given room (Lefty's by default)
export function roomPt(px, py, room = ROOM) {
  return { x: room.X0 + px * room.SX, y: room.Y0 + py * room.S };
}

// the painting, drawn over a dark ground; its left, right and top edges fade into the ground colour
export function drawRoom(ctx, img, ground, room = ROOM) {
  const { X0, Y0, W, H } = room;
  ctx.fillStyle = ground;
  ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
  ctx.drawImage(img, X0, Y0, W, H);
  const fade = (rx, ry, rw, rh, gx0, gy0, gx1, gy1) => {
    const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    g.addColorStop(0, ground);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };
  fade(X0, Y0, ROOM_FADE, H, X0, 0, X0 + ROOM_FADE, 0);
  fade(X0 + W - ROOM_FADE, Y0, ROOM_FADE, H, X0 + W, 0, X0 + W - ROOM_FADE, 0);
  fade(X0, Y0, W, 30, 0, Y0, 0, Y0 + 30);
}

// draws a piece of the painting again, over the characters that stand behind it (a counter front, say)
export function drawRoomPart(ctx, img, px, py, pw, ph, room = ROOM) {
  const p = roomPt(px, py, room);
  ctx.drawImage(img, px, py, pw, ph, p.x, p.y, pw * room.SX, ph * room.S);
}
