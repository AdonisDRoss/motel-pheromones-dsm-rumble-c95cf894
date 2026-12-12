// Party-goers for the basement background. They sit behind the fighters, so they're dimmed.
//  - a guy throwing up in the corner by the cups table
//  - three people with red cups, cheering, in front of the stage
//  - a headbanger near the stage
//  - a couple smoking at the yard rail on the deck (the smoke is drawn in code from the man's mouth)
// Each sheet is four equal frames, 128 px tall, feet on row 124.
import vomitArt from "../../assets/stages/crowd-vomit.webp";
import cupsArt from "../../assets/stages/crowd-cups.webp";
import headArt from "../../assets/stages/crowd-headbanger.webp";
import smokersArt from "../../assets/stages/crowd-smokers.webp";

const FRAMES = 4;
const FRAME_MS = 140;
const FEET_ROW = 124;
const SHEET_H = 128;

const loadImg = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const img = new Image();
  img.src = src;
  return img;
};
const SHEETS = {
  vomit: loadImg(vomitArt),
  cups: loadImg(cupsArt),
  head: loadImg(headArt),
  smokers: loadImg(smokersArt),
};

// the man's mouth in the smoker sheet, in sheet pixels (cell local)
const SMOKE_MOUTH = { x: 25, y: 36 };

function drawSheet(ctx, img, frame, x, feetY) {
  if (!img || !img.complete || !img.naturalWidth) {
    return;
  }
  const cw = img.naturalWidth / FRAMES;
  ctx.drawImage(img, frame * cw, 0, cw, img.naturalHeight, x, feetY - FEET_ROW, cw, SHEET_H);
}

function drawSmoke(ctx, ox, oy, now) {
  const PUFFS = 5;
  const PERIOD = 2400;
  ctx.save();
  ctx.fillStyle = "#cfd0d8";
  for (let i = 0; i < PUFFS; i++) {
    const p = (now / PERIOD + i / PUFFS) % 1;
    const x = ox + p * 14 + Math.sin(p * 5 + i) * 3;
    const y = oy - p * 46;
    const r = 2.5 + p * 7;
    ctx.globalAlpha = (1 - p) * 0.3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// layout: { floorY, deckY } from Stage_07_Basement (world coordinates)
export function drawBasementCrowd(ctx, now, layout) {
  const frame = Math.floor(now / FRAME_MS) % FRAMES;
  const frameSmokers = Math.floor(now / 220) % FRAMES; // the couple move a little slower
  ctx.save();
  if ("filter" in ctx) {
    ctx.filter = "brightness(0.72)";
  }
  ctx.globalAlpha = 0.92;
  drawSheet(ctx, SHEETS.vomit, frame, 40, layout.floorY - 16);
  drawSheet(ctx, SHEETS.cups, frame, 470, layout.floorY - 14);
  drawSheet(ctx, SHEETS.head, frame, 215, layout.floorY - 14);
  drawSheet(ctx, SHEETS.smokers, frameSmokers, 700, layout.deckY + 2);
  ctx.restore();
  // the smoke is drawn at full strength in code, so the man's puffs stay visible
  const smokerX = 700;
  const smokerFeet = layout.deckY + 2;
  drawSmoke(ctx, smokerX + SMOKE_MOUTH.x, smokerFeet - FEET_ROW + SMOKE_MOUTH.y, now);
}
