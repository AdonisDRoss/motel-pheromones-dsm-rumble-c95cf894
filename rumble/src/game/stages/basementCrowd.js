// Party-goers for the basement background. Everyone is drawn at the same figure height (about 96 px, the
// headbanger's size), so the crowd reads as one group. The back row is dimmed and stands further back,
// so it reads as the far side of the room. They all sit behind the fighters.
//  - a back row along the back wall (drawn first, so the front crowd overlaps it)
//  - a guy throwing up in the corner by the cups table (slowed down so the puke reads)
//  - three people with red cups, cheering, in front of the stage
//  - a headbanger near the stage
//  - a couple smoking at the yard rail on the deck (the smoke is drawn in code from the man's mouth)
//  - the selfie girl behind the DJ booth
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
// each sheet is scaled so its figure is about 96 px tall (the headbanger at 0.8): target / measured figure height
const SIZE = { vomit: 0.828, cups: 0.98, head: 0.8, smokers: 0.914, dancers: 1.17, passed: 0.857, selfie: 0.932 };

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

// the man's mouth in the smoker sheet, in sheet pixels (cell local, before scaling)
const SMOKE_MOUTH = { x: 25, y: 36 };

// back-row party-goers: dimmed, standing further back along the back wall. The red-cup guy behind the stage has an
// extra shrink on top of the level's scale, so he reads as further back.
const BACK_ROW = [
  { sheet: "cups", x: 300, lift: 34, phase: 500, extra: 0.85 },
  { sheet: "head", x: 700, lift: 34, phase: 900 },
  { sheet: "cups", x: 60, lift: 40, phase: 1300 },
  { sheet: "dancers", x: 560, lift: 34, phase: 700 },
  { sheet: "passed", x: 930, lift: 34, phase: 200 },
];

// the selfie girl stands behind the DJ booth: her sprite is cut off at the shins, so her feet go at the booth's base
// (the crates' bottom edge, 47 px above the floor line) and she is shrunk a little, further back. Her cut edge then
// sits behind the booth instead of out on the floor.
const SELFIE_LEFT = 836;
const SELFIE_FEET_UP = 47;
const SELFIE_SHRINK = 0.86;

function frameAt(now, sheet, phase = 0) {
  return Math.floor((now + phase) / FRAME_MS[sheet]) % FRAMES;
}

// draws one frame of a sheet with its feet on feetY; extra is a per-placement multiplier on top of SIZE
function drawSheet(ctx, key, frame, x, feetY, extra = 1) {
  const img = SHEETS[key];
  if (!img || !img.complete || !img.naturalWidth) {
    return;
  }
  const s = SIZE[key] * extra;
  const cw = img.naturalWidth / FRAMES;
  ctx.drawImage(img, frame * cw, 0, cw, img.naturalHeight, x, feetY - FEET_ROW * s, cw * s, SHEET_H * s);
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

// layout from Stage_07_Basement: { floorY, deckY, k, px0 }. The positions below are laid out at full scale with the
// painting starting at x 0; k is the level's scale and px0 is where the painting starts, so the crowd shrinks with
// the level and stays put on the painted floor and deck.
export function drawBasementCrowd(ctx, now, layout) {
  const k = layout.k ?? 1;
  const X = (x) => (layout.px0 ?? 0) + x * k;
  const up = (n) => layout.floorY - n * k;
  ctx.save();
  if ("filter" in ctx) {
    ctx.filter = "brightness(0.5)";
  }
  ctx.globalAlpha = 0.85;
  for (const b of BACK_ROW) {
    drawSheet(ctx, b.sheet, frameAt(now, b.sheet, b.phase), X(b.x), up(b.lift), k * (b.extra ?? 1));
  }
  ctx.restore();

  ctx.save();
  if ("filter" in ctx) {
    ctx.filter = "brightness(0.72)";
  }
  ctx.globalAlpha = 0.92;
  drawSheet(ctx, "vomit", frameAt(now, "vomit"), X(40), up(16), k);
  drawSheet(ctx, "cups", frameAt(now, "cups"), X(470), up(14), k);
  drawSheet(ctx, "head", frameAt(now, "head"), X(215), up(14), k);
  drawSheet(ctx, "selfie", frameAt(now, "selfie"), X(SELFIE_LEFT), up(SELFIE_FEET_UP), k * SELFIE_SHRINK);
  drawSheet(ctx, "smokers", frameAt(now, "smokers"), X(700), layout.deckY + 2, k);
  ctx.restore();
  // the smoke is drawn at full strength in code, so the man's puffs stay visible
  const sm = SIZE.smokers * k;
  drawSmoke(ctx, X(700) + SMOKE_MOUTH.x * sm, layout.deckY + 2 - FEET_ROW * sm + SMOKE_MOUTH.y * sm, now);
}
