// Buddy Harley's digital special (Format C:, down-back + B). He breaks into ones and zeros for five seconds:
// he can't be hit or grabbed and can't attack, but he can still walk and jump.
//
// The look is one texture painted over whatever frame he is drawing (source-atop, so only his silhouette takes it).
// The art never changes. DIGITAL_TEXTURE_URL points at the finished texture image; until that is set, a
// procedural 0/1 tile stands in so the effect works now.

// five seconds at 60 frames a second. The wind-up is part of this window, not added on top of it.
export const DIGITAL_FRAMES = 300;
// frames it takes the texture to fade in at the start and out at the end
export const DIGITAL_FADE = 20;

// Swap point for the real texture: a URL or an imported asset (e.g. "../../assets/textures/digital.webp").
// Keep it null until the file exists; a wrong path would leave the placeholder showing with no error.
export const DIGITAL_TEXTURE_URL = null;

let texImg = null;
if (DIGITAL_TEXTURE_URL && typeof Image !== "undefined") {
  texImg = new Image();
  texImg.src = DIGITAL_TEXTURE_URL;
}

let placeholder = null;
// the procedural stand-in: a 64px tile of green 0s and 1s on a transparent ground
function placeholderTile() {
  if (placeholder) {
    return placeholder;
  }
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  g.font = "bold 13px monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const bit = (i * 7 + j * 13 + i * j * 3) % 3 === 0 ? "0" : "1";
      g.fillStyle = (i + j) % 2 ? "hsla(140, 100%, 62%, 0.95)" : "hsla(140, 100%, 45%, 0.7)";
      g.fillText(bit, i * 16 + 8, j * 16 + 8);
    }
  }
  placeholder = c;
  return c;
}

// the texture to paint: the real image once it has loaded, otherwise the placeholder tile
function textureSource() {
  return texImg && texImg.complete && texImg.naturalWidth > 0 ? texImg : placeholderTile();
}

// Paint the digital look over what is already drawn on ctx (the sprite's tint canvas), within the sprite's own pixels.
// remaining = f.digitalT (frames left). Call only while the fighter is digital.
export function paintDigital(ctx, w, h, remaining) {
  const elapsed = DIGITAL_FRAMES - remaining;
  const alpha = Math.max(0, Math.min(1, elapsed / DIGITAL_FADE, remaining / DIGITAL_FADE));
  if (alpha <= 0) {
    return;
  }
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  // a dark base so the figure reads as a silhouette before the glyphs land
  ctx.globalAlpha = alpha * 0.8;
  ctx.fillStyle = "hsl(150, 90%, 6%)";
  ctx.fillRect(0, 0, w, h);
  // the texture, scrolled slowly so the digits run down him
  const pattern = ctx.createPattern(textureSource(), "repeat");
  if (pattern) {
    if (pattern.setTransform) {
      pattern.setTransform(new DOMMatrix([1, 0, 0, 1, 0, (elapsed * 0.6) % 64]));
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

// true while the fighter is mid-special: no hits, no grabs, no attacks
export const isDigital = (f) => (f.digitalT ?? 0) > 0;
