import { Platform, STAGE_H, STAGE_W } from "./types";

// Lefty's Block — three-tier rooftop street arena
export const PLATFORMS: Platform[] = [
  // Main rooftop floor (solid) — full width, no edge gaps so a fighter at any
  // x position is always supported.
  { x: 0, y: STAGE_H - 80, w: STAGE_W, h: 80, passThrough: false },
  // Two side platforms (pass-through)
  { x: 130, y: STAGE_H - 220, w: 220, h: 14, passThrough: true },
  { x: STAGE_W - 350, y: STAGE_H - 220, w: 220, h: 14, passThrough: true },
  // Top platform (pass-through)
  { x: STAGE_W / 2 - 130, y: STAGE_H - 360, w: 260, h: 14, passThrough: true },
];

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