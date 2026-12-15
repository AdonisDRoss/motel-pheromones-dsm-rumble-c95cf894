// Boggs the Tavern: the mosh pit on the floor in front of the band. Eight fans run round an ellipse, one lap every ten seconds,
// the same pit as the upload art (tools/sprites/boggs/cut.py). The front of the ring runs off the bottom of the screen, and the
// fans nearer the back are drawn first, so the ones in front overlap them.
// A standing fighter who touches a fan drops to a knee: no damage, and they can't act until the knee hold runs out. The fan
// keeps going round. The knee is a hit-stun hold, not a kneel frame, because the sprite sets have no kneel yet.
// Every number here is a placeholder, to be tuned by feel.
import { applyHit, rectsOverlap } from "./fighter";
import { markGround } from "./hazardZones";
import leftArt from "../assets/stages/boggs-fan-left.webp";
import frontArt from "../assets/stages/boggs-fan-front.webp";
import rightArt from "../assets/stages/boggs-fan-right.webp";
import backArt from "../assets/stages/boggs-fan-back.webp";

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const img = new Image();
  img.src = src;
  return img;
};
const FAN_IMG = { left: load(leftArt), front: load(frontArt), right: load(rightArt), back: load(backArt) };
const ready = (im) => im && im.complete && im.naturalWidth;

// the strip's cells (cut.py): four frames, each CELL_W x CELL_H, figures bottom-centred on the cell's bottom edge
const CELL_W = 146;
const CELL_H = 189;
const FRAMES = 4;
const FAN_H = 185; // a fan's figure height before the depth scale
const FAN_HIT_W = 36; // the fan's hit strip, centred on the figure

const FANS = 8;
const LAP_TICKS = 600; // one lap of the ring: ten seconds at 60 ticks a second
const FRAME_RATE = 8; // the fans' animation, frames a second

// the ring (the same numbers the pit preview used): the centre, the two radii and the back and front edges
const CX = 395;
const RX = 405;
const CY = 540;
const RY = 85;
const TOP = CY - RY;
const BOT = CY + RY;

const KNEE_TICKS = 40; // how long a touched fighter stays on the knee (can't act)
const KB = 1.5;
// the fan is nobody's attack: it hits with no damage, and the knockback is only a nudge away from the fan
const OWNER = { x: CX, y: CY, w: 40, h: 40, facing: 1, attackKind: "light", move: null };

export function makeBoggsHazards() {
  return [{ kind: "pit", t: 0 }];
}

// where a fan is on the ring at lap fraction p: the feet point, and which face of the fan to show
function ringAt(p) {
  const th = -2 * Math.PI * p;
  const x = CX + RX * Math.cos(th);
  const y = CY + RY * Math.sin(th);
  const dx = 2 * Math.PI * RX * Math.sin(th);
  const dy = -2 * Math.PI * RY * Math.cos(th);
  const vertical = Math.abs(RY * Math.cos(th)) > Math.abs(RX * Math.sin(th));
  let face;
  if (vertical) {
    face = dy > 0 ? "front" : "back";
  } else {
    face = dx < 0 ? "left" : "right";
  }
  return { x, y, face };
}

function depthScale(y) {
  return Math.min(1.2, Math.max(0.8, 0.8 + (0.4 * (y - TOP)) / (BOT - TOP)));
}

// each fan's place this tick: its feet point, its face and its scale
function fansAt(hz) {
  const out = [];
  for (let k = 0; k < FANS; k++) {
    const p = (hz.t / LAP_TICKS + k / FANS) % 1;
    const at = ringAt(p);
    out.push({ ...at, k, sc: depthScale(at.y) });
  }
  return out;
}

function kneelFighters(hz, fighters) {
  for (const fan of fansAt(hz)) {
    const figH = FAN_H * fan.sc;
    markGround(fan.x - FAN_HIT_W / 2, fan.y - figH, FAN_HIT_W, figH);
    for (const f of fighters) {
      // only a standing fighter kneels: a fighter in the air or already hit keeps going as it is
      if (!f.onGround || f.ko || f.invuln > 0 || f.hitstun > 0) {
        continue;
      }
      if (!rectsOverlap(fan.x - (FAN_HIT_W * fan.sc) / 2, fan.y - figH, FAN_HIT_W * fan.sc, figH, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
        continue;
      }
      const away = f.x + f.w / 2 < fan.x ? Math.PI : 0;
      applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: 0, knockback: KB, angle: away, owner: OWNER });
      f.hitstun = KNEE_TICKS;
    }
  }
}

export function tickBoggsHazards(list, fighters) {
  for (const hz of list) {
    if (hz.kind !== "pit") {
      continue;
    }
    hz.t += 1;
    kneelFighters(hz, fighters);
  }
  return [];
}

export function drawBoggsHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind !== "pit") {
      continue;
    }
    const frame = Math.floor((hz.t * FRAME_RATE) / 60);
    // the back of the ring first, so the fans in front overlap them
    for (const fan of fansAt(hz).sort((a, b) => a.y - b.y)) {
      const img = FAN_IMG[fan.face];
      if (!ready(img)) {
        continue;
      }
      const idx = (frame + fan.k) % FRAMES;
      const dw = CELL_W * fan.sc;
      const dh = CELL_H * fan.sc;
      ctx.drawImage(img, idx * CELL_W, 0, CELL_W, CELL_H, fan.x - dw / 2, fan.y - dh, dw, dh);
    }
  }
}
