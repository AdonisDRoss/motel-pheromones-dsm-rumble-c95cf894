import { Platform, STAGE_H, STAGE_W } from "./types";
import venueRef from "@/assets/stages/leftys-music-venue-reference.png";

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
const REF_W = 4096;
const REF_H = 896;
const SX = STAGE_W / REF_W;       // 0.25
const SY = STAGE_H / REF_H;       // ~0.6428

// Convert a "Y from top" reference value into game-space y (top of platform).
const refY = (y: number) => Math.round(y * SY);

// Street level is the engine's main floor. Keep its top aligned with the
// existing spawn logic (FLOOR_TOP = STAGE_H - 80) so fighters land cleanly.
const STREET_TOP = STAGE_H - 80;

// Mid roof (Platform 1 in the reference). Spans most of the width with
// stair/awning gaps trimmed off the sides.
const MID_ROOF_TOP = refY(384);
const MID_ROOF_X = Math.round(REF_W * 0.18 * SX);
const MID_ROOF_W = Math.round(REF_W * 0.64 * SX);

// Top roof (Platform 2 — the rooftop-fan block on the left side of the
// reference). Smaller pass-through tier above the main roof.
const TOP_ROOF_TOP = refY(192);
const TOP_ROOF_X = Math.round(REF_W * 0.10 * SX);
const TOP_ROOF_W = Math.round(REF_W * 0.18 * SX);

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
bgImg.src = venueRef;

function drawVenueBackground(ctx: CanvasRenderingContext2D) {
  // Sky fallback while the image loads — same neon-cyberpunk palette.
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, "hsl(258, 55%, 10%)");
  sky.addColorStop(0.6, "hsl(285, 60%, 16%)");
  sky.addColorStop(1, "hsl(330, 65%, 22%)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  if (!bgReady) return;

  // The reference canvas includes a dev legend strip at the bottom and side
  // panels containing asset tiles / measurement notes. Crop to just the
  // upper "outside arena" scene so labels never appear in gameplay.
  // The arena occupies roughly the top 50% of the source PNG width-wise
  // and the top ~46% height-wise.
  const srcX = 0;
  const srcY = 0;
  const srcW = bgImg.naturalWidth;
  const srcH = Math.round(bgImg.naturalHeight * 0.46);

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

// (Old drawStage kept below for legacy reference — intentionally removed.)
const _LEGACY_DRAW_STAGE_REMOVED = true;
void _LEGACY_DRAW_STAGE_REMOVED;
/* eslint-disable */
const _legacy = (ctx: CanvasRenderingContext2D) => {
  return ctx;
};
void _legacy;
/* eslint-enable */

export function drawStage(ctx: CanvasRenderingContext2D) {
  // Sky / night gradient
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, "hsl(285, 60%, 18%)");
  sky.addColorStop(0.55, "hsl(330, 70%, 28%)");
  sky.addColorStop(1, "hsl(20, 70%, 35%)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Distant motel sign
  ctx.save();
  ctx.translate(STAGE_W - 220, 70);
  ctx.fillStyle = "hsl(52, 100%, 55%)";
  ctx.font = "bold 38px Bangers, Impact, sans-serif";
  ctx.fillText("MOTEL", 0, 0);
  ctx.fillStyle = "hsl(330, 95%, 58%)";
  ctx.font = "bold 24px Bangers, Impact, sans-serif";
  ctx.fillText("VACANCY", 8, 28);
  // bulb dots
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? "hsl(52,100%,70%)" : "hsl(330,95%,70%)";
    ctx.beginPath();
    ctx.arc(i * 22, -14, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Brick wall band
  ctx.fillStyle = "hsl(12, 45%, 22%)";
  ctx.fillRect(0, STAGE_H - 200, STAGE_W, 120);
  ctx.strokeStyle = "hsla(12, 30%, 15%, 0.6)";
  ctx.lineWidth = 1;
  for (let row = 0; row < 6; row++) {
    const y = STAGE_H - 200 + row * 20;
    const offset = row % 2 === 0 ? 0 : 30;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE_W, y);
    ctx.stroke();
    for (let x = -offset; x < STAGE_W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 20);
      ctx.stroke();
    }
  }

  // Fire escape silhouettes
  ctx.fillStyle = "hsla(0, 0%, 5%, 0.55)";
  ctx.fillRect(40, STAGE_H - 200, 14, 130);
  ctx.fillRect(STAGE_W - 54, STAGE_H - 200, 14, 130);

  // Platforms
  for (const p of PLATFORMS) {
    if (!p.passThrough) {
      // solid roof
      ctx.fillStyle = "hsl(0, 0%, 12%)";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      // Halftone top edge
      ctx.fillStyle = "hsl(52, 100%, 55%)";
      ctx.fillRect(p.x, p.y, p.w, 4);
      // halftone dots underside
      ctx.fillStyle = "hsla(0, 0%, 0%, 0.45)";
      for (let x = p.x + 6; x < p.x + p.w; x += 10) {
        ctx.beginPath();
        ctx.arc(x, p.y + p.h + 6, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // pass-through girder
      ctx.fillStyle = "hsl(0, 0%, 10%)";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "hsl(330, 95%, 58%)";
      ctx.fillRect(p.x, p.y, p.w, 3);
      ctx.strokeStyle = "hsla(330, 95%, 70%, 0.6)";
      ctx.lineWidth = 1;
      for (let x = p.x + 8; x < p.x + p.w; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, p.y + 3);
        ctx.lineTo(x + 8, p.y + p.h);
        ctx.stroke();
      }
    }
  }

  // Stage title chip
  ctx.save();
  ctx.fillStyle = "hsla(0, 0%, 0%, 0.8)";
  ctx.fillRect(20, 20, 200, 36);
  ctx.fillStyle = "hsl(52, 100%, 55%)";
  ctx.font = "bold 22px Bangers, Impact, sans-serif";
  ctx.fillText("LEFTY'S BLOCK", 32, 46);
  ctx.restore();
}