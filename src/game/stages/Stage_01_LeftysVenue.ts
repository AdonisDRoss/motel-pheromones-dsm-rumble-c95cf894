import stageArt from "@/assets/stages/stage_01_leftys_venue.png";
import { Platform, STAGE_H, STAGE_W } from "../types";
import type { Camera } from "../camera";

/**
 * Stage 01 — Lefty's Music Venue (rooftop arena).
 *
 * Single painted backdrop (stage_01_leftys_venue.png) sliced into pseudo
 * parallax bands. Because we only have one source image, we draw it three
 * times with vertical crops + different camera-coupled offsets to fake
 * depth: a far skyline band, a mid building band, and a foreground band.
 * The result reads as parallax without needing separate art layers.
 *
 * Public surface mirrors the previous stage module:
 *   - PLATFORMS: collision geometry consumed by fighter physics
 *   - drawStage(ctx, camera?): renders parallax bg + platform girders
 *   - CAMERA_BOUNDS: world rect the camera is allowed to frame
 */

export const STAGE_ID = "Stage_01_LeftysVenue" as const;
export const STAGE_NAME = "Lefty's Music Venue";

/* ---------------- Collision geometry ---------------- */

// Street level — main floor (FLOOR_TOP = STAGE_H - 80 keeps spawn logic happy).
const STREET_TOP = STAGE_H - 80;

// Mid roof (main venue platform under the LEFTY'S sign). Pass-through.
const MID_ROOF_TOP = Math.round(STAGE_H * 0.54);
const MID_ROOF_X = Math.round(STAGE_W * 0.20);
const MID_ROOF_W = Math.round(STAGE_W * 0.66);

// Top roof (rooftop fan tier, left side). Pass-through.
const TOP_ROOF_TOP = Math.round(STAGE_H * 0.32);
const TOP_ROOF_X = Math.round(STAGE_W * 0.10);
const TOP_ROOF_W = Math.round(STAGE_W * 0.16);

export const PLATFORMS: Platform[] = [
  // Street — solid full-width floor (spawn surface).
  { x: 0, y: STREET_TOP, w: STAGE_W, h: STAGE_H - STREET_TOP, passThrough: false },
  // Mid roof — main venue platform.
  { x: MID_ROOF_X, y: MID_ROOF_TOP, w: MID_ROOF_W, h: 14, passThrough: true },
  // Top roof — rooftop-fan tier.
  { x: TOP_ROOF_X, y: TOP_ROOF_TOP, w: TOP_ROOF_W, h: 14, passThrough: true },
];

/* ---------------- Camera bounds ---------------- */

/** Rectangle the camera focus is clamped to (world coords). */
export const CAMERA_BOUNDS = {
  minX: 0,
  minY: 0,
  maxX: STAGE_W,
  maxY: STAGE_H,
};

/* ---------------- Spawn points ---------------- */

export const SPAWN_P1 = { x: Math.round(STAGE_W * 0.18), y: STREET_TOP - 80 };
export const SPAWN_P2 = { x: Math.round(STAGE_W * 0.78), y: STREET_TOP - 80 };

/* ---------------- Background art + parallax ---------------- */

const bgImg = new Image();
let bgReady = false;
bgImg.onload = () => { bgReady = true; };
bgImg.src = stageArt;

/**
 * Parallax band descriptor.
 *  - srcY0/srcY1: vertical crop of the source image (0..1)
 *  - dstY0/dstY1: where it lands on the stage (0..1 of STAGE_H)
 *  - factor:     camera coupling. 0 = locked to screen (sky),
 *                1 = moves with world (foreground).
 */
interface ParallaxBand {
  srcY0: number;
  srcY1: number;
  dstY0: number;
  dstY1: number;
  factor: number;
  tint?: string;
}

const BANDS: ParallaxBand[] = [
  // Far skyline — moon, distant city. Locked-ish.
  { srcY0: 0.00, srcY1: 0.32, dstY0: 0.00, dstY1: 0.40, factor: 0.15, tint: "hsla(258, 60%, 8%, 0.35)" },
  // Mid building — venue facade with neon sign + roof.
  { srcY0: 0.18, srcY1: 0.72, dstY0: 0.18, dstY1: 0.78, factor: 0.55 },
  // Foreground — street, crowd barriers, alley pit.
  { srcY0: 0.55, srcY1: 1.00, dstY0: 0.55, dstY1: 1.00, factor: 0.95 },
];

function drawSkyFallback(ctx: CanvasRenderingContext2D) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, "hsl(258, 55%, 10%)");
  sky.addColorStop(0.6, "hsl(285, 60%, 16%)");
  sky.addColorStop(1, "hsl(330, 65%, 22%)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawParallaxBands(ctx: CanvasRenderingContext2D, camera?: Camera) {
  if (!bgReady) return;
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;

  // Camera horizontal offset relative to stage centre (0 when no camera).
  const camDx = camera ? (camera.cx - STAGE_W / 2) : 0;
  const camZoom = camera ? camera.zoom : 1;

  ctx.imageSmoothingEnabled = true;
  for (const b of BANDS) {
    const sx = 0;
    const sy = Math.round(ih * b.srcY0);
    const sw = iw;
    const sh = Math.max(1, Math.round(ih * (b.srcY1 - b.srcY0)));

    const dy = Math.round(STAGE_H * b.dstY0);
    const dh = Math.max(1, Math.round(STAGE_H * (b.dstY1 - b.dstY0)));

    // Cover-fit horizontally and overscan a touch so the parallax shift
    // never reveals a hard edge.
    const aspect = sw / sh;
    const fitW = Math.round(dh * aspect);
    const overscan = 80;
    const dw = Math.max(STAGE_W + overscan * 2, fitW);

    // Closer bands shift more with the camera (parallax). The minus sign
    // means content moves opposite the camera, like a real backdrop.
    const dx = Math.round((STAGE_W - dw) / 2 - camDx * b.factor);

    ctx.drawImage(bgImg, sx, sy, sw, sh, dx, dy, dw, dh);
    if (b.tint) {
      ctx.fillStyle = b.tint;
      ctx.fillRect(0, dy, STAGE_W, dh);
    }
  }

  // Quiet vignette so HUD reads cleanly. Subtle when zoomed in.
  const vAlpha = 0.35 + 0.1 * (camZoom - 1);
  const vg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  vg.addColorStop(0, `hsla(258, 60%, 6%, ${vAlpha})`);
  vg.addColorStop(0.5, "hsla(258, 60%, 6%, 0)");
  vg.addColorStop(1, `hsla(258, 60%, 6%, ${vAlpha + 0.1})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawPlatformGirder(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  topColor: string,
) {
  ctx.fillStyle = "hsla(258, 40%, 6%, 0.55)";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = topColor;
  ctx.fillRect(p.x, p.y, p.w, 2);
  const glow = ctx.createLinearGradient(0, p.y, 0, p.y + 14);
  glow.addColorStop(0, "hsla(330, 95%, 60%, 0.25)");
  glow.addColorStop(1, "hsla(330, 95%, 60%, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(p.x, p.y, p.w, 14);
}

/**
 * Render the stage. `camera` is optional so legacy callers without camera
 * coupling still get a sensible (non-parallaxed) backdrop.
 */
export function drawStage(ctx: CanvasRenderingContext2D, camera?: Camera) {
  drawSkyFallback(ctx);
  drawParallaxBands(ctx, camera);
  for (const p of PLATFORMS) {
    if (!p.passThrough) continue;
    drawPlatformGirder(ctx, p, "hsl(285, 90%, 65%)");
  }
}