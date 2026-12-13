// The pawn shop: the sales counter with guitars and TVs on the walls. Stan the owner stands behind the counter.
import { STAGE_H, STAGE_W } from "../types";
import pawnBg from "../../assets/stages/pawn-shop-bg.webp";
import ownerArt from "../../assets/stages/owner-stan.webp";
import { PAWN_FLOOR_Y, PAWN_ROOM, drawRoom, drawRoomPart, roomPt } from "./roomPaint";

const loadImage = (src) => {
  const img = typeof Image !== "undefined" ? new Image() : null;
  const ready = { ok: false };
  if (img) {
    img.onload = () => {
      ready.ok = true;
    };
    img.src = src;
  }
  return { img, ready };
};
const bg = loadImage(pawnBg);
const owner = loadImage(ownerArt);

// the owner: his sprite is 358 x 399, drawn 57 px tall (his head is about a third of the sprite)
const OWNER_H = 57;
const OWNER_W = (358 / 399) * OWNER_H;
// the sales counter in painting px (the glass display counter in the middle of the room): its glass top is at y 375, its base at y 525.
// Stan stands behind the seam between the two cases, so his head and shoulders show above the glass.
const COUNTER = { x: 318, y: 375, w: 645, h: 150 };
const OWNER_PT = { x: 640, y: 375 };

function draw(ctx) {
  if (!bg.ready.ok) {
    ctx.fillStyle = "#1a0f0a";
    ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
    return;
  }
  drawRoom(ctx, bg.img, "#1a0f0a", PAWN_ROOM);
  if (owner.ready.ok) {
    const p = roomPt(OWNER_PT.x, OWNER_PT.y, PAWN_ROOM);
    ctx.drawImage(owner.img, p.x - OWNER_W / 2, p.y - 30, OWNER_W, OWNER_H);
    drawRoomPart(ctx, bg.img, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h, PAWN_ROOM);
  }
}

// the counter's front, drawn again over whatever stands behind the counter (the fridge hazard's lower half, say)
export function drawPawnCounterFront(ctx) {
  if (bg.ready.ok) {
    drawRoomPart(ctx, bg.img, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h, PAWN_ROOM);
  }
}

// the shop's walls are the painting's edges (inset a little); the fighters stay between them
const PAWN_WALLS = { l: PAWN_ROOM.X0 + 6, r: PAWN_ROOM.X0 + PAWN_ROOM.W - 6 };

export const PAWN_SHOP_STAGE = {
  id: "pawn-shop",
  name: "THE PAWN SHOP",
  worldW: STAGE_W,
  walls: PAWN_WALLS,
  spawn: [PAWN_WALLS.l + 24, PAWN_WALLS.r - 96],
  platforms: [{ x: 0, y: PAWN_FLOOR_Y, w: STAGE_W, h: STAGE_H - PAWN_FLOOR_Y, passThrough: false }],
  spawnFeet: PAWN_FLOOR_Y,
  platformIndex: { floor: 0 },
  draw,
  music: "pawnApartment",
};
