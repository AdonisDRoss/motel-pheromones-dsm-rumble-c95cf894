// LMNOP warehouse hazards: the automatic carousel press (far left) and the flash
// dryer heat lamp above it, plus the ink splats they throw.
import { applyHit } from "./fighter";
import pressArt from "../assets/stages/lmnop-press.webp";
import inkArt from "../assets/stages/lmnop-ink.webp";
import { LMNOP_DRYER, LMNOP_PRESS } from "./stages/Stage_03_Lmnop";
import { pace } from "./hazardPace";
import { markGround, markOverhead } from "./hazardZones";
import { STAGE_H } from "./types";

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
const pressImg = load(pressArt);
const inkImg = load(inkArt);
const PRESS_CELL = { w: 213, h: 175 };
const INK_CELL = { w: 214, h: 108 };

// press cycle, in frames (60 = 1 s)
const PRESS = { idle: pace(170), index: 36, lock: 54, stroke: 24, lift: 24 };
const PS = LMNOP_PRESS.scale; // press art scale vs the cut sprite
const PRESS_REACH = Math.round(98 * PS); // half-width of the danger zone around the press centre
const DRYER = { off: 380, warn: 60, on: 90 };

export function makeLmnopHazards() {
  return [
    { kind: "press", stage: "lmnop", x: LMNOP_PRESS.x, reach: PRESS_REACH, footY: LMNOP_PRESS.footY, phase: "idle", t: 140, hit: [] },
    { kind: "dryer", stage: "lmnop", x: LMNOP_DRYER.x, w: LMNOP_DRYER.w, lampY: LMNOP_DRYER.lampY, phase: "off", t: 240, tick: 0 },
  ];
}

function overlapsZone(f, x0, x1) {
  return f.x + f.w > x0 && f.x < x1;
}

function hazardHit(f, hz, dmg, kb, upward, out, weight, ink) {
  const fromLeft = f.x + f.w / 2 >= hz.x;
  const angle = fromLeft ? -upward : Math.PI + upward;
  const owner = { x: hz.x - 20, y: f.y, w: 40, h: 40, facing: fromLeft ? 1 : -1, attackKind: "heavy", move: null };
  f.blocking = false; // machinery doesn't care about your guard
  applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: dmg, knockback: kb, angle, owner });
  if (ink) {
    f.inkTimer = 200;
  }
  out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: hz.kind, weight });
}

function tickPress(hz, list, fighters, out) {
  hz.t--;
  if (hz.t > 0) {
    // the press's zone while its arms swing and while it comes down (hazardZones.js)
    if (hz.phase === "index" || hz.phase === "stroke") {
      const h = (hz.phase === "index" ? 80 : 120) * PS;
      markGround(hz.x - PRESS_REACH, hz.footY - h, 2 * PRESS_REACH, h);
    }
    if (hz.phase === "index") {
      // arms swinging round: shove anyone standing in the press zone
      for (const f of fighters) {
        if (!f.ko && f.invuln <= 0 && !hz.hit.includes(f.id) && f.y + f.h > hz.footY - 80 * PS && overlapsZone(f, hz.x - PRESS_REACH, hz.x + PRESS_REACH)) {
          hz.hit.push(f.id);
          hazardHit(f, hz, 4, 5.5, 0.35, out, "jab", false);
        }
      }
    }
    return;
  }
  const next = { idle: "index", index: "lock", lock: "stroke", stroke: "lift", lift: "idle" }[hz.phase];
  hz.phase = next;
  hz.t = PRESS[next];
  hz.hit = [];
  if (next === "stroke") {
    // heads slam down: big hit + ink for anyone caught under them
    for (const f of fighters) {
      if (!f.ko && f.invuln <= 0 && f.y + f.h > hz.footY - 120 * PS && overlapsZone(f, hz.x - PRESS_REACH, hz.x + PRESS_REACH)) {
        hazardHit(f, hz, 14, 9, 0.9, out, "heavy", true);
        list.push({ kind: "ink", stage: "lmnop", x: f.x + f.w / 2, y: f.y + f.h * 0.4, age: 0, life: 30 });
      }
    }
    list.push({ kind: "ink", stage: "lmnop", x: hz.x - 70 * PS, y: hz.footY - 95 * PS, age: 0, life: 24, small: true });
    list.push({ kind: "ink", stage: "lmnop", x: hz.x + 70 * PS, y: hz.footY - 95 * PS, age: 0, life: 24, small: true });
  }
}

function tickDryer(hz, fighters, out) {
  hz.t--;
  // the lamp's column is a hazard from its warning to the end of its burst, for anyone under it or in the air (hazardZones.js)
  if (hz.phase === "warn" || hz.phase === "on") {
    markGround(hz.x - hz.w / 2, 0, hz.w, STAGE_H);
    markOverhead(hz.x - hz.w / 2, 0, hz.w, STAGE_H);
  }
  if (hz.phase === "on") {
    hz.tick++;
    if (hz.tick % 30 === 1) {
      for (const f of fighters) {
        if (!f.ko && f.invuln <= 0 && overlapsZone(f, hz.x - hz.w / 2, hz.x + hz.w / 2)) {
          hazardHit(f, hz, 5, 3, 0.6, out, "jab", false);
          f.flashStage = "red";
          f.flashTimer = 10;
        }
      }
    }
  }
  if (hz.t <= 0) {
    hz.phase = { off: "warn", warn: "on", on: "off" }[hz.phase];
    hz.t = DRYER[hz.phase];
    hz.tick = 0;
  }
}

