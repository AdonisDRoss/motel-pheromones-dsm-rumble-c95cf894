// The Tavern: the mosher, one guy running round a circle in the mosh pit on the floor in front of the band. Every thirty seconds
// he runs one full lap, starting and ending at 9 o'clock (the left end of the ring), the same ring as the upload art
// (tools/sprites/boggs/cut.py). Back at 9 o'clock he runs off the left of the screen, then is off screen until the next lap.
// He is drawn at the fighters' size (no depth scaling). The ring is flattened so its front stays above the floor's squared-off
// edge at the bottom of the room (about y 549 in boggs-bg.webp), so his feet never go below it.
// Depth: a fighter whose feet are lower on screen than the mosher's draws over him; a fighter higher up draws behind him.
// At the left and right of the screen, a standing fighter who touches him drops to a knee: no damage, and they can't act until the knee hold runs out. He keeps going round.
// The knee is a hit-stun hold, not a kneel frame, because the sprite sets have no kneel yet.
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
const MOSHER_IMG = { left: load(leftArt), front: load(frontArt), right: load(rightArt), back: load(backArt) };
const ready = (im) => im && im.complete && im.naturalWidth;

// the strip's cells (cut.py): four frames, each CELL_W x CELL_H, figures bottom-centred on the cell's bottom edge
const CELL_W = 146;
const CELL_H = 189;
const FRAMES = 4;
// he is the same height as the band: 138 px on screen (the band's figures are cut to 209 px, times the room scale K = 122 / 185 ≈ 0.66).
// His art's figure is 185 px.
const FIG_H = 138; // his figure height on screen
const SCALE = FIG_H / 185;
const HIT_W = 36 * SCALE; // his hit strip, centred on the figure

// he only touches a fighter at the left and right of the screen, not while he runs past in front of or behind them
const SIDE_LEFT = 256;
const SIDE_RIGHT = 768;

// the cycle, in ticks at 60 a second: a lap of the ring, then the run off the right, then off screen until the next lap
const LAP_TICKS = 600; // the full lap: ten seconds
const RUN_TICKS = 150; // the run from 9 o'clock off the left of the screen: two and a half seconds
const CYCLE_TICKS = 1800; // thirty seconds from one lap to the next
const RUN_END_X = -60; // he's off the left edge once he's past this
const FRAME_RATE = 8; // the mosher's animation, frames a second

// the ring (the same numbers the pit preview used): the centre and the two radii
const CX = 395;
const RX = 405;
const CY = 505; // the ring's centre: the front of the ring is CY + RY = 545, above the floor's edge (about 549)
const RY = 40;

const KNEE_TICKS = 40; // how long a touched fighter stays on the knee (can't act)
const KB = 1.5;
// the mosher is nobody's attack: he hits with no damage, and the knockback is only a nudge away from him
const OWNER = { x: CX, y: CY, w: 40, h: 40, facing: 1, attackKind: "light", move: null };

// his feet height this frame, set before the fighters are drawn (drawHazards runs first), read by boggsOverFront
let mosherFeetY = 0;

export function makeBoggsHazards() {
  return [{ kind: "pit", t: 0 }];
}

// where the mosher is on the ring at lap fraction p: the feet point, and which face to show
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

// where he is this tick: on the ring for the lap (starting at 9 o'clock, p = 0.5), then running left off the screen from
// 9 o'clock, then off screen (visible false) for the rest of the thirty seconds
function mosherAt(hz) {
  const phase = hz.t % CYCLE_TICKS;
  if (phase < LAP_TICKS) {
    return { ...ringAt(0.5 + phase / LAP_TICKS), visible: true };
  }
  if (phase < LAP_TICKS + RUN_TICKS) {
    const start = CX - RX; // 9 o'clock, the left end of the ring
    const k = (phase - LAP_TICKS) / RUN_TICKS;
    return { x: start + (RUN_END_X - start) * k, y: CY, face: "left", visible: true };
  }
  return { x: 0, y: CY, face: "left", visible: false };
}

// the depth rule the stage uses: a fighter whose feet are lower than his draws over him, otherwise behind him
export function boggsOverFront(f) {
  return f.y + f.h > mosherFeetY;
}

// called from drawHazards, which runs before the fighters are drawn: sets the feet height the depth test reads
export function setBoggsDepth(list) {
  for (const hz of list) {
    if (hz.kind === "pit" && mosherAt(hz).visible) {
      mosherFeetY = mosherAt(hz).y;
    }
  }
}

function kneelFighters(hz, fighters) {
  const m = mosherAt(hz);
  if (!m.visible) {
    return;
  }
  markGround(m.x - HIT_W / 2, m.y - FIG_H, HIT_W, FIG_H);
  if (m.x > SIDE_LEFT && m.x < SIDE_RIGHT) {
    return;
  }
  for (const f of fighters) {
    // only a standing fighter kneels: a fighter in the air or already hit keeps going as it is
    if (!f.onGround || f.ko || f.invuln > 0 || f.hitstun > 0) {
      continue;
    }
    if (!rectsOverlap(m.x - HIT_W / 2, m.y - FIG_H, HIT_W, FIG_H, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
      continue;
    }
    const away = f.x + f.w / 2 < m.x ? Math.PI : 0;
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: 0, knockback: KB, angle: away, owner: OWNER });
    f.hitstun = KNEE_TICKS;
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

// the mosher is drawn in the stage's front pass, between the fighters who stand behind him and the ones who stand in front
export function drawBoggsMosher(ctx, list) {
  for (const hz of list) {
    if (hz.kind !== "pit") {
      continue;
    }
    const m = mosherAt(hz);
    const img = MOSHER_IMG[m.face];
    if (!m.visible || !ready(img)) {
      continue;
    }
    const frame = Math.floor((hz.t * FRAME_RATE) / 60) % FRAMES;
    const w = CELL_W * SCALE;
    const h = CELL_H * SCALE;
    ctx.drawImage(img, frame * CELL_W, 0, CELL_W, CELL_H, m.x - w / 2, m.y - h, w, h);
  }
}
