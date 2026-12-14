

const MAX_PARTICLES = 80;

const pool = Array.from({ length: MAX_PARTICLES }, () => ({ active: false, kind: "spark", x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 1, rot: 0, color: "white" }));

function spawn() {
  for (const p of pool) {
    if (!p.active) {
      return p;
    }
  }
  return null;
}

const PALETTE = ["hsl(52, 100%, 60%)", "hsl(330, 95%, 62%)", "hsl(0, 0%, 100%)", "hsl(20, 100%, 60%)"];

export function burstAt(x, y, intensity = 1) {
  const sparks = 6 + intensity * 5;
  const lines = 3 + intensity * 2;
  for (let i = 0; i < sparks; i++) {
    const p = spawn();
    if (!p) {
      break;
    }
    const a = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * (2 + intensity * 1.5);
    p.active = true;
    p.kind = "spark";
    p.x = x;
    p.y = y;
    p.vx = Math.cos(a) * speed;
    p.vy = Math.sin(a) * speed - 0.5;
    p.maxLife = 14 + Math.floor(Math.random() * 10) + intensity * 4;
    p.life = p.maxLife;
    p.size = 2 + Math.random() * (1.5 + intensity);
    p.rot = 0;
    p.color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  }
  for (let i = 0; i < lines; i++) {
    const p = spawn();
    if (!p) {
      break;
    }
    const a = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * (3 + intensity);
    p.active = true;
    p.kind = "line";
    p.x = x;
    p.y = y;
    p.vx = Math.cos(a) * speed;
    p.vy = Math.sin(a) * speed;
    p.maxLife = 8 + Math.floor(Math.random() * 6) + intensity * 2;
    p.life = p.maxLife;
    p.size = 6 + intensity * 4;
    p.rot = a;
    p.color = i % 2 ? "hsl(52, 100%, 65%)" : "hsl(330, 95%, 65%)";
  }
}

// Donny's Rock It Fuel: a few white droplets of spit fly out of his mouth ahead of the flame. Visual only, no hit.
export function spitAt(x, y, dir) {
  for (let i = 0; i < 2; i++) {
    const p = spawn();
    if (!p) {
      break;
    }
    p.active = true;
    p.kind = "spit";
    p.x = x + (Math.random() - 0.5) * 4;
    p.y = y + (Math.random() - 0.5) * 4;
    p.vx = dir * (2 + Math.random() * 2.5);
    p.vy = -(1 + Math.random() * 2);
    p.maxLife = 12 + Math.floor(Math.random() * 7);
    p.life = p.maxLife;
    p.size = 1.6 + Math.random() * 1.2;
    p.rot = 0;
    p.color = "hsl(0, 0%, 100%)";
  }
}

export function tickParticles() {
  for (const p of pool) {
    if (p.active) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.9;
      p.vy = p.vy * 0.9 + (p.kind === "spark" ? 0.25 : p.kind === "spit" ? 0.3 : 0);
      p.life--;
      if (p.life <= 0) {
        p.active = false;
      }
    }
  }
}

export const snapshotParticles = () => pool.filter((p) => p.active).map((p) => ({ ...p }));

export function drawParticles(ctx, list = pool) {
  for (const p of list) {
    if (!p.active) {
      continue;
    }
    const t = p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, t);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    if (p.kind === "spit") {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.6 + t * 0.4), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === "spark") {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const s = p.size * (0.4 + t * 0.6);
      ctx.fillRect(-s / 2, -s / 2, s, s);
    } else {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(p.size * (0.5 + t * 0.5), 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function resetParticles() {
  for (const p of pool) {
    p.active = false;
  }
}
