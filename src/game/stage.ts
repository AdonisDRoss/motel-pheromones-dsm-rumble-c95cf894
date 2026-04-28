import { Platform, STAGE_H, STAGE_W } from "./types";
import venueArt from "@/assets/stages/leftys-music-venue-arena.png";

// =====================================================================
// LEFTY'S MUSIC VENUE — OUTSIDE ARENA
// ---------------------------------------------------------------------
// Reference canvas (printed on the dev image):
//   total width   : 4096 px
//   total height  :  896 px
//   ground Y      :  640 px  (street level — main floor)
//   platform 1 Y  :  384 px  (mid roof / main venue platform)
//   platform 2 Y  :  192 px  (top roof / rooftop-fan tier)
//   grid cell     :  128 x 128
// Game stage is STAGE_W x STAGE_H (1024 x 576). Ratios are kept so the
// reference image scales proportionally without stretching.
// =====================================================================
// Street level — engine main floor. Aligns with FLOOR_TOP = STAGE_H - 80.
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
  // Street level — solid full-width floor (spawn surface).
  { x: 0, y: STREET_TOP, w: STAGE_W, h: STAGE_H - STREET_TOP, passThrough: false },
  // Mid roof — main venue platform (pass-through so players can jump up).
  { x: MID_ROOF_X, y: MID_ROOF_TOP, w: MID_ROOF_W, h: 14, passThrough: true },
  // Top roof — rooftop-fan tier (pass-through).
  { x: TOP_ROOF_X, y: TOP_ROOF_TOP, w: TOP_ROOF_W, h: 14, passThrough: true },
];

// =====================================================================
// Background image (parallax-scaled). Loaded once; drawn cover-style so
// the reference art is never stretched out of aspect.
// =====================================================================
const bgImg = new Image();
let bgReady = false;
bgImg.onload = () => { bgReady = true; };
bgImg.src = venueArt;

function drawVenueBackground(ctx: CanvasRenderingContext2D) {
  // Sky fallback while the image loads — same neon-cyberpunk palette.
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, "hsl(258, 55%, 10%)");
  sky.addColorStop(0.6, "hsl(285, 60%, 16%)");
  sky.addColorStop(1, "hsl(330, 65%, 22%)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  if (!bgReady) return;

  // Clean arena art — use the full source image.
  const srcX = 0;
  const srcY = 0;
  const srcW = bgImg.naturalWidth;
  const srcH = bgImg.naturalHeight;

  // Cover-fit into the stage while preserving aspect ratio.
  const stageAspect = STAGE_W / STAGE_H;
  const imgAspect = srcW / srcH;
  let dx = 0, dy = 0, dw = STAGE_W, dh = STAGE_H;
  if (imgAspect > stageAspect) {
    // Image wider than stage — fit height, crop sides.
    dh = STAGE_H;
    dw = Math.round(dh * imgAspect);
    dx = Math.round((STAGE_W - dw) / 2);
  } else {
    dw = STAGE_W;
    dh = Math.round(dw / imgAspect);
    dy = Math.round((STAGE_H - dh) / 2);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(bgImg, srcX, srcY, srcW, srcH, dx, dy, dw, dh);

  // Soft vignette so HUD reads cleanly over neon highlights.
  const vg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  vg.addColorStop(0, "hsla(258, 60%, 6%, 0.35)");
  vg.addColorStop(0.5, "hsla(258, 60%, 6%, 0)");
  vg.addColorStop(1, "hsla(258, 60%, 6%, 0.45)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawPlatformGirder(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  topColor: string,
) {
  // Subtle dark base so the platform reads against the painted background
  // without covering the neon edge art.
  ctx.fillStyle = "hsla(258, 40%, 6%, 0.55)";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = topColor;
  ctx.fillRect(p.x, p.y, p.w, 2);
  // Faint glow under the lip.
  const glow = ctx.createLinearGradient(0, p.y, 0, p.y + 14);
  glow.addColorStop(0, "hsla(330, 95%, 60%, 0.25)");
  glow.addColorStop(1, "hsla(330, 95%, 60%, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(p.x, p.y, p.w, 14);
}

export function drawStage(ctx: CanvasRenderingContext2D) {
  drawVenueBackground(ctx);
  // Pass-through roof tiers — drawn as thin neon girders so the painted
  // venue art shows through. The street floor is part of the painting.
  for (const p of PLATFORMS) {
    if (!p.passThrough) continue;
    drawPlatformGirder(ctx, p, "hsl(285, 90%, 65%)");
  }
}
