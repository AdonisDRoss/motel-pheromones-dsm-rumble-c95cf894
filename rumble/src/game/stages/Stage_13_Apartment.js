// The apartment above the pawn shop: a wood-panelled living room with a couch, two TVs, a kitchen counter and a window at night.
// It is the upper half of the pawn shop level, not a stage of its own: a knock up into the shop's ceiling breaks this floor
// (floorBreak.js), and the sludge drips from the beams fall here. The two TVs show static.
import { STAGE_H, STAGE_W } from "../types";
import apartmentBg from "../../assets/stages/apartment-bg.webp";
import { PAWN_FLOOR_Y, ROOM_S, drawRoom, roomPt } from "./roomPaint";
import { drawHoles } from "../floorBreak";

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

// the two TVs' screens, in painting px: static fills each one and is drawn again every frame
const TV_SCREENS = [
  { x: 108, y: 424, w: 92, h: 116 }, // the TV on the cabinet by the couch
  { x: 930, y: 364, w: 84, h: 92 }, // the TV on the cabinet by the kitchen
];
const STATIC_SPECKS = 140; // grains of static per screen per frame

function drawStatic(ctx) {
  for (const s of TV_SCREENS) {
    const p = roomPt(s.x, s.y);
    const w = s.w * ROOM_S;
    const h = s.h * ROOM_S;
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, w, h);
    ctx.clip();
    ctx.fillStyle = "#1c2220";
    ctx.fillRect(p.x, p.y, w, h);
    for (let i = 0; i < STATIC_SPECKS; i++) {
      const v = 60 + Math.floor(Math.random() * 180);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(p.x + Math.random() * w, p.y + Math.random() * h, 2, 2);
    }
    ctx.restore();
  }
}

function draw(ctx) {
  if (!bg.ready.ok) {
    ctx.fillStyle = "#1a0f0a";
    ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
    return;
  }
  drawRoom(ctx, bg.img, "#1a0f0a");
  drawStatic(ctx);
  drawHoles(ctx);
}

export const APARTMENT_STAGE = {
  id: "apartment",
  name: "THE APARTMENT",
  worldW: STAGE_W,
  spawn: [220, STAGE_W - 264],
  platforms: [{ x: 0, y: PAWN_FLOOR_Y, w: STAGE_W, h: STAGE_H - PAWN_FLOOR_Y, passThrough: false }],
  spawnFeet: PAWN_FLOOR_Y,
  platformIndex: { floor: 0 },
  draw,
  music: "basement",
};
