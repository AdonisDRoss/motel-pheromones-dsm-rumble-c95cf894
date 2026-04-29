import stageArt from "@/assets/stages/stage_02_leftys_rooftop.png";
import { Platform, STAGE_H, STAGE_W } from "../types";
import type { Camera } from "../camera";

/**
 * Stage 02 — Lefty's Rooftop (asymmetric).
 *
 * Layout (left → right, low → high):
 *   - Street ground (full-width solid floor) at the bottom
 *   - Low-left rooftop tier (pass-through) — HVAC vent lives here
 *   - Mid-right rooftop tier (pass-through) — neon LEFTY'S sign hangs above
 *   - High center water-tower platform (pass-through, narrow) — top perch
 *
 * Public surface mirrors Stage_01 so stage.ts can re-export without churn.
 */

export const STAGE_ID = "Stage_02_LeftysRooftop" as const;
export const STAGE_NAME = "Lefty's Rooftop";

/* ---------------- Collision geometry ---------------- */

// Street level — solid full-width floor.
const STREET_TOP = STAGE_H - 80;

// Low-left rooftop tier
const LOW_ROOF_TOP = Math.round(STAGE_H * 0.62);   // ~357
const LOW_ROOF_X = Math.round(STAGE_W * 0.04);     // ~41
const LOW_ROOF_W = Math.round(STAGE_W * 0.34);     // ~348

// Mid-right rooftop tier (slightly higher than low-left)
const MID_ROOF_TOP = Math.round(STAGE_H * 0.50);   // ~288
const MID_ROOF_X = Math.round(STAGE_W * 0.52);     // ~533
const MID_ROOF_W = Math.round(STAGE_W * 0.42);     // ~430

// High center water-tower platform (narrow perch)
const TOP_ROOF_TOP = Math.round(STAGE_H * 0.28);   // ~161
const TOP_ROOF_X = Math.round(STAGE_W * 0.40);     // ~410
const TOP_ROOF_W = Math.round(STAGE_W * 0.20);     // ~205

export const PLATFORMS: Platform[] = [
  { x: 0, y: STREET_TOP, w: STAGE_W, h: STAGE_H - STREET_TOP, passThrough: false },
  { x: LOW_ROOF_X, y: LOW_ROOF_TOP, w: LOW_ROOF_W, h: 14, passThrough: true },
  { x: MID_ROOF_X, y: MID_ROOF_TOP, w: MID_ROOF_W, h: 14, passThrough: true },
  { x: TOP_ROOF_X, y: TOP_ROOF_TOP, w: TOP_ROOF_W, h: 14, passThrough: true },
];

/** Exported so hazards.ts can target specific platforms by name without
 *  hard-coding indices. */
export const PLATFORM_INDEX = {
  street: 0,
  lowRoof: 1,
  midRoof: 2,
  waterTower: 3,
} as const;

/* ---------------- Camera bounds ---------------- */

export const CAMERA_BOUNDS = {
  minX: 0,
  minY: 0,
  maxX: STAGE_W,
  maxY: STAGE_H,
};

/* ---------------- Spawn points ---------------- */

// Spawn fighters on the rooftop tiers so the round opens on the rooftop,
// not down on the street.
export const SPAWN_P1 = { x: LOW_ROOF_X + 60, y: LOW_ROOF_TOP - 80 };
export const SPAWN_P2 = { x: MID_ROOF_X + MID_ROOF_W - 100, y: MID_ROOF_TOP - 80 };

/* ---------------- Background art + parallax ---------------- */

const bgImg = new Image();
let bgReady = false;
bgImg.onload = () => { bgReady = true; };
bgImg.src = stageArt;

interface ParallaxBand {
  srcY0: number;
  srcY1: number;
  dstY0: number;
  dstY1: number;
  factor: number;
  tint?: string;
}