export function tickLmnopHazards(list, fighters) {
  const out = [];
  for (const f of fighters) {
    if (f.inkTimer > 0) {
      f.inkTimer--;
    }
  }
  for (const hz of [...list]) {
    if (hz.kind === "press") {
      tickPress(hz, list, fighters, out);
    } else if (hz.kind === "dryer") {
      tickDryer(hz, fighters, out);
    } else if (hz.kind === "ink") {
      hz.age++;
      if (hz.age >= hz.life) {
        list.splice(list.indexOf(hz), 1);
      }
    }
  }
  return out;
}

function pressFrame(hz) {
  const p = 1 - hz.t / PRESS[hz.phase];
  switch (hz.phase) {
    case "index":
      return Math.min(2, Math.floor(p * 3));
    case "lock":
      return 3;
    case "stroke":
      return p < 0.5 ? 4 : 5;
    case "lift":
      return p < 0.5 ? 6 : 7;
    default:
      return 7;
  }
}

export function drawLmnopHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "dryer") {
      const glow = hz.phase === "on" ? 1 : hz.phase === "warn" ? (Math.floor(hz.t / 6) % 2 ? 0.55 : 0.1) : 0;
      if (glow > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const g = ctx.createLinearGradient(0, hz.lampY, 0, 500);
        g.addColorStop(0, `hsla(18,100%,60%,${0.55 * glow})`);
        g.addColorStop(1, "hsla(10,100%,50%,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(hz.x - 22, hz.lampY);
        ctx.lineTo(hz.x + 22, hz.lampY);
        ctx.lineTo(hz.x + hz.w / 2, 496);
        ctx.lineTo(hz.x - hz.w / 2, 496);
        ctx.closePath();
        ctx.fill();
        if (hz.phase === "on") {
          // heat shimmer lines
          ctx.strokeStyle = "hsla(30,100%,70%,0.35)";
          ctx.lineWidth = 2;
          for (let i = 0; i < 5; i++) {
            const lx = hz.x - hz.w / 2 + 14 + i * (hz.w - 28) / 4;
            ctx.beginPath();
            for (let y = hz.lampY + 20; y < 490; y += 10) {
              const wob = Math.sin((y + hz.t * 4 + i * 30) / 14) * 4;
              if (y === hz.lampY + 20) {
                ctx.moveTo(lx + wob, y);
              } else {
                ctx.lineTo(lx + wob, y);
              }
            }
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }
  }
  for (const hz of list) {
    if (hz.kind === "press") {
      // red danger zone on the floor while the heads are about to drop
      if (hz.phase === "lock") {
        const a = Math.floor(hz.t / 6) % 2 ? 0.35 : 0.15;
        ctx.fillStyle = `hsla(0,100%,50%,${a})`;
        ctx.fillRect(hz.x - PRESS_REACH, 490, PRESS_REACH * 2, 12);
      }
      if (pressImg?.complete && pressImg.naturalWidth) {
        const fr = pressFrame(hz);
        ctx.drawImage(pressImg, fr * PRESS_CELL.w, 0, PRESS_CELL.w, PRESS_CELL.h, hz.x - PRESS_CELL.w * PS / 2, hz.footY - PRESS_CELL.h * PS + 3, PRESS_CELL.w * PS, PRESS_CELL.h * PS);
      }
      if (hz.phase === "lock") {
        // control screen flashing red + air hiss
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `hsla(0,100%,55%,${Math.floor(hz.t / 5) % 2 ? 0.6 : 0.2})`;
        ctx.beginPath();
        ctx.arc(hz.x, hz.footY - 110 * PS, 12 * PS, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.font = "bold 16px Bangers, Impact, sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#000";
        ctx.strokeText("PSSSHH!", hz.x + 20, hz.footY - 186 * PS);
        ctx.fillStyle = "hsl(0,100%,62%)";
        ctx.fillText("PSSSHH!", hz.x + 20, hz.footY - 186 * PS);
        ctx.restore();
      }
    }
  }
  for (const hz of list) {
    if (hz.kind === "ink" && inkImg?.complete && inkImg.naturalWidth) {
      const fr = Math.min(3, Math.floor(hz.age / hz.life * 4));
      const s = hz.small ? 0.3 : 0.6;
      ctx.save();
      ctx.globalAlpha = Math.min(1, 1.6 - hz.age / hz.life);
      ctx.drawImage(inkImg, fr * INK_CELL.w, 0, INK_CELL.w, INK_CELL.h, hz.x - INK_CELL.w * s / 2, hz.y - INK_CELL.h * s / 2, INK_CELL.w * s, INK_CELL.h * s);
      ctx.restore();
    }
  }
}
