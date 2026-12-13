// A door that breaks into pieces. The broken door's picture is cut into a grid of tiles. On a break it stays whole for a few
// frames, then the tiles fly apart under gravity, spinning, and fade out. breakout.js starts it when a door cracks, ticks it
// every frame and clears it when a round resets; the stage that holds the door draws it (see Stage_09_Crestwood.js).
// The picture is darkened once, on an offscreen canvas, by DOOR_DARKEN.

// black laid over the door picture: 0 is the picture as it is, 1 is black
export const DOOR_DARKEN = 0.45;
const COLS = 6;
const ROWS = 8;
const HOLD = 6; // frames the picture stays whole after the break starts, before the pieces fly
const LIFE = 42; // frames a piece lives, counted from the break
const FADE = 12; // a piece fades over its last frames
const GRAVITY = 0.35;

const rnd = (a, b) => a + Math.random() * (b - a);

const darkCache = new WeakMap();
// the picture darkened on an offscreen canvas, made once per image. Null if the canvas cannot be made.
export function darkened(img) {
  if (!img) {
    return null;
  }
  if (darkCache.has(img)) {
    return darkCache.get(img);
  }
  const c = typeof document !== "undefined" ? document.createElement("canvas") : null;
  if (!c) {
    return null;
  }
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d");
  if (!ctx) {
    return null;
  }
  ctx.drawImage(img, 0, 0);
  // darken only where the picture is opaque, so the transparent part stays see-through
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = `rgba(0,0,0,${DOOR_DARKEN})`;
  ctx.fillRect(0, 0, c.width, c.height);
  darkCache.set(img, c);
  return c;
}

// the break in progress: the door's box in the world (the whole sprite, transparent parts included), the point the
// break comes from, the frame count, and the tiles
let piece = null;

// a break starts at once: rect is the door sprite's box, impact the world point the pieces fly out from
export function breakDoorPieces(rect, impact) {
  const tw = rect.w / COLS;
  const th = rect.h / ROWS;
  const tiles = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      tiles.push({
        col,
        row,
        w: tw,
        h: th,
        cx: rect.x + (col + 0.5) * tw,
        cy: rect.y + (row + 0.5) * th,
        vx: 0,
        vy: 0,
        rot: 0,
        rv: 0,
        life: LIFE,
      });
    }
  }
  piece = { t: 0, rect, impact, tiles };
}

// one frame: the pieces hold for HOLD frames, then fly apart from the impact point and fall
export function tickDoorPieces() {
  if (!piece) {
    return;
  }
  piece.t++;
  if (piece.t === HOLD) {
    // pieces fly out from the impact: those to one side go that way, and the ones above the impact go up
    for (const p of piece.tiles) {
      const dx = p.cx - piece.impact.x;
      const dy = p.cy - piece.impact.y;
      p.vx = dx * 0.06 + rnd(-1.2, 1.2);
      p.vy = dy * 0.04 - rnd(1.2, 3.4);
      p.rv = rnd(-0.1, 0.1);
    }
  }
  if (piece.t > HOLD) {
    for (const p of piece.tiles) {
      p.cx += p.vx;
      p.cy += p.vy;
      p.vy += GRAVITY;
      p.rot += p.rv;
      p.life--;
    }
    piece.tiles = piece.tiles.filter((p) => p.life > 0);
    if (piece.tiles.length === 0) {
      piece = null;
    }
  }
}

// a break is still on screen: the whole picture, or pieces still falling
export function doorPiecesActive() {
  return piece !== null;
}

// drawn in world space over the door: the whole picture while it holds, then each tile where it is, fading as it goes
export function drawDoorPieces(ctx, src) {
  if (!piece || !src) {
    return;
  }
  const { rect } = piece;
  if (piece.t <= HOLD) {
    ctx.drawImage(src, rect.x, rect.y, rect.w, rect.h);
    return;
  }
  const sw = src.width / COLS;
  const sh = src.height / ROWS;
  for (const p of piece.tiles) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life / FADE);
    ctx.translate(p.cx, p.cy);
    ctx.rotate(p.rot);
    ctx.drawImage(src, p.col * sw, p.row * sh, sw, sh, -p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
}

export function clearDoorPieces() {
  piece = null;
}
