// Interior rooms (Lefty's inside, the pawn shop) are drawn from one 1280 x 720 painting at a single scale, so the
// props and the people in it match the fighters' size (the same rule as the other stages). The painting's anchor
// point, its floor, sits on the fighters' floor line. The strips either side and the bands above and below are dark,
// and the painting's edges fade into them.
import { STAGE_H, STAGE_W } from "../types";

export const ROOM_PAINT_W = 1280;
export const ROOM_PAINT_H = 720;
export const ROOM_FLOOR_TOP = STAGE_H - 80;
// the pawn level's floor line (the shop and the apartment above it): lower than the painting's anchor, so the fighters' feet and
// the puddles sit on the floor in front of the furniture, which is painted up against the anchor line
export const PAWN_FLOOR_Y = STAGE_H - 48;
// world px per painting px. 0.5 makes the doors about 1.1 standing fighters tall (0.68 made them 1.5), the same rule as the
// Crestwood studio. Props that live in the painting shrink with it; the people (the owner, the bar girl, the party goers) keep their size.
export const ROOM_S = 0.5;
// the painting point that sits on the fighters' floor line (centre of the painting, at the floor)
const ANCHOR = { x: 640, y: 560 };
export const ROOM_X0 = STAGE_W / 2 - ANCHOR.x * ROOM_S;
export const ROOM_Y0 = ROOM_FLOOR_TOP - ANCHOR.y * ROOM_S;
export const ROOM_W = ROOM_PAINT_W * ROOM_S;
export const ROOM_H = ROOM_PAINT_H * ROOM_S;

// world position of a painting point
export function roomPt(px, py) {
  return { x: ROOM_X0 + px * ROOM_S, y: ROOM_Y0 + py * ROOM_S };
}

// the painting, drawn over a dark ground; its left, right and top edges fade into the ground colour
export function drawRoom(ctx, img, ground) {
  ctx.fillStyle = ground;
  ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
  ctx.drawImage(img, ROOM_X0, ROOM_Y0, ROOM_W, ROOM_H);
  const fade = (rx, ry, rw, rh, gx0, gy0, gx1, gy1) => {
    const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    g.addColorStop(0, ground);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };
  fade(ROOM_X0, ROOM_Y0, 36, ROOM_H, ROOM_X0, 0, ROOM_X0 + 36, 0);
  fade(ROOM_X0 + ROOM_W - 36, ROOM_Y0, 36, ROOM_H, ROOM_X0 + ROOM_W, 0, ROOM_X0 + ROOM_W - 36, 0);
  fade(ROOM_X0, ROOM_Y0, ROOM_W, 30, 0, ROOM_Y0, 0, ROOM_Y0 + 30);
}

// draws a piece of the painting again, over the characters that stand behind it (a counter front, say)
export function drawRoomPart(ctx, img, px, py, pw, ph) {
  const p = roomPt(px, py);
  ctx.drawImage(img, px, py, pw, ph, p.x, p.y, pw * ROOM_S, ph * ROOM_S);
}
