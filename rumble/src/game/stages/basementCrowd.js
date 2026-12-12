// Party-goers for the basement background. They sit behind the fighters, so they're dimmed.
//  - a back row of smaller, darker people along the back wall (drawn first, so the front crowd overlaps them)
//  - a guy throwing up in the corner by the cups table (slowed down so the puke reads)
//  - three people with red cups, cheering, in front of the stage
//  - a headbanger near the stage
//  - a couple smoking at the yard rail on the deck (the smoke is drawn in code from the man's mouth)
// Each sheet is four equal frames, 128 px tall, feet on row 124.
import vomitArt from "../../assets/stages/crowd-vomit.webp";
import cupsArt from "../../assets/stages/crowd-cups.webp";
import headArt from "../../assets/stages/crowd-headbanger.webp";
import smokersArt from "../../assets/stages/crowd-smokers.webp";
import dancersArt from "../../assets/stages/crowd-dancers.webp";
import passedArt from "../../assets/stages/crowd-passed.webp";
import selfieArt from "../../assets/stages/crowd-selfie.webp";

const FRAMES = 4;
const FEET_ROW = 124;
const SHEET_H = 128;
// ms per animation frame for each sheet (the puke is slow on purpose)
const FRAME_MS = { vomit: 320, cups: 140, head: 140, smokers: 220, dancers: 200, passed: 260, selfie: 300 };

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
  dancers: loadImg(dancersArt),
  passed: loadImg(passedArt),
  selfie: loadImg(selfieArt),
};

// the man's mouth in the smoker sheet, in sheet pixels (cell local)
const SMOKE_MOUTH = { x: 25, y: 36 };

// back-row party-goers: smaller and darker, standing at the back wall
const BACK_ROW = [
  { sheet: "cups", x: 300, lift: 34, scale: 0.6, phase: 500 },
  { sheet: "head", x: 700, lift: 34, scale: 0.52, phase: 900 },
  { sheet: "cups", x: 60, lift: 40, scale: 0.5, phase: 1300 },
  { sheet: "dancers", x: 560, lift: 34, scale: 0.5, phase: 700 },
  { sheet: "passed", x: 930, lift: 34, scale: 0.5, phase: 200 },
];

// the selfie girl stands behind the DJ booth: the booth covers her hips and legs, which her sprite cuts off
const SELFIE_LEFT = 836;

function frameAt(now, sheet, phase = 0) {
  return Math.floor((now + phase) / FRAME_MS[sheet]) % FRAMES;
}

function drawSheet(ctx, img, frame, x, feetY, scale = 1) {
  if (!img || !img.complete || !img.naturalWidth) {
    return;
  }
  const cw = img.naturalWidth / FRAMES;
  ctx.drawImage(img, frame * cw, 0, cw, img.naturalHeight, x, feetY - FEET_ROW * scale, cw * scale, SHEET_H * scale);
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
  ctx.save();
  if ("filter" in ctx) {
    ctx.filter = "brightness(0.5)";
  }
  ctx.globalAlpha = 0.85;
  for (const b of BACK_ROW) {
    drawSheet(ctx, SHEETS[b.sheet], frameAt(now, b.sheet, b.phase), b.x, layout.floorY - b.lift, b.scale);
  }
  ctx.restore();

  ctx.save();
  if ("filter" in ctx) {
    ctx.filter = "brightness(0.72)";
  }
  ctx.globalAlpha = 0.92;
  drawSheet(ctx, SHEETS.vomit, frameAt(now, "vomit"), 40, layout.floorY - 16);
  drawSheet(ctx, SHEETS.cups, frameAt(now, "cups"), 470, layout.floorY - 14);
  drawSheet(ctx, SHEETS.head, frameAt(now, "head"), 215, layout.floorY - 14, 0.8);
  drawSheet(ctx, SHEETS.smokers, frameAt(now, "smokers"), 700, layout.deckY + 2);
  drawSheet(ctx, SHEETS.selfie, frameAt(now, "selfie"), SELFIE_LEFT, layout.floorY - 14);
  ctx.restore();
  // the smoke is drawn at full strength in code, so the man's puffs stay visible
  const smokerX = 700;
  const smokerFeet = layout.deckY + 2;
  drawSmoke(ctx, smokerX + SMOKE_MOUTH.x, smokerFeet - FEET_ROW + SMOKE_MOUTH.y, now);
}
