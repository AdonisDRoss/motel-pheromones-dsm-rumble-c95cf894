// The ninja's throwing star, drawn in code rather than from a sprite, so it never clips at a sprite cell's edge.
// Eight points (four long tips, four short notches), steel grey with a dark outline and a centre hole. It spins as it flies.

// the projectile spec the ninja's shuriken special uses (moves.js NINJA_SPECIALS), read by spawnProjectile
export const NINJA_STAR_SPEC = { anim: "ninjaStar", w: 26, h: 26, speed: 9, yOff: 12, dmg: 8, kb: 3, life: 70 };

export function drawShuriken(ctx, p) {
  const r = p.w / 2;
  ctx.save();
  ctx.translate(p.x + r, p.y + r);
  ctx.rotate((p.age ?? 0) * 0.5);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const d = i % 2 === 0 ? r : r * 0.36;
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.closePath();
  ctx.fillStyle = "#aeb8c4";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#14161c";
  ctx.stroke();
  // a light edge on one blade, so the spin reads
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -r * 0.8);
  ctx.strokeStyle = "#eef3f8";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = "#14161c";
  ctx.fill();
  ctx.restore();
}
