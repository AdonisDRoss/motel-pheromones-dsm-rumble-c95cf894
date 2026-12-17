

import { ULT_SHARE } from "./classes";

const beams = [];

export const resetBeams = () => {
  beams.length = 0;
};

export function spawnBeam(owner, dx, dy) {
  const len = Math.hypot(dx, dy) || 1;
  beams.push({ x0: owner.x + owner.w / 2, y0: owner.y + owner.h * 0.38, dx: dx / len, dy: dy / len, age: 0, owner, hit: /* @__PURE__ */ new Set(), windup: 26, active: 36 });
}

export function updateBeams(fighters, onHit, hurtboxOf) {
  for (let idx = beams.length - 1; idx >= 0; idx--) {
    const b = beams[idx];
    b.age++;
    if (b.age > b.windup + b.active) {
      beams.splice(idx, 1);
      continue;
    }
    if (!(b.age < b.windup)) {
      for (const f of fighters) {
        if (f === b.owner || f.ko || b.hit.has(f)) {
          continue;
        }
        const hb = hurtboxOf(f);
        if (!hb) {
          continue;
        }
        const cx = hb.x + hb.w / 2;
        const cy = hb.y + hb.h / 2;
        const along = (cx - b.x0) * b.dx + (cy - b.y0) * b.dy;
        if (along < 0) {
          continue;
        }
        const px = b.x0 + b.dx * along;
        const py = b.y0 + b.dy * along;
        if (Math.hypot(cx - px, cy - py) < hb.h / 2 + 26) {
          b.hit.add(f);
          onHit(b.owner, f, { x: cx, y: cy, w: 4, h: 4, damage: Math.round(f.maxHp * ULT_SHARE), share: ULT_SHARE, knockback: 9, angle: Math.atan2(b.dy, b.dx), owner: b.owner });
        }
      }
    }
  }
}

export const snapshotBeams = () => beams.map((b) => ({ ...b }));

export function drawBeams(ctx, list = beams) {
  for (const b of list) {
    const x1 = b.x0 + b.dx * 2e3;
    const y1 = b.y0 + b.dy * 2e3;
    ctx.save();
    if (b.age < b.windup) {
      ctx.setLineDash([10, 10]);
      ctx.strokeStyle = `hsla(48,100%,75%,${0.35 + 0.35 * (b.age / b.windup)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x0, b.y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    } else {
      const fade = 1 - (b.age - b.windup) / b.active;
      ctx.shadowColor = "hsl(48,100%,70%)";
      ctx.shadowBlur = 30;
      ctx.lineCap = "round";
      ctx.strokeStyle = `hsla(50,100%,96%,${0.95 * fade})`;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(b.x0, b.y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = `hsla(48,100%,70%,${0.6 * fade})`;
      ctx.lineWidth = 46;
      ctx.beginPath();
      ctx.moveTo(b.x0, b.y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }
}
