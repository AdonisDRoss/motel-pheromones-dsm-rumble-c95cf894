// The apartment above the pawn shop: a wood-panelled office with a desk, a lamp and a phone, and a rain-streaked window over the street.
// The sludge and the sword hazards are placed here (see barHazards.js, the "apartment" room).
import { STAGE_H, STAGE_W } from "../types";
import apartmentBg from "../../assets/stages/apartment-bg.webp";
import { ROOM_FLOOR_TOP, drawRoom } from "./roomPaint";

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
const bg = loadImage(apartmentBg);

function draw(ctx) {
  if (!bg.ready.ok) {
    ctx.fillStyle = "#1a0f0a";
    ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
    return;
  }
  drawRoom(ctx, bg.img, "#1a0f0a");
}

export const APARTMENT_STAGE = {
  id: "apartment",
  name: "THE APARTMENT",
  worldW: STAGE_W,
  spawn: [220, STAGE_W - 264],
  platforms: [{ x: 0, y: ROOM_FLOOR_TOP, w: STAGE_W, h: STAGE_H - ROOM_FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "basement",
};
