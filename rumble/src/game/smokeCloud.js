// Ninja's smoke bomb: where he vanishes, a cloud stays on the floor for a few seconds and hurts any foe who stands in it.
// It is spawned by placeHack (fighter.js), ticked from GameCanvas's step next to the hazards, drawn with the projectiles,
// and cleared at every reset.
import { applyHit } from "./fighter";

export const SMOKE_CLOUD_LIFE = 180; // ticks: 3 seconds at 60 fps
const CLOUD_HALF_W = 64; // half the cloud's width, in world px
const CLOUD_HEIGHT = 60; // how far up from the floor a fighter still counts as standing in the cloud
const CLOUD_HIT_GAP = 40; // ticks between one fighter's chip hits from the same cloud
const CLOUD_DAMAGE = 3; // small chip damage per hit

const clouds = [];

// a cloud on the floor under world point (x, footY), from the fighter `owner`, who is never hurt by it
export function spawnSmokeCloud(x, footY, owner) {
  const seeds = Array.from({ length: 7 }, () => ({
    dx: (Math.random() - 0.5) * 2 * CLOUD_HALF_W * 0.8,
    dy: -Math.random() * 30,
    r: 14 + Math.random() * 12,
    ph: Math.random() * Math.PI * 2,
  }));
  clouds.push({ x, footY, owner, age: 0, hitAt: new Map(), seeds });
}

// one step: the cloud ages, and each foe inside it takes a chip hit every CLOUD_HIT_GAP ticks
export function tickSmokeClouds(fighters) {
  for (let i = clouds.length - 1; i >= 0; i--) {
    const c = clouds[i];
    c.age++;
    if (c.age >= SMOKE_CLOUD_LIFE) {
      clouds.splice(i, 1);
      continue;
    }
    for (const f of fighters) {
      if (!f || f === c.owner || f.ko || f.invuln > 0) {
        continue;
      }
      const inside = f.x + f.w > c.x - CLOUD_HALF_W && f.x < c.x + CLOUD_HALF_W && f.y + f.h > c.footY - CLOUD_HEIGHT;
      if (!inside || c.age - (c.hitAt.get(f) ?? -Infinity) < CLOUD_HIT_GAP) {
        continue;
      }
      c.hitAt.set(f, c.age);
      applyHit(f, {
        x: f.x,
        y: f.y,
        w: f.w,
        h: f.h,
        damage: CLOUD_DAMAGE,
        knockback: 0,
        angle: 0,
        owner: { x: c.x - 15, y: f.y, w: 30, h: 40, facing: 1, attackKind: "heavy", move: null },
      });
    }
  }
}

// the cloud: white puffs that grow in, drift a little, and fade out over its last moments
export function drawSmokeClouds(ctx) {
  for (const c of clouds) {
    const fadeIn = Math.min(1, c.age / 12);
    const fadeOut = Math.min(1, (SMOKE_CLOUD_LIFE - c.age) / 40);
    const grow = 0.6 + 0.4 * Math.min(1, c.age / 20);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(fadeIn, fadeOut)) * 0.9;
    ctx.fillStyle = "#e8edf2";
    ctx.strokeStyle = "rgba(20, 22, 28, 0.55)";
    ctx.lineWidth = 2;
    for (const s of c.seeds) {
      const wob = Math.sin(c.age * 0.05 + s.ph) * 3;
      ctx.beginPath();
      ctx.arc(c.x + s.dx + wob, c.footY + s.dy, s.r * grow, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function resetSmokeClouds() {
  clouds.length = 0;
}
