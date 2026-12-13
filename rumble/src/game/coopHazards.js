// Chicken Coop hazard: a skater waits on the half-pipe deck, drops in, and rides the
// whole floor right to left. He knocks down anyone standing in his way. Jump over him,
// block him, or hit him first and he wipes out.
import { applyHit, getActiveHitbox, rectsOverlap } from "./fighter";
import skaterArt from "../assets/stages/coop-skater.webp";
import wipeArt from "../assets/stages/coop-wipeout.webp";
import { COOP_FLOOR, coopAt } from "./stages/Stage_04_ChickenCoop";
import { pace } from "./hazardPace";
import { markGround } from "./hazardZones";

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
const skaterImg = load(skaterArt);
const wipeImg = load(wipeArt);
const SK = { frames: 8, w: 120, h: 145, px: 0.66 }; // px = world units per sheet px
const WP = { frames: 3, w: 369, h: 198, px: 0.43 };

// half-pipe drop-in path, painting coords (bezier down the transition)
const P = [[1745, 316], [1705, 585], [1560, 597], [1460, 597]];
const LAND_X = 1380; // where he hits the front floor (painting x)
const SPEED = 5.2;
const DROP = 34;
const DESCEND = 10;
const WARN = 80;

const bez = (t) => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((i) => k.reduce((s, kk, j) => s + kk * P[j][i], 0));
};
const bezTan = (t) => {
  const u = 1 - t;
  const k = [-3 * u * u, 3 * u * u - 6 * u * t, 6 * u * t - 3 * t * t, 3 * t * t];
  return [0, 1].map((i) => k.reduce((s, kk, j) => s + kk * P[j][i], 0));
};

export function makeCoopHazards() {
  return [{ kind: "skater", stage: "coop", phase: "idle", t: -300, x: 0, y: 0, rot: 0, frame: 0, hit: [], flipped: false, alpha: 1 }];
}

function skaterBox(hz) {
  return { x: hz.x - 20, y: hz.y - 66, w: 40, h: 64 };
}

function wipeout(hz, fromX, out, f) {
  hz.phase = "wipe";
  hz.t = 0;
  hz.vx = fromX < hz.x ? 3.2 : -3.2;
  hz.vy = -5.5;
  hz.rot = 0;
  out.push({ x: hz.x, y: hz.y - 26, fighter: f, kind: "skater", weight: "heavy" });
}

