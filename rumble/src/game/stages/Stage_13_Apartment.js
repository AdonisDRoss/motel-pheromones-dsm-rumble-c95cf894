// The apartment above the pawn shop: a wood-panelled living room with a couch, two TVs, a kitchen counter and a window at night.
// It is the upper half of the pawn shop level, not a stage of its own. The floor has a gap in it, open all match, where a trampoline
// in the shop throws fighters up (floorBreak.js). The sludge drips from the beams fall here. The two TVs blink white.
import { STAGE_H, STAGE_W } from "../types";
import apartmentBg from "../../assets/stages/apartment-bg.webp";
import { APARTMENT_FLOOR_Y, APARTMENT_ROOM, APARTMENT_WALLS, drawRoom, roomPt } from "./roomPaint";
import { OPENING_W, OPENING_X, drawApartmentOpening } from "../floorBreak";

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

// the two TVs' screens, in picture px (the apartment is the picture's top 500 rows), as four corners each: top-left, top-right,
// bottom-right, bottom-left. The screens are seen straight on, so they are rectangles.
const TV_SCREENS = [
  [[593, 277], [648, 277], [648, 325], [593, 325]], // the TV on the cabinet by the couch
  [[1200, 272], [1265, 272], [1265, 325], [1200, 325]], // the TV on the stand by the kitchen
];

// the open floor between the two TVs' furniture, in world px. The sludge drips fall here and its puddles stay here, so none lands on
// a TV's stand. The left TV's cabinet ends at picture x 690; the right TV's stand starts at picture x 1180.
export const APARTMENT_FLOOR_SPAN = { lo: roomPt(690, 0, APARTMENT_ROOM).x, hi: roomPt(1180, 0, APARTMENT_ROOM).x };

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
  drawRoom(ctx, white && blinkCopy ? blinkCopy : bg.img, "#1a0f0a", APARTMENT_ROOM);
  drawApartmentOpening(ctx);
}

export const APARTMENT_STAGE = {
  id: "apartment",
  name: "THE APARTMENT",
  worldW: STAGE_W,
  // the left fighter starts on the open floor beside the left TV, not on its cabinet
  walls: APARTMENT_WALLS,
  // the right fighter starts just past the kitchen TV's stand (picture x 1306, by the door)
  spawn: [APARTMENT_FLOOR_SPAN.lo + 12, roomPt(1306, 0, APARTMENT_ROOM).x],
  // the floor is split around the gap: a fighter who comes down beside it lands on a side, and one who falls into it drops through
  platforms: [
    { x: 0, y: APARTMENT_FLOOR_Y, w: OPENING_X - OPENING_W / 2, h: STAGE_H - APARTMENT_FLOOR_Y, passThrough: false },
    { x: OPENING_X + OPENING_W / 2, y: APARTMENT_FLOOR_Y, w: STAGE_W - (OPENING_X + OPENING_W / 2), h: STAGE_H - APARTMENT_FLOOR_Y, passThrough: false },
  ],
  spawnFeet: APARTMENT_FLOOR_Y,
  platformIndex: { floor: 0 },
  draw,
  music: "pawnApartment",
};
