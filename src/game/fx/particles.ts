// Starburst + speed-line particle system with simple object pooling.

const MAX_PARTICLES = 80;

interface Particle {
  active: boolean;
  kind: "spark" | "line";
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // frames remaining
  maxLife: number;
  size: number;
  rot: number;
  color: string;
}

const pool: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
  active: false,
  kind: "spark",
  x: 0, y: 0, vx: 0, vy: 0,
  life: 0, maxLife: 1, size: 1, rot: 0,
  color: "white",
}));

function spawn(): Particle | null {
  for (const p of pool) if (!p.active) return p;
  return null;
}

const PALETTE = [
  "hsl(52, 100%, 60%)",  // electric yellow
  "hsl(330, 95%, 62%)",  // hot pink
  "hsl(0, 0%, 100%)",    // white
  "hsl(20, 100%, 60%)",  // orange
];

export function burstAt(x: number, y: number, intensity: 1 | 2 | 3 = 1) {
  const sparks = 6 + intensity * 5;
  const lines = 3 + intensity * 2;
  for (let i = 0; i < sparks; i++) {
    const p = spawn(); if (!p) break;
    const a = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * (2 + intensity * 1.5);
    p.active = true;
    p.kind = "spark";
    p.x = x; p.y = y;
    p.vx = Math.cos(a) * speed;
    p.vy = Math.sin(a) * speed - 0.5;
    p.maxLife = 14 + Math.floor(Math.random() * 10) + intensity * 4;
    p.life = p.maxLife;
    p.size = 2 + Math.random() * (1.5 + intensity);
    p.rot = 0;
    p.color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  }
  for (let i = 0; i < lines; i++) {
    const p = spawn(); if (!p) break;
    const a = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * (3 + intensity);
    p.active = true;
    p.kind = "line";
    p.x = x; p.y = y;
    p.vx = Math.cos(a) * speed;
    p.vy = Math.sin(a) * speed;
    p.maxLife = 8 + Math.floor(Math.random() * 6) + intensity * 2;
    p.life = p.maxLife;
    p.size = 6 + intensity * 4;
    p.rot = a;
    p.color = i % 2 ? "hsl(52, 100%, 65%)" : "hsl(330, 95%, 65%)";
  }
}

export function tickParticles() {
  for (const p of pool) {
    if (!p.active) continue;
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.9;
    p.vy = p.vy * 0.9 + (p.kind === "spark" ? 0.25 : 0);
    p.life--;
    if (p.life <= 0) p.active = false;
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D) {
  for (const p of pool) {
    if (!p.active) continue;
    const t = p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, t);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    if (p.kind === "spark") {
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
  for (const p of pool) p.active = false;
}