import { getKeyedSprite, loadKeyedSprite } from "./sprites/loader";
import { FIGHTER_ANIMS } from "./sprites/manifest";

const projectiles = [];

export const resetProjectiles = () => {
  projectiles.length = 0;
};

export function spawnProjectile(owner, spec) {
  const dir = owner.facing;
  projectiles.push({ x: dir === 1 ? owner.x + owner.w : owner.x - spec.w, y: owner.y + spec.yOff, w: spec.w, h: spec.h, vx: dir * spec.speed, damage: spec.dmg, knockback: spec.kb, life: spec.life, age: 0, owner, anim: spec.anim });
}

export function updateProjectiles(fighters, onHit, hurtboxOf) {
  for (let idx = projectiles.length - 1; idx >= 0; idx--) {
    const p = projectiles[idx];
    p.x += p.vx;
    p.age++;
    if (p.anim === "bassToss" && !p.back && p.age >= p.life * 0.5) {
      p.back = true;
    }
    if (p.back && p.anim === "bassToss") {
      const gap = p.owner.x + p.owner.w / 2 - (p.x + p.w / 2);
      p.vx = (gap > 0 ? 1 : -1) * Math.max(7, Math.abs(p.vx) * 1.4);
      if (Math.abs(gap) < 26) {
        projectiles.splice(idx, 1);
        continue;
      }
    }
    let dead = p.age > p.life || p.x < -200 || p.x > 2600;
    if (!dead) {
      for (const f of fighters) {
        if (f === p.owner || f.ko) {
          continue;
        }
        const hb = hurtboxOf(f);
        if (hb && p.x < hb.x + hb.w && p.x + p.w > hb.x && p.y < hb.y + hb.h && p.y + p.h > hb.y) {
          const angle = p.vx > 0 ? -0.35 : Math.PI + 0.35;
          onHit(p.owner, f, { x: p.x, y: p.y, w: p.w, h: p.h, damage: p.damage, knockback: p.knockback, angle, owner: p.owner });
          dead = true;
          break;
        }
      }
    }
    if (dead) {
      projectiles.splice(idx, 1);
    }
  }
}

export function drawProjectiles(ctx) {
  for (const p of projectiles) {
    const anim = p.anim === "bassToss" ? null : FIGHTER_ANIMS[p.owner.id]?.[p.anim];
    if (!anim && p.anim === "hat") {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.rotate(p.age * 0.45);
      ctx.shadowColor = "hsl(290,100%,65%)";
      ctx.shadowBlur = 18;
      ctx.strokeStyle = "hsl(300,100%,72%)";
      ctx.lineWidth = 3;
      ctx.fillStyle = "#101010";
      ctx.beginPath();
      ctx.ellipse(0, 4, 24, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-12, -12, 24, 16);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "hsl(330,95%,62%)";
      ctx.fillRect(-12, -2, 24, 3);
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "stickThrow") {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.scale(p.vx < 0 ? -1 : 1, 1);
      ctx.rotate(p.age * 0.5);
      ctx.fillStyle = "#e9d7a8";
      ctx.strokeStyle = "#1a1408";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-22, -4, 44, 8, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "bassToss") {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.scale(p.vx < 0 ? -1 : 1, 1);
      ctx.rotate(p.age * 0.3);
      ctx.shadowColor = "hsl(85,100%,60%)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#14110d";
      ctx.strokeStyle = "hsl(85,100%,65%)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(4, -3, 24, 6);
      ctx.restore();
      continue;
    }
    if (!anim) {
      continue;
    }
    const img = getKeyedSprite(anim.url);
    if (!img) {
      loadKeyedSprite(anim.url).catch(() => {
      });
      continue;
    }
    const fw = Math.floor(img.width / anim.frames);
    const fh = img.height;
    const frame = Math.min(anim.frames - 1, Math.floor(p.age / 4));
    const dh = 150 * Math.max(1, fh / 128);
    const dw = dh * (fw / fh);
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    if (p.vx < 0) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, fw * frame, 0, fw, fh, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }
}
