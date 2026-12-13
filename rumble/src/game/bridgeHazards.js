// Rider Way Bridge hazard: a cyclist rides the deck from right to left. He knocks down anyone in
// his path. Jump over him, block him, or hit him first and he wipes out.
// Art: bridge-skater.webp (4 ride frames), bridge-wipeout.webp (wheelie, fly, bike down, man down).
import { applyHit, getActiveHitbox, rectsOverlap } from "./fighter";
import rideArt from "../assets/stages/bridge-skater.webp";
import wipeArt from "../assets/stages/bridge-wipeout.webp";
import { BRIDGE_FLOOR, DECK_L, DECK_R } from "./stages/Stage_06_Bridge";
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
const rideImg = load(rideArt);
const wipeImg = load(wipeArt);
// cell sizes in sheet px, and world units per sheet px
const RIDE = { frames: 4, w: 300, h: 224, px: 0.44 };
const WIPE = { frames: 4, w: 360, h: 262, px: 0.37 };
const CYCLIST_LIFT = 0; // wheels sit on the deck surface (tuned against the fighters' feet)

const SPEED = 4.4;
const WARN = 90;
const FLIGHT_FRAMES = [12, 24, 10]; // wheelie, fly, bike down (frame 3, the man down, holds to the end)

export function makeBridgeHazards() {
  return [{ kind: "cyclist", stage: "bridge", phase: "idle", t: -300, x: 0, y: 0, frame: 0, hit: [], alpha: 1 }];
}

function cyclistBox(hz) {
  return { x: hz.x - 30, y: hz.y - 92, w: 60, h: 92 };
}

function wipeout(hz, fromX, out, f) {
  hz.phase = "wipe";
  hz.t = 0;
  hz.vx = fromX < hz.x ? 3 : -3;
  hz.vy = -5;
  hz.alpha = 1;
  out.push({ x: hz.x, y: hz.y - 40, fighter: f, kind: "cyclist", weight: "heavy" });
}

export function tickBridgeHazards(list, fighters) {
  const out = [];
  const hz = list.find((h) => h.kind === "cyclist");
  if (!hz) {
    return out;
  }
  hz.t++;
  switch (hz.phase) {
    case "idle":
      if (hz.t > 0) {
        hz.phase = "warn";
        hz.t = 0;
        hz.x = DECK_R + 10; // start at the right pier, inside the stage so the camera can show him
        hz.y = BRIDGE_FLOOR;
        hz.frame = 0;
        hz.alpha = 1;
        hz.hit = [];
      }
      break;
    case "warn":
      if (hz.t >= WARN) {
        hz.phase = "ride";
        hz.t = 0;
      }
      break;
    case "ride":
      hz.x -= SPEED;
      hz.frame = Math.floor(hz.t / 7) % 4;
      if (hz.x < DECK_L - 10) {
        hz.phase = "idle";
        hz.t = -pace(480 + Math.floor(Math.random() * 300));
      }
      break;
    case "wipe": {
      hz.x += hz.vx;
      if (hz.vy < 0 || hz.y < BRIDGE_FLOOR) {
        hz.vy += 0.5;
        hz.y = Math.min(BRIDGE_FLOOR, hz.y + hz.vy);
      } else {
        hz.vx *= 0.85;
      }
      const air = FLIGHT_FRAMES[0] + FLIGHT_FRAMES[1];
      hz.frame = hz.t < FLIGHT_FRAMES[0] ? 0 : hz.t < air ? 1 : hz.t < air + FLIGHT_FRAMES[2] ? 2 : 3;
      if (hz.t > 170) {
        hz.alpha = Math.max(0, 1 - (hz.t - 170) / 30);
      }
      if (hz.t > 200) {
        hz.phase = "idle";
        hz.t = -pace(480 + Math.floor(Math.random() * 300));
      }
      break;
    }
  }
  if (hz.phase === "ride") {
    const box = cyclistBox(hz);
    markGround(box.x, box.y, box.w, box.h); // the CPU keeps out of his path (hazardZones.js)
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
      out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "cyclist", weight: "heavy" });
    }
  }
  return out;
}

export function drawBridgeHazards(ctx, list) {
  const hz = list.find((h) => h.kind === "cyclist");
  if (!hz || hz.phase === "idle") {
    return;
  }
  const wiping = hz.phase === "wipe";
  const img = wiping ? wipeImg : rideImg;
  const def = wiping ? WIPE : RIDE;
  if (!img || !img.complete || !img.naturalWidth) {
    return;
  }
  ctx.save();
  ctx.globalAlpha = hz.alpha ?? 1;
  // the sheets already face left, the way he rides, so no flip
  ctx.translate(hz.x, hz.y - CYCLIST_LIFT);
  const dw = def.w * def.px;
  const dh = def.h * def.px;
  ctx.drawImage(img, hz.frame * def.w, 0, def.w, def.h, -dw / 2, -dh, dw, dh);
  ctx.restore();
  if (hz.phase === "warn" && Math.floor(hz.t / 8) % 2 === 0) {
    // heads up: he's about to come across the deck
    ctx.save();
    ctx.font = "bold 22px Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#000";
    ctx.fillStyle = "#ff3db4";
    ctx.strokeText("!", hz.x, hz.y - 100);
    ctx.fillText("!", hz.x, hz.y - 100);
    ctx.restore();
  }
}
