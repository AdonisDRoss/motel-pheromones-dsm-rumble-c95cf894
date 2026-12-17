// The pawn shop: the sales counter with guitars and TVs on the walls. Stan the owner stands behind the counter.
import { STAGE_H, STAGE_W } from "../types";
import pawnBg from "../../assets/stages/pawn-shop-bg.webp";
import ownerArt from "../../assets/stages/owner-stan.webp";
import { PAWN_FLOOR_Y, PAWN_ROOM, artWalls, drawRoom, drawRoomPart, roomPt } from "./roomPaint";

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

// the owner: his sprite is 358 x 399, drawn 52 px tall (his head is about a third of the sprite). The room is drawn at about 170 painting px
// to the metre, so his head top (painting y 236, about 1.6 m above the floor) sits just under the fridge's top (y 215) and above the counter.
const OWNER_H = 52;
const OWNER_W = (358 / 399) * OWNER_H;
// the sales counter in painting px (the glass display counter in the middle of the room): its glass top is at y 375, its base at y 525.
// Stan stands behind the seam between the two cases, so his head and shoulders show above the glass. His bottom edge (painting y ~380) is
// under the glass, so the counter hides it.
const COUNTER = { x: 318, y: 375, w: 645, h: 150 };
const OWNER_PT = { x: 640, y: 236 };

function draw(ctx) {
  if (!bg.ready.ok) {
    ctx.fillStyle = "#1a0f0a";
    ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
    return;
  }
  drawRoom(ctx, bg.img, "#1a0f0a", PAWN_ROOM);
  if (owner.ready.ok) {
    const p = roomPt(OWNER_PT.x, OWNER_PT.y, PAWN_ROOM);
    ctx.drawImage(owner.img, p.x - OWNER_W / 2, p.y, OWNER_W, OWNER_H);
    drawRoomPart(ctx, bg.img, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h, PAWN_ROOM);
  }
}

// the counter's front, drawn again over whatever stands behind the counter (the fridge hazard's lower half, say)
export function drawPawnCounterFront(ctx) {
  if (bg.ready.ok) {
    drawRoomPart(ctx, bg.img, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h, PAWN_ROOM);
  }
}

// the shop's walls are where the visible art ends (past the dark fade at each side), so no fighter stands in the black
const PAWN_WALLS = artWalls(PAWN_ROOM);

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
