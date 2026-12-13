// The apartment above the pawn shop: a wood-panelled living room with a couch, two TVs, a kitchen counter and a window at night.
// It is the upper half of the pawn shop level, not a stage of its own: a knock up into the shop's ceiling breaks this floor
// (floorBreak.js), and the sludge drips from the beams fall here. The two TVs blink white.
import { STAGE_H, STAGE_W } from "../types";
import apartmentBg from "../../assets/stages/apartment-bg.webp";
import { PAWN_FLOOR_Y, PAWN_ROOM, drawRoom, roomPt } from "./roomPaint";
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

// the two TVs' screens, in painting px, as four corners each (top-left, top-right, bottom-right, bottom-left): the TVs are seen at an angle
const TV_SCREENS = [
  [[169.7, 430.8], [205.8, 422.5], [205.8, 500], [169.7, 515]], // the TV on the cabinet by the couch
  [[925.5, 372], [958.5, 374.7], [958.3, 428], [925.5, 424.7]], // the TV on the cabinet by the kitchen
];

// the open floor between the two TVs' furniture, in world px. The sludge drips fall here and its puddles stay here, so none lands on
// a TV's stand. The left TV's cabinet ends at painting x 222; the right TV's stand starts at painting x 898.
export const APARTMENT_FLOOR_SPAN = { lo: roomPt(222, 0, PAWN_ROOM).x, hi: roomPt(898, 0, PAWN_ROOM).x };

// the apartment's walls are the painted room's walls (painting x 36 and 1242), inset a little; the fighters stay between them
const APARTMENT_WALLS = { l: roomPt(36, 0, PAWN_ROOM).x + 4, r: roomPt(1242, 0, PAWN_ROOM).x - 4 };

// the TVs blink: their screens go white for TV_BLINK frames, then back to the painting's own colour, and so on. Fast, like a set about
// to short out. The white comes from a copy of the painting made once with the screens filled in code; the blink only picks which copy to draw.
const TV_BLINK = 4;
const TV_WHITE = "#f4f1e8";
let blinkCopy = null; // the painting with both screens white, built on the first frame the painting is loaded
let tvFrame = 0;

function buildBlinkCopy() {
  if (typeof document === "undefined" || !bg.ready.ok) {
    return null;
  }
  const w = bg.img.naturalWidth || bg.img.width;
  const h = bg.img.naturalHeight || bg.img.height;
  const copy = document.createElement("canvas");
  copy.width = w;
  copy.height = h;
  const c = copy.getContext("2d");
  c.drawImage(bg.img, 0, 0);
  c.fillStyle = TV_WHITE;
  for (const quad of TV_SCREENS) {
    c.beginPath();
    quad.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
    c.closePath();
    c.fill();
  }
  return copy;
}

function draw(ctx) {
  if (!bg.ready.ok) {
    ctx.fillStyle = "#1a0f0a";
    ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
    return;
  }
  if (!blinkCopy) {
    blinkCopy = buildBlinkCopy();
  }
  tvFrame++;
  const white = Math.floor(tvFrame / TV_BLINK) % 2 === 0;
  drawRoom(ctx, white && blinkCopy ? blinkCopy : bg.img, "#1a0f0a", PAWN_ROOM);
  drawHoles(ctx);
}

export const APARTMENT_STAGE = {
  id: "apartment",
  name: "THE APARTMENT",
  worldW: STAGE_W,
  // the left fighter starts on the open floor beside the left TV, not on its cabinet
  walls: APARTMENT_WALLS,
  // the right fighter starts just past the kitchen TV's stand (painting x 1030)
  spawn: [APARTMENT_FLOOR_SPAN.lo + 12, roomPt(1030, 0, PAWN_ROOM).x + 6],
  platforms: [{ x: 0, y: PAWN_FLOOR_Y, w: STAGE_W, h: STAGE_H - PAWN_FLOOR_Y, passThrough: false }],
  spawnFeet: PAWN_FLOOR_Y,
  platformIndex: { floor: 0 },
  draw,
  music: "basement",
};
