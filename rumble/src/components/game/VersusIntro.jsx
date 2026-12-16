import { useEffect, useRef } from "react";
import { playMusic } from "../../game/audio/music";
import { sfxGiggle } from "../../game/audio/sfx";
import { BODY_SCALE, drawFighter, makeFighter } from "../../game/fighter";
import { burstAt, drawParticles, resetParticles, tickParticles } from "../../game/fx/particles";
import { pickIntroLine } from "../../game/introLines";
import { preloadFighter } from "../../game/sprites/animator";
import { STAGES } from "../../game/stages";
import { STAGE_H, STAGE_W } from "../../game/types";

// Versus intro, shown after the fighters and stage are picked and before the round's own "3, 2, 1".
// The stage preview is a movie screen in the middle of the frame: it runs a little past each fighter on both sides,
// and its bottom edge sits at the fighters' hips, so they stand in front of it. A big VS sits over it. P1 slams down
// on the left, taunts and says a line; then P2 does the same on the right. Then the screen grows out to the whole
// frame, and the fight starts.
const DISPLAY = "Bangers, Impact, sans-serif";
const YELLOW = "hsl(52,100%,55%)";
const PINK = "hsl(330,95%,62%)";
const FLOOR = STAGE_H - 80; // where the fighters stand in the fight
const GRAV = 2.2; // px per frame squared: the drop
const ZOOM = 1.5; // close-up on the two fighters
const PIVOT_Y = FLOOR - 40; // the zoom pivots here, so both feet stay on screen
const STEP_MS = 1000 / 60; // timeline runs at 60 frames a second
const DROP_AT = 42; // P1 starts falling
const TAUNT_DELAY = 10; // frames after landing before the taunt starts
const TAUNT_LEN = 84;
const TALK_DELAY = 20; // frames after landing before the line types out
const TALK_LEN = 100; // frames the line stays up after it is typed
const GAP = 130; // frames from P1 landing to P2 starting to fall
const BOX_PAD = 64; // screen px the movie screen runs past each fighter's centre, on its outside
const BOX_TOP = 72; // the screen's top edge, under the stage name bar
const HIP_H = 52; // a full-size fighter's hips, feet up (about half of its 104 px figure); scaled by BODY_SCALE
const GROW_LEN = 30; // frames the screen takes to grow from the box to the whole frame
const SKIP_AFTER = 30; // skip input is ignored for the first half second
const SKIP_CODES = ["Enter", "Space", "KeyF", "KeyJ", "KeyG", "KeyK"];

function makeSide(id, index) {
  const cx = STAGE_W * (index === 0 ? 0.3 : 0.7);
  // P1 faces right toward P2, P2 faces left
  const f = makeFighter(id, 0, -200, index === 0 ? 1 : -1);
  f.x = cx - f.w / 2;
  f.y = -200;
  f.onGround = false;
  f.vy = 0;
  return { id, index, cx, f, line: pickIntroLine(id), dropAt: index === 0 ? DROP_AT : null, dropping: false, landedAt: null, tauntOn: false };
}