// Single painted source — sliced into pseudo-parallax bands so the camera
// pan reads as depth even though we only have one image.
const BANDS: ParallaxBand[] = [
  // Sky + distant skyline + moon — locked-ish.
  { srcY0: 0.00, srcY1: 0.45, dstY0: 0.00, dstY1: 0.50, factor: 0.12, tint: "hsla(320, 60%, 8%, 0.25)" },
  // Mid: water towers + power pole + roofline.
  { srcY0: 0.30, srcY1: 0.80, dstY0: 0.28, dstY1: 0.82, factor: 0.50 },
  // Foreground: brick facade + neon sign + low roof.
  { srcY0: 0.55, srcY1: 1.00, dstY0: 0.55, dstY1: 1.00, factor: 0.92 },
];

function drawSkyFallback(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, "hsl(320, 65%, 12%)");
  sky.addColorStop(0.6, "hsl(330, 70%, 22%)");
  sky.addColorStop(1, "hsl(340, 60%, 18%)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawParallaxBands(ctx: CanvasRenderingContext2D, camera?: Camera) {
  if (!bgReady) return;
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;

  const camDx = camera ? (camera.cx - STAGE_W / 2) : 0;
  const camZoom = camera ? camera.zoom : 1;

  // Pixel-art: keep crisp edges.
  ctx.imageSmoothingEnabled = false;

  for (const b of BANDS) {
    const sx = 0;
    const sy = Math.round(ih * b.srcY0);
    const sw = iw;
    const sh = Math.max(1, Math.round(ih * (b.srcY1 - b.srcY0)));

    const dy = Math.round(STAGE_H * b.dstY0);
    const dh = Math.max(1, Math.round(STAGE_H * (b.dstY1 - b.dstY0)));

    const aspect = sw / sh;
    const fitW = Math.round(dh * aspect);
    const overscan = 80;
    const dw = Math.max(STAGE_W + overscan * 2, fitW);

    const dx = Math.round((STAGE_W - dw) / 2 - camDx * b.factor);

    ctx.drawImage(bgImg, sx, sy, sw, sh, dx, dy, dw, dh);
    if (b.tint) {
      ctx.fillStyle = b.tint;
      ctx.fillRect(0, dy, STAGE_W, dh);
    }
  }

  // Vignette so HUD reads cleanly.
  const vAlpha = 0.30 + 0.1 * (camZoom - 1);
  const vg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  vg.addColorStop(0, `hsla(320, 60%, 6%, ${vAlpha})`);
  vg.addColorStop(0.5, "hsla(320, 60%, 6%, 0)");
  vg.addColorStop(1, `hsla(320, 60%, 6%, ${vAlpha + 0.1})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawPlatformGirder(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  topColor: string,
) {
  // Chunky pixel-art girder: dark base with a bright neon top edge.
  ctx.fillStyle = "hsla(320, 50%, 8%, 0.7)";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = topColor;
  ctx.fillRect(p.x, p.y, p.w, 3);
  // Subtle neon underglow.
  const glow = ctx.createLinearGradient(0, p.y, 0, p.y + 14);
  glow.addColorStop(0, "hsla(330, 95%, 60%, 0.3)");
  glow.addColorStop(1, "hsla(330, 95%, 60%, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(p.x, p.y, p.w, 14);
}

export function drawStage(ctx: CanvasRenderingContext2D, camera?: Camera) {
  drawSkyFallback(ctx);
  drawParallaxBands(ctx, camera);
  // Only the pass-through tiers get drawn explicitly; the street is implied
  // by the painted backdrop.
  for (let i = 0; i < PLATFORMS.length; i++) {
    const p = PLATFORMS[i];
    if (!p.passThrough) continue;
    const color = i === PLATFORM_INDEX.waterTower
      ? "hsl(52, 100%, 65%)"   // electric yellow for the high perch
      : "hsl(320, 95%, 60%)";  // hot pink for rooftops
    drawPlatformGirder(ctx, p, color);
  }
}