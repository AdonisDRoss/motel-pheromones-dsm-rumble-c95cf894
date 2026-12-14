// Buddy's Satellite Hijack: the sky laser. A shot first draws a reticle on the floor where the opponent was when Q was pressed,
// then a column falls from the sky and hits whoever is under it, and it bursts on the floor. It is a hit from above, so it
// can't be blocked (applyHit reads hb.sky). fighter.js starts a shot with spawnSatellite; GameCanvas runs updateSatellite and drawSatellite.
import laserTargetImg from "../assets/sprites/buddy/laserTarget.webp";
import skyLaserImg from "../assets/sprites/buddy/skyLaser.webp";
import laserImpactImg from "../assets/sprites/buddy/laserImpact.webp";
import { floorLineY } from "./stages/floorLine";

export const LASER_WINDUP = 28; // frames the reticle shows before the column falls
export const LASER_FIRE = 14; // frames the column stays down
// each shot takes one whole health bar colour: a layer is maxHp / hpLayers (a third of the bar, or a quarter for Halvorsen)
const COLUMN_HALF = 30; // half-width of the column's glow, in px

// the strips are cut at the engine scale (buddy_cut, cut_all.py): cell width and height per frame, 4 frames in a row
const FX = {
  target: { src: laserTargetImg, n: 4, w: 166, h: 108, dur: 7 },
  column: { src: skyLaserImg, n: 4, w: 53, h: 333, dur: 4 },
  impact: { src: laserImpactImg, n: 4, w: 158, h: 107, dur: 4 },
};

const images = {};
function imageFor(key) {
  if (!images[key]) {
    const img = new Image();
    img.src = FX[key].src;
    images[key] = img;
  }
  return images[key];
}

const shots = [];

export const resetSatellite = () => {
  shots.length = 0;
};

// a shot waits `delay` frames, then locks on x and fires
export function spawnSatellite(owner, x, delay = 0) {
  shots.push({ owner, x, age: -delay, hit: new Set() });
}

export function updateSatellite(fighters, onHit, hurtboxOf) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    s.age++;
    if (s.age < 0) {
      continue;
    }
    if (s.age === LASER_WINDUP) {
      // the column falls this frame: it hits whoever is under it
      for (const f of fighters) {
        if (f === s.owner || f.ko || s.hit.has(f)) {
          continue;
        }
        const hb = hurtboxOf(f);
        if (!hb) {
          continue;
        }
        const cx = hb.x + hb.w / 2;
        if (Math.abs(cx - s.x) < hb.w / 2 + COLUMN_HALF) {
          s.hit.add(f);
          onHit(s.owner, f, { x: cx, y: floorLineY() - 20, w: 4, h: 4, damage: Math.round(f.maxHp / (f.hpLayers ?? 3)), knockback: 6, angle: Math.PI / 2, owner: s.owner, sky: true });
        }
      }
    }
    if (s.age >= LASER_WINDUP + LASER_FIRE) {
      shots.splice(i, 1);
    }
  }
}

// draws one frame of a strip, its bottom centre on (cx, bottom)
function drawFrame(ctx, key, frame, cx, bottom, destW = FX[key].w, destH = FX[key].h) {
  const img = imageFor(key);
  if (!img.complete || !img.naturalWidth) {
    return;
  }
  const fx = FX[key];
  ctx.drawImage(img, frame * fx.w, 0, fx.w, fx.h, cx - destW / 2, bottom - destH, destW, destH);
}

export function drawSatellite(ctx) {
  const floor = floorLineY();
  for (const s of shots) {
    if (s.age < 0) {
      continue;
    }
    if (s.age < LASER_WINDUP) {
      // the reticle locks on the floor under the spot
      drawFrame(ctx, "target", Math.floor(s.age / FX.target.dur) % FX.target.n, s.x, floor);
      continue;
    }
    const t = s.age - LASER_WINDUP;
    // the column falls from the top of the stage to the floor, stretched to fit
    const img = imageFor("column");
    if (img.complete && img.naturalWidth) {
      const fx = FX.column;
      ctx.drawImage(img, (Math.floor(t / fx.dur) % fx.n) * fx.w, 0, fx.w, fx.h, s.x - 40, 0, 80, floor);
    }
    if (t < LASER_FIRE) {
      drawFrame(ctx, "impact", Math.floor(t / FX.impact.dur) % FX.impact.n, s.x, floor);
    }
  }
}
