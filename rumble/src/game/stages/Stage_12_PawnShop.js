// The pawn shop: the sales counter with guitars and TVs on the walls. Stan the owner stands behind the counter.
import { STAGE_H, STAGE_W } from "../types";
import pawnBg from "../../assets/stages/pawn-shop-bg.webp";
import ownerArt from "../../assets/stages/owner-stan.webp";
import { ROOM_FLOOR_TOP, drawRoom, drawRoomPart, roomPt } from "./roomPaint";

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
// the sales counter in painting px: its top edge and the front
const COUNTER = { x: 510, y: 300, w: 280, h: 120 };
const OWNER_PT = { x: 650, y: 300 };

function draw(ctx) {
  if (!bg.ready.ok) {
    ctx.fillStyle = "#1a0f0a";
    ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
    return;
  }
  drawRoom(ctx, bg.img, "#1a0f0a");
  if (owner.ready.ok) {
    const p = roomPt(OWNER_PT.x, OWNER_PT.y);
    ctx.drawImage(owner.img, p.x - OWNER_W / 2, p.y - 30, OWNER_W, OWNER_H);
    drawRoomPart(ctx, bg.img, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h);
  }
}

export const PAWN_SHOP_STAGE = {
  id: "pawn-shop",
  name: "THE PAWN SHOP",
  worldW: STAGE_W,
  spawn: [220, STAGE_W - 264],
  platforms: [{ x: 0, y: ROOM_FLOOR_TOP, w: STAGE_W, h: STAGE_H - ROOM_FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "basement",
};