export function tickCoopHazards(list, fighters) {
  const out = [];
  const hz = list.find((h) => h.kind === "skater");
  if (!hz) {
    return out;
  }
  hz.t++;
  switch (hz.phase) {
    case "idle":
      if (hz.t > 0) {
        hz.phase = "warn";
        hz.t = 0;
        const top = coopAt(P[0][0] + 28, P[0][1]);
        hz.x = top.x;
        hz.y = top.y;
        hz.rot = 0;
        hz.frame = 0;
        hz.alpha = 1;
        hz.hit = [];
        hz.flipped = false;
      }
      break;
    case "warn":
      if (hz.t >= WARN) {
        hz.phase = "drop";
        hz.t = 0;
      }
      break;
    case "drop": {
      const s = Math.min(1, hz.t / DROP);
      const e = s * s * (1.6 - 0.6 * s); // speeds up as he drops
      const [px, py] = bez(e);
      const [tx, ty] = bezTan(Math.max(0.02, e));
      const p = coopAt(px, py);
      hz.x = p.x;
      hz.y = p.y;
      // board follows the ramp surface (he's heading left, so the tangent points left/down)
      hz.rot = Math.atan2(-ty, -tx);
      hz.frame = 1;
      if (s >= 1) {
        hz.phase = "descend";
        hz.t = 0;
        hz.rot = 0;
      }
      break;
    }
    case "descend": {
      const s = Math.min(1, hz.t / DESCEND);
      const a = coopAt(P[3][0], P[3][1]);
      const b = coopAt(LAND_X, 0);
      hz.x = a.x + (b.x - a.x) * s;
      hz.y = a.y + (COOP_FLOOR - a.y) * s;
      hz.frame = 2;
      if (s >= 1) {
        hz.phase = "ride";
        hz.t = 0;
      }
      break;
    }
    case "ride": {
      hz.x -= SPEED;
      hz.y = COOP_FLOOR;
      hz.frame = 2 + (Math.floor(hz.t / 6) % 2);
      // a kickflip around the middle of the room
      if (!hz.flipped && hz.x < coopAt(868, 0).x) {
        hz.flipped = true;
        hz.flipT = 0;
      }
      if (hz.flipT !== undefined && hz.flipT < 34) {
        const k = hz.flipT / 26;
        hz.y = COOP_FLOOR - (hz.flipT < 26 ? Math.sin(k * Math.PI) * 26 : 0);
        hz.frame = hz.flipT < 10 ? 4 : hz.flipT < 22 ? 5 : 6;
        hz.flipT++;
      }
      if (hz.x < coopAt(184, 0).x) {
        hz.frame = 7;
      }
      if (hz.x < -80) {
        hz.phase = "idle";
        hz.t = -pace(560 + Math.floor(Math.random() * 300));
      }
      break;
    }
    case "wipe": {
      hz.x += hz.vx;
      if (hz.y < COOP_FLOOR || hz.vy < 0) {
        hz.vy += 0.5;
        hz.y = Math.min(COOP_FLOOR, hz.y + hz.vy);
        hz.frame = 0;
      } else {
        hz.vx *= 0.85;
        hz.frame = hz.t < 50 ? 1 : 2;
      }
      if (hz.t > 170) {
        hz.alpha = Math.max(0, 1 - (hz.t - 170) / 30);
      }
      if (hz.t > 200) {
        hz.phase = "idle";
        hz.t = -pace(560 + Math.floor(Math.random() * 300));
      }
      break;
    }
  }
  if (hz.phase === "descend" || hz.phase === "ride") {
    const box = skaterBox(hz);
    markGround(box.x, box.y, box.w, box.h); // the CPU keeps out of his way (hazardZones.js)
    for (const f of fighters) {
      if (f.ko) {
        continue;
      }
      // hit him first and he eats it
      const hb = getActiveHitbox(f);
      if (hb && rectsOverlap(hb.x, hb.y, hb.w, hb.h, box.x, box.y, box.w, box.h)) {
        wipeout(hz, f.x + f.w / 2, out, f);
        return out;
      }
      if (hz.hit.includes(f.id) || f.invuln > 0 || !rectsOverlap(f.x, f.y, f.w, f.h, box.x, box.y, box.w, box.h)) {
        continue;
      }
      hz.hit.push(f.id);
      if (f.blocking && f.onGround) {
        // braced for it: he bounces off and crashes
        f.vx = -2.5;
        wipeout(hz, f.x + f.w / 2, out, f);
        return out;
      }
      const owner = { x: hz.x, y: f.y, w: 30, h: 40, facing: -1, attackKind: "heavy", move: null };
      applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: 9, knockback: 8, angle: Math.PI + 0.7, owner });
      f.floorTimer = 30;
      out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "skater", weight: "heavy" });
    }
  }
  return out;
}

export function drawCoopHazards(ctx, list) {
  const hz = list.find((h) => h.kind === "skater");
  if (!hz || hz.phase === "idle") {
    return;
  }
  const wiping = hz.phase === "wipe";
  const img = wiping ? wipeImg : skaterImg;
  const def = wiping ? WP : SK;
  if (!img || !img.complete || !img.naturalWidth) {
    return;
  }
  ctx.save();
  ctx.globalAlpha = hz.alpha ?? 1;
  ctx.translate(hz.x, hz.y);
  ctx.rotate(hz.rot || 0);
  const dw = def.w * def.px;
  const dh = def.h * def.px;
  ctx.drawImage(img, hz.frame * def.w, 0, def.w, def.h, -dw / 2, -dh, dw, dh);
  ctx.restore();
  if (hz.phase === "warn" && Math.floor(hz.t / 8) % 2 === 0) {
    // heads up: he's about to drop in
    ctx.save();
    ctx.font = "bold 22px Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#000";
    ctx.fillStyle = "#ff3db4";
    ctx.strokeText("!", hz.x, hz.y - SK.h * SK.px - 4);
    ctx.fillText("!", hz.x, hz.y - SK.h * SK.px - 4);
    ctx.restore();
  }
}
