// Ronny's Executive Levitation: dark 80s energy while he floats. A violet glow behind his body, a cyan ring under his feet,
// and magenta and cyan arcs spiralling up the body. Drawn behind the fighter, like the Circle of Fifths (circleFifths.js).
const VIOLET = "rgba(42, 11, 61, 0.55)";
const MAGENTA = "#ff2bd6";
const CYAN = "#2be8ff";

// drawH is the height the fighter's sprite is drawn at, dy its top; the effect is sized from his body
export function drawLevitateFx(ctx, f, drawH, dy) {
  if (!f.move?.levitate || !(f.attackCooldown > 0)) {
    return;
  }
  const t = performance.now() / 1000;
  const pulse = 0.75 + 0.25 * Math.sin(t * 9);
  const cx = f.x + f.w / 2;
  const footY = dy + drawH;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  // the violet glow behind the body
  const glowY = dy + drawH * 0.55;
  const glow = ctx.createRadialGradient(cx, glowY, 4, cx, glowY, drawH * 0.7);
  glow.addColorStop(0, "rgba(255, 43, 214, 0.35)");
  glow.addColorStop(0.5, VIOLET);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, glowY, drawH * 0.7, 0, Math.PI * 2);
  ctx.fill();

  // the cyan ring under the feet, the gap between him and the floor he has left
  ctx.globalAlpha = 0.6 * pulse;
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, footY + 8, f.w * 0.7, f.w * 0.18, 0, 0, Math.PI * 2);
  ctx.stroke();

  // magenta and cyan arcs spiralling up the body
  for (let i = 0; i < 3; i++) {
    const phase = t * 4 + (i * Math.PI * 2) / 3;
    ctx.globalAlpha = 0.8 * pulse;
    ctx.strokeStyle = i % 2 ? CYAN : MAGENTA;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const x = cx + Math.cos(phase + u * 4) * f.w * 0.45 * (1 - u * 0.3);
      const y = footY - u * drawH * 0.95;
      if (s === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}
