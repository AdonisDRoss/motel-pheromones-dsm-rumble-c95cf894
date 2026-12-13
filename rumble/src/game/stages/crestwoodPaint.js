// Crestwood's two halves (the studio and the church lot) each draw their own painting (1672 x 941) at a scale about the
// fighters' floor line, so the props come out near the fighters' size. The studio's scale is set in Stage_09_Crestwood.js;
// the lot's is CREST_K here. The dojo uses the same convention.
// The painting's left edge is the world's left edge. The strip to its right is a mirror of the painting's right-hand
// columns, darkening toward the far edge. The bands above and below are solid colours; the painting fades into them.
import { STAGE_H, STAGE_W } from "../types";

export const PAINT_W = 1672;
export const PAINT_H = 941;
// the lot's scale (the studio has its own)
export const CREST_K = 0.7;
export const FLOOR_TOP = STAGE_H - 80;

// where one painting sits at scale k: S is world px per painting px, (X, Y) is the painting's top-left corner in the world,
// (W, H) its size in the world. Scaling about the floor line puts the top at FLOOR_TOP * (1 - k).
export function paintLayout(k) {
  const S = (STAGE_W / PAINT_W) * k;
  return { S, X: 0, Y: FLOOR_TOP * (1 - k), W: PAINT_W * S, H: PAINT_H * S };
}

// a filled rectangle with a gradient across it (from gx0,gy0 to gx1,gy1)
function gradRect(ctx, rx, ry, rw, rh, gx0, gy0, gx1, gy1, from, to) {
  const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  ctx.fillStyle = g;
  ctx.fillRect(rx, ry, rw, rh);
}

// draws the whole stage backdrop. colours: top = [band top, band bottom] above the painting, bottom = the band below it.
// layout: paintLayout(k) for the painting's scale (the lot's by default).
// opts.mirror (default true): the strip to the right of the painting is a mirror of its right-hand columns. The studio
// turns that off: its painting ends on the couch, and the strip becomes the room's wall in shadow (opts.wall = [near, far]).
export function drawCrestPainting(ctx, img, colours, layout = paintLayout(CREST_K), opts = {}) {
  const { top, bottom: bottomCol } = colours;
  const { S, X, Y, W, H } = layout;
  const bottomY = Y + H;
  const rightX = X + W;
  const rightW = STAGE_W - rightX;
  const mirror = opts.mirror !== false;
  // the bands above and below the painting
  gradRect(ctx, 0, 0, STAGE_W, Y + 1, 0, 0, 0, Y, top[0], top[1]);
  ctx.fillStyle = bottomCol;
  ctx.fillRect(0, bottomY - 1, STAGE_W, STAGE_H - bottomY + 2);
  if (rightW > 0 && mirror) {
    // the strip to the right: a mirror of the painting's right-hand columns (flipped, so the seam is continuous)
    const srcR = Math.min(PAINT_W, rightW / S);
    ctx.save();
    ctx.translate(STAGE_W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, PAINT_W - srcR, 0, srcR, PAINT_H, 0, Y, rightW, H);
    ctx.restore();
    // the far end darkens, so the mirrored part reads as the room going into shadow
    gradRect(ctx, rightX, Y, rightW, H, rightX, 0, STAGE_W, 0, "rgba(0,0,0,0.25)", "rgba(0,0,0,0.7)");
  } else if (rightW > 0 && opts.wall) {
    // no mirror: the painting ends on the couch. The room's wall carries on in shadow above the floor line, and the
    // wood floor runs on in shadow (a plain wood tone, so the couch's base is not repeated at the seam)
    const floorRow = opts.floorRow ?? 592;
    const floorY = Y + floorRow * S;
    gradRect(ctx, rightX, Y, rightW, floorY - Y, rightX, 0, STAGE_W, 0, opts.wall[0], opts.wall[1]);
    const fg = ctx.createLinearGradient(0, floorY, 0, bottomY);
    fg.addColorStop(0, "#714529");
    fg.addColorStop(0.5, "#a8703f");
    fg.addColorStop(1, "#6e4528");
    ctx.fillStyle = fg;
    ctx.fillRect(rightX, floorY, rightW, bottomY - floorY);
    gradRect(ctx, rightX, Y, rightW, H, rightX, 0, STAGE_W, 0, "rgba(0,0,0,0.25)", "rgba(0,0,0,0.7)");
  }
  ctx.drawImage(img, 0, 0, PAINT_W, PAINT_H, X, Y, W, H);
  // soft fades where the painting meets the bands and the mirrored strip
  gradRect(ctx, 0, Y, STAGE_W, 48, 0, Y, 0, Y + 48, top[1], "rgba(0,0,0,0)");
  gradRect(ctx, 0, bottomY - 40, STAGE_W, 40, 0, bottomY - 40, 0, bottomY, "rgba(0,0,0,0)", bottomCol);
  gradRect(ctx, rightX - 80, Y, 80, H, rightX - 80, 0, rightX, 0, "rgba(0,0,0,0)", "rgba(0,0,0,0.25)");
}
