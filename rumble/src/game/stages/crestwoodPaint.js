// Crestwood's two halves (the studio and the church lot) share one painting layout. Each painting (1672 x 941) is drawn at
// CREST_K of the full-width scale, scaled about the fighters' floor line, so the props (the studio door most of all, the
// lot's lamps and barricades) come out near the fighters' size. The dojo uses the same convention.
// The painting's left edge is the world's left edge. The strip to its right is a mirror of the painting's right-hand
// columns, darkening toward the far edge. The bands above and below are solid colours; the painting fades into them.
import { STAGE_H, STAGE_W } from "../types";

export const PAINT_W = 1672;
export const PAINT_H = 941;
export const CREST_K = 0.7;
export const FLOOR_TOP = STAGE_H - 80;
// world px per painting px
export const PAINT_S = (STAGE_W / PAINT_W) * CREST_K;
// the painting's top-left corner in the world. The floor line stays at FLOOR_TOP: scaling about it puts the top at FLOOR_TOP * (1 - K).
export const PAINT_X = 0;
export const PAINT_Y = FLOOR_TOP * (1 - CREST_K);
export const PAINTED_W = PAINT_W * PAINT_S;
export const PAINTED_H = PAINT_H * PAINT_S;

// a filled rectangle with a gradient across it (from gx0,gy0 to gx1,gy1)
function gradRect(ctx, rx, ry, rw, rh, gx0, gy0, gx1, gy1, from, to) {
  const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  ctx.fillStyle = g;
  ctx.fillRect(rx, ry, rw, rh);
}

// draws the whole stage backdrop. colours: top = [band top, band bottom] above the painting, bottom = the band below it.
export function drawCrestPainting(ctx, img, colours) {
  const { top, bottom: bottomCol } = colours;
  const bottomY = PAINT_Y + PAINTED_H;
  const rightX = PAINT_X + PAINTED_W;
  const rightW = STAGE_W - rightX;
  // the bands above and below the painting
  gradRect(ctx, 0, 0, STAGE_W, PAINT_Y + 1, 0, 0, 0, PAINT_Y, top[0], top[1]);
  ctx.fillStyle = bottomCol;
  ctx.fillRect(0, bottomY - 1, STAGE_W, STAGE_H - bottomY + 2);
  // the strip to the right: a mirror of the painting's right-hand columns (flipped, so the seam is continuous)
  if (rightW > 0) {
    const srcR = Math.min(PAINT_W, rightW / PAINT_S);
    ctx.save();
    ctx.translate(STAGE_W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, PAINT_W - srcR, 0, srcR, PAINT_H, 0, PAINT_Y, rightW, PAINTED_H);
    ctx.restore();
    // the far end darkens, so the mirrored part reads as the room going into shadow
    gradRect(ctx, rightX, PAINT_Y, rightW, PAINTED_H, rightX, 0, STAGE_W, 0, "rgba(0,0,0,0.25)", "rgba(0,0,0,0.7)");
  }
  ctx.drawImage(img, 0, 0, PAINT_W, PAINT_H, PAINT_X, PAINT_Y, PAINTED_W, PAINTED_H);
  // soft fades where the painting meets the bands and the mirrored strip
  gradRect(ctx, 0, PAINT_Y, STAGE_W, 48, 0, PAINT_Y, 0, PAINT_Y + 48, top[1], "rgba(0,0,0,0)");
  gradRect(ctx, 0, bottomY - 40, STAGE_W, 40, 0, bottomY - 40, 0, bottomY, "rgba(0,0,0,0)", bottomCol);
  gradRect(ctx, rightX - 80, PAINT_Y, 80, PAINTED_H, rightX - 80, 0, rightX, 0, "rgba(0,0,0,0)", "rgba(0,0,0,0.25)");
}