// one frame of the intro timeline; returns true when the intro is over
function step(s) {
  s.t++;
  for (const side of s.sides) {
    const f = side.f;
    if (side.dropAt !== null && !side.dropping && s.t >= side.dropAt) {
      side.dropping = true;
    }
    if (side.dropping && side.landedAt === null) {
      f.vy += GRAV;
      f.y += f.vy;
      if (f.y >= FLOOR - f.h) {
        // slam: land on the floor, kick up dust and shake the screen
        f.y = FLOOR - f.h;
        f.vy = 0;
        f.onGround = true;
        f.landTimer = 14;
        side.landedAt = s.t;
        s.shake = 10;
        burstAt(side.cx, FLOOR - 2, 1.3);
        if (side.index === 0) {
          s.sides[1].dropAt = s.t + GAP;
        }
      }
    }
    if (side.landedAt !== null) {
      if (f.landTimer > 0) {
        f.landTimer--;
      }
      if (!side.tauntOn && s.t - side.landedAt >= TAUNT_DELAY) {
        // P1 taunts with A, P2 with B (groove sheet)
        side.tauntOn = true;
        f.tauntTimer = TAUNT_LEN;
        f.tauntLen = TAUNT_LEN;
        if (side.id === "Phil") {
          sfxGiggle();
        }
        f.grooveActive = side.index;
      }
      if (f.tauntTimer > 0) {
        f.tauntTimer--;
      }
    }
  }
  if (s.shake > 0) {
    s.shake *= 0.84;
    if (s.shake < 0.4) {
      s.shake = 0;
    }
  }
  tickParticles();
  // once P2 has said his line, the screen grows out to the whole frame, and the intro is over when it has
  const last = s.sides[1];
  if (s.growAt === null && last.landedAt !== null && s.t >= last.landedAt + TALK_DELAY + TALK_LEN + 24) {
    s.growAt = s.t;
  }
  if (s.growAt === null) {
    return false;
  }
  const k = clamp01((s.t - s.growAt) / GROW_LEN);
  s.grow = k * k * (3 - 2 * k); // ease in and out
  return k >= 1;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

// the screen's rectangle in frame px: from the box (the fighters' hips) to the whole frame, by s.grow
function screenRect(s) {
  // fighters are drawn zoomed around the frame's centre; the screen is placed in those same frame px
  const zoomX = (x) => (x - STAGE_W / 2) * ZOOM + STAGE_W / 2;
  const hipY = (side) => (FLOOR - HIP_H * (BODY_SCALE[side.id] ?? 1) - PIVOT_Y) * ZOOM + PIVOT_Y;
  const left = zoomX(s.sides[0].cx) - BOX_PAD;
  const right = zoomX(s.sides[1].cx) + BOX_PAD;
  const bottom = (hipY(s.sides[0]) + hipY(s.sides[1])) / 2;
  const box = { x: left, y: BOX_TOP, w: right - left, h: bottom - BOX_TOP };
  const g = s.grow;
  const lerp = (a, b) => a + (b - a) * g;
  return { x: lerp(box.x, 0), y: lerp(box.y, 0), w: lerp(box.w, STAGE_W), h: lerp(box.h, STAGE_H), g };
}

// the stage preview, covering the screen rectangle r (cropped to fill it), with a frame while it is still a box
function drawScreen(ctx, img, r) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  ctx.fillStyle = "#07050c";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  if (img.complete && img.naturalWidth) {
    const k = Math.max(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    ctx.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  }
  ctx.fillStyle = "rgba(8,6,18,0.45)";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.restore();
  if (r.g < 1) {
    // the movie screen's frame: an ink border with a yellow line inside it, fading out as the screen grows
    ctx.save();
    ctx.globalAlpha = 1 - r.g;
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#0a0814";
    ctx.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
    ctx.lineWidth = 2;
    ctx.strokeStyle = YELLOW;
    ctx.strokeRect(r.x + 9, r.y + 9, r.w - 18, r.h - 18);
    ctx.restore();
  }
}

function drawVS(ctx, t, fade) {
  // slams in big, then breathes
  const grow = t < 16 ? 2.6 - (t / 16) * 1.6 : 1;
  const pulse = t >= 80 ? 1 + 0.03 * Math.sin(t / 6) : 1;
  ctx.save();
  ctx.translate(STAGE_W / 2, STAGE_H / 2 - 10);
  ctx.scale(grow * pulse, grow * pulse);
  ctx.globalAlpha = clamp01(t / 8) * fade;
  ctx.font = `230px ${DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 22;
  ctx.strokeStyle = "#0a0814";
  ctx.strokeText("VS", 0, 0);
  ctx.fillStyle = PINK;
  ctx.fillText("VS", 10, 12);
  ctx.fillStyle = YELLOW;
  ctx.fillText("VS", 0, 0);
  ctx.restore();
}

function wrapLines(ctx, text, maxW) {
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (cur && ctx.measureText(test).width > maxW) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) {
    lines.push(cur);
  }
  return lines;
}

// speech bubble over a fighter's head, typed out one character at a time (same look as the victory line)
function drawBubble(ctx, side, t) {
  if (side.landedAt === null) {
    return;
  }
  const age = t - (side.landedAt + TALK_DELAY);
  if (age < 0 || age > TALK_LEN) {
    return;
  }
  ctx.font = `26px ${DISPLAY}`;
  const lines = wrapLines(ctx, side.line, 320);
  const total = side.line.length;
  let remaining = Math.min(total, Math.floor(age * 0.9) + 1);
  const shown = lines.map((l) => {
    const n = Math.max(0, Math.min(l.length, remaining));
    remaining -= n;
    return l.slice(0, n);
  });
  const lh = 30;
  const padX = 20;
  const padY = 14;
  const bw = Math.max(150, Math.max(...lines.map((l) => ctx.measureText(l).width)) + padX * 2);
  const bh = lines.length * lh + padY * 2;
  // head in screen space (the close-up zoom is around the centre)
  const hx = (side.cx - STAGE_W / 2) * ZOOM + STAGE_W / 2;
  const hy = (side.f.y - 46 - PIVOT_Y) * ZOOM + PIVOT_Y;
  const dir = hx > STAGE_W * 0.55 ? -1 : 1;
  let bx = hx + dir * 56 - (dir < 0 ? bw : 0);
  bx = Math.max(16, Math.min(STAGE_W - bw - 16, bx));
  // the tail stops above the fighter's name tag (drawn over the head by the fighter)
  const tipX = hx + dir * 6;
  const tipY = hy - 74;
  const by = Math.max(70, tipY - bh - 26);
  const pop = Math.min(1, age / 8);
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.scale(pop, pop);
  ctx.translate(-tipX, -tipY);
  ctx.fillStyle = "#fffdf2";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 18);
  ctx.fill();
  ctx.stroke();
  const baseX = Math.max(bx + 24, Math.min(bx + bw - 48, tipX - dir * 10));
  ctx.beginPath();
  ctx.moveTo(baseX, by + bh - 3);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(baseX + 26, by + bh - 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0a0814";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  shown.forEach((l, i) => {
    ctx.fillText(l, bx + padX, by + padY + 21 + i * lh);
  });
  ctx.restore();
}

function draw(ctx, s, img) {
  ctx.save();
  if (s.shake) {
    ctx.translate((Math.random() * 2 - 1) * s.shake, (Math.random() * 2 - 1) * s.shake);
  }
  ctx.fillStyle = "#07050c";
  ctx.fillRect(-20, -20, STAGE_W + 40, STAGE_H + 40);
  const r = screenRect(s);
  drawScreen(ctx, img, r);
  drawVS(ctx, s.t, 1 - r.g);
  // the fighters, zoomed in around the centre
  ctx.save();
  ctx.translate(STAGE_W / 2, PIVOT_Y);
  ctx.scale(ZOOM, ZOOM);
  ctx.translate(-STAGE_W / 2, -PIVOT_Y);
  for (const side of s.sides) {
    if (side.dropping) {
      drawFighter(ctx, side.f);
    }
  }
  drawParticles(ctx);
  ctx.restore();
  for (const side of s.sides) {
    drawBubble(ctx, side, s.t);
  }
  // stage name bar slides down from the top
  const bar = clamp01(s.t / 18);
  const by = -56 * (1 - bar);
  ctx.fillStyle = "rgba(10,8,20,0.82)";
  ctx.fillRect(0, by, STAGE_W, 56);
  ctx.fillStyle = YELLOW;
  ctx.fillRect(0, by + 54, STAGE_W, 3);
  ctx.font = `34px ${DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "hsl(45,25%,94%)";
  ctx.fillText(s.stageName, STAGE_W / 2, by + 28);
  ctx.restore();
}

export function VersusIntro({ p1, p2, stageId, onDone }) {
  const canvasRef = useRef(null);
  // keep the latest callback without restarting the intro when the parent re-renders
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const stage = STAGES.find((st) => st.id === stageId) ?? STAGES[0];
    const img = new Image();
    img.src = stage.thumb;
    preloadFighter(p1);
    preloadFighter(p2);
    playMusic("intro");
    resetParticles();
    const s = { t: 0, shake: 0, stageName: stage.name, sides: [makeSide(p1, 0), makeSide(p2, 1)], growAt: null, grow: 0 };

    let done = false;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const finish = () => {
      if (done) {
        return;
      }
      done = true;
      cancelAnimationFrame(raf);
      doneRef.current?.();
    };
    const tick = (now) => {
      acc += Math.min(100, now - last);
      last = now;
      let guard = 0;
      while (acc >= STEP_MS && guard++ < 6) {
        acc -= STEP_MS;
        if (step(s)) {
          finish();
          return;
        }
      }
      draw(ctx, s, img);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onKey = (e) => {
      if (s.t >= SKIP_AFTER && SKIP_CODES.includes(e.code)) {
        e.preventDefault();
        finish();
      }
    };
    const onPointer = () => {
      if (s.t >= SKIP_AFTER) {
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", onPointer);
    return () => {
      done = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", onPointer);
      resetParticles();
    };
  }, [p1, p2, stageId]);

  return <div className="game-shell relative w-full max-w-[1024px] mx-auto">
    <canvas ref={canvasRef} width={STAGE_W} height={STAGE_H} className="game-canvas w-full h-auto border-4 border-ink rounded-md shadow-2xl bg-night" style={{ imageRendering: "pixelated" }} />
  </div>;
}
