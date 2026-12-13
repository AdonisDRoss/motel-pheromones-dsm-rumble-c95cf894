// Smoke and sparks at a door that breaks. A burst of sparks flies out on the break; the smoke drifts up from the
// door and thins out. breakout.js starts a burst, ticks it every frame, and clears it when a round resets; the stage
// that holds the door draws it.
const sparks = [];
const smoke = [];

const rnd = (a, b) => a + Math.random() * (b - a);

// a burst at world point (x, y): sparks thrown up and out, and a few puffs of smoke
export function burstDoorFx(x, y) {
  for (let i = 0; i < 16; i++) {
    const a = rnd(-Math.PI * 0.92, -Math.PI * 0.08);
    const s = rnd(2, 6.5);
    const life = Math.round(rnd(18, 30));
    sparks.push({ x, y: y + rnd(-10, 10), vx: Math.cos(a) * s, vy: Math.sin(a) * s, life, max: life });
  }
  for (let i = 0; i < 8; i++) {
    const life = Math.round(rnd(70, 95));
    smoke.push({ x: x + rnd(-16, 16), y: y + rnd(-44, 44), vx: rnd(-0.45, 0.45), vy: rnd(-1, -0.35), r: rnd(10, 16), life, max: life });
  }
}

// one frame: sparks fall under gravity, smoke drifts up and grows
export function tickDoorFx() {
  for (const p of sparks) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.3;
    p.life--;
  }
  for (const p of smoke) {
    p.x += p.vx;
    p.y += p.vy;
    p.r += 0.28;
    p.life--;
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    if (sparks[i].life <= 0) sparks.splice(i, 1);
  }
  for (let i = smoke.length - 1; i >= 0; i--) {
    if (smoke[i].life <= 0) smoke.splice(i, 1);
  }
}

// drawn in world space, over the door
export function drawDoorFx(ctx) {
  ctx.save();
  for (const p of smoke) {
    // a soft puff: opaque at its middle, fading to nothing at its edge
    const a = (p.life / p.max) * 0.85;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    g.addColorStop(0, `rgba(160,152,150,${a.toFixed(3)})`);
    g.addColorStop(1, "rgba(160,152,150,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = "round";
  for (const p of sparks) {
    const a = p.life / p.max;
    ctx.strokeStyle = `rgba(255,${Math.round(190 + 60 * a)},110,${a.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 1.6, p.y - p.vy * 1.6);
    ctx.stroke();
  }
  ctx.restore();
}

export function clearDoorFx() {
  sparks.length = 0;
  smoke.length = 0;
}

// how many sparks and puffs are alive (the breakout checks use this)
export function doorFxCount() {
  return sparks.length + smoke.length;
}
