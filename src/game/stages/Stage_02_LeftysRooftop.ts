import stageArt from "@/assets/stages/stage_02_leftys_street.png";
import { Platform, STAGE_H, STAGE_W } from "../types";
import type { Camera } from "../camera";

/**
 * Stage 02 — Lefty's Street (asymmetric, street-level).
 *
 * Layout (left → right, low → high):
 *   - Street ground (full-width solid floor) at the bottom
 *   - Dumpster lid (low-left, pass-through, narrow)
 *   - SUV roof (low-right, pass-through, wider)
 *   - AC fan housing (mid-left, pass-through, narrow) — high perch
 *
 * Public surface mirrors Stage_01 so stage.ts can re-export without churn.
 */

export const STAGE_ID = "Stage_02_LeftysStreet" as const;
export const STAGE_NAME = "Lefty's Street";

/* ---------------- Collision geometry ---------------- */

// Street level — solid full-width floor.
const STREET_TOP = STAGE_H - 80;

// Dumpster lid (low-left perch, short hop)
const DUMPSTER_TOP = STAGE_H - 140;                 // ~436
const DUMPSTER_X   = Math.round(STAGE_W * 0.04);    // ~41
const DUMPSTER_W   = Math.round(STAGE_W * 0.10);    // ~102

// SUV roof (low-right perch, wider)
const SUV_TOP = STAGE_H - 160;                      // ~416
const SUV_X   = Math.round(STAGE_W * 0.74);         // ~758
const SUV_W   = Math.round(STAGE_W * 0.18);         // ~184

// AC fan housing (mid-left high perch, narrow)
const FAN_TOP = Math.round(STAGE_H * 0.36);         // ~207
const FAN_X   = Math.round(STAGE_W * 0.18);         // ~184
const FAN_W   = Math.round(STAGE_W * 0.13);         // ~133

// Lefty's marquee rooftop (mid-right, wide pass-through above the venue)
const MARQUEE_TOP = Math.round(STAGE_H * 0.42);     // ~242
const MARQUEE_X   = Math.round(STAGE_W * 0.40);     // ~410
const MARQUEE_W   = Math.round(STAGE_W * 0.34);     // ~348

// Highest rooftop (far-right water-tower / penthouse perch, narrow + risky)
const PENTHOUSE_TOP = Math.round(STAGE_H * 0.22);   // ~127
const PENTHOUSE_X   = Math.round(STAGE_W * 0.78);   // ~799
const PENTHOUSE_W   = Math.round(STAGE_W * 0.14);   // ~143

export const PLATFORMS: Platform[] = [
  { x: 0, y: STREET_TOP, w: STAGE_W, h: STAGE_H - STREET_TOP, passThrough: false },
  { x: DUMPSTER_X, y: DUMPSTER_TOP, w: DUMPSTER_W, h: 14, passThrough: true },
  { x: SUV_X,      y: SUV_TOP,      w: SUV_W,      h: 14, passThrough: true },
  { x: FAN_X,      y: FAN_TOP,      w: FAN_W,      h: 14, passThrough: true },
  { x: MARQUEE_X,   y: MARQUEE_TOP,   w: MARQUEE_W,   h: 14, passThrough: true },
  { x: PENTHOUSE_X, y: PENTHOUSE_TOP, w: PENTHOUSE_W, h: 14, passThrough: true },
];

/** Exported so hazards.ts can target specific platforms by name without
 *  hard-coding indices. */
export const PLATFORM_INDEX = {
  street: 0,
  dumpster: 1,
  suv: 2,
  fan: 3,
  marquee: 4,
  penthouse: 5,
  // Back-compat aliases so older hazards code keeps compiling.
  lowRoof: 1,
  midRoof: 2,
  waterTower: 5,
} as const;

/* ---------------- Camera bounds ---------------- */

export const CAMERA_BOUNDS = {
  minX: 0,
  minY: 0,
  maxX: STAGE_W,
  maxY: STAGE_H,
};

/* ---------------- Spawn points ---------------- */

// Spawn fighters on the street, centered around the venue doors.
export const SPAWN_P1 = { x: Math.round(STAGE_W * 0.30), y: STREET_TOP - 80 };
export const SPAWN_P2 = { x: Math.round(STAGE_W * 0.62), y: STREET_TOP - 80 };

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
  // Sky + skyline + moon — barely moves.
  { srcY0: 0.00, srcY1: 0.30, dstY0: 0.00, dstY1: 0.32, factor: 0.10, tint: "hsla(320, 60%, 8%, 0.20)" },
  // Mid: venue facade, marquee, AC fan, fence.
  { srcY0: 0.20, srcY1: 0.78, dstY0: 0.22, dstY1: 0.80, factor: 0.55 },
  // Foreground: street, dumpster, SUV, sparking wire.
  { srcY0: 0.65, srcY1: 1.00, dstY0: 0.65, dstY1: 1.00, factor: 0.95 },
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
  // Paint physical rooftops UNDER the pass-through edge so the new
  // platforms read as solid concrete rooftops rather than floating ledges.
  drawRooftopBlock(ctx, PLATFORMS[PLATFORM_INDEX.marquee], 70);
  drawRooftopBlock(ctx, PLATFORMS[PLATFORM_INDEX.penthouse], 110);
  // Only the pass-through tiers get a thin neon edge so they read as
  // standable. The painted backdrop already shows the dumpster/SUV/fan.
  for (let i = 0; i < PLATFORMS.length; i++) {
    const p = PLATFORMS[i];
    if (!p.passThrough) continue;
    let color = "hsl(320, 95%, 60%)"; // default hot pink
    if (i === PLATFORM_INDEX.fan) color = "hsl(52, 100%, 65%)";       // electric yellow
    else if (i === PLATFORM_INDEX.marquee) color = "hsl(180, 95%, 60%)"; // cyan marquee
    else if (i === PLATFORM_INDEX.penthouse) color = "hsl(280, 95%, 70%)"; // violet penthouse
    drawPlatformGirder(ctx, p, color);
  }
}

/** Solid concrete-block rooftop drawn beneath the pass-through edge. */
function drawRooftopBlock(
  ctx: CanvasRenderingContext2D,
  p: Platform | undefined,
  height: number,
) {
  if (!p) return;
  const x = p.x;
  const y = p.y;
  // Side wall
  ctx.fillStyle = "hsl(320, 25%, 14%)";
  ctx.fillRect(x, y, p.w, height);
  // Brick/concrete texture: faint horizontal banding
  ctx.fillStyle = "hsla(320, 25%, 8%, 0.55)";
  for (let by = 8; by < height; by += 14) {
    ctx.fillRect(x, y + by, p.w, 1);
  }
  // Vertical mortar lines
  ctx.fillStyle = "hsla(320, 25%, 8%, 0.35)";
  for (let bx = 18; bx < p.w; bx += 24) {
    ctx.fillRect(x + bx, y, 1, height);
  }
  // Top lip — slightly lighter
  ctx.fillStyle = "hsl(320, 25%, 22%)";
  ctx.fillRect(x, y, p.w, 4);
}