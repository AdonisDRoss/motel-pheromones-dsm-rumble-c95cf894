import { STAGE_H, STAGE_W } from "../types";
import leftysBg from "../../assets/stages/leftys-block.jpg";

const STREET_TOP = STAGE_H - 80;

const DUMPSTER_TOP = STAGE_H - 140;

const DUMPSTER_X = Math.round(STAGE_W * 0.04);

const DUMPSTER_W = Math.round(STAGE_W * 0.1);

const SUV_TOP = STAGE_H - 160;

const SUV_X = Math.round(STAGE_W * 0.74);

const SUV_W = Math.round(STAGE_W * 0.18);

const FAN_TOP = Math.round(STAGE_H * 0.36);

const FAN_X = Math.round(STAGE_W * 0.18);

const FAN_W = Math.round(STAGE_W * 0.13);

const MARQUEE_TOP = Math.round(STAGE_H * 0.42);

const MARQUEE_X = Math.round(STAGE_W * 0.4);

const MARQUEE_W = Math.round(STAGE_W * 0.34);

const PENTHOUSE_TOP = Math.round(STAGE_H * 0.22);

const PENTHOUSE_X = Math.round(STAGE_W * 0.78);

const PENTHOUSE_W = Math.round(STAGE_W * 0.14);

export const PLATFORMS = [{ x: 0, y: STREET_TOP, w: STAGE_W, h: STAGE_H - STREET_TOP, passThrough: false }, { x: DUMPSTER_X, y: DUMPSTER_TOP, w: DUMPSTER_W, h: 14, passThrough: true }, { x: SUV_X, y: SUV_TOP, w: SUV_W, h: 14, passThrough: true }, { x: FAN_X, y: FAN_TOP, w: FAN_W, h: 14, passThrough: true }, { x: MARQUEE_X, y: MARQUEE_TOP, w: MARQUEE_W, h: 14, passThrough: true }, { x: PENTHOUSE_X, y: PENTHOUSE_TOP, w: PENTHOUSE_W, h: 14, passThrough: true }];

export const PLATFORM_INDEX = { street: 0, dumpster: 1, suv: 2, fan: 3, marquee: 4, penthouse: 5, lowRoof: 1, midRoof: 2, waterTower: 5 };

export const CAMERA_BOUNDS = { minX: 0, minY: 0, maxX: STAGE_W, maxY: STAGE_H };

const SPAWN_P1 = { x: Math.round(STAGE_W * 0.3), y: STREET_TOP - 80 };

const SPAWN_P2 = { x: Math.round(STAGE_W * 0.62), y: STREET_TOP - 80 };

const bgImg = new Image();

let bgReady = false;

bgImg.onload = () => {
  bgReady = true;
};

bgImg.src = leftysBg;

const BANDS = [{ srcY0: 0, srcY1: 0.3, dstY0: 0, dstY1: 0.32, factor: 0.1, tint: "hsla(320, 60%, 8%, 0.20)" }, { srcY0: 0.2, srcY1: 0.78, dstY0: 0.22, dstY1: 0.8, factor: 0.55 }, { srcY0: 0.65, srcY1: 1, dstY0: 0.65, dstY1: 1, factor: 0.95 }];

function drawSkyFallback(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, "hsl(320, 65%, 12%)");
  sky.addColorStop(0.6, "hsl(330, 70%, 22%)");
  sky.addColorStop(1, "hsl(340, 60%, 18%)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawParallaxBands(ctx, camera) {
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  const camDx = camera ? camera.cx - STAGE_W / 2 : 0;
  const camZoom = camera ? camera.zoom : 1;
  ctx.imageSmoothingEnabled = false;
  for (const b of BANDS) {
    const sy = Math.round(ih * b.srcY0);
    const sw = iw;
    const sh = Math.max(1, Math.round(ih * (b.srcY1 - b.srcY0)));
    const dy = Math.round(STAGE_H * b.dstY0);
    const dh = Math.max(1, Math.round(STAGE_H * (b.dstY1 - b.dstY0)));
    const aspect = sw / sh;
    const fitW = Math.round(dh * aspect);
    const dw = Math.max(STAGE_W + 80 * 2, fitW);
    const dx = Math.round((STAGE_W - dw) / 2 - camDx * b.factor);
    ctx.drawImage(bgImg, 0, sy, sw, sh, dx, dy, dw, dh);
    if (b.tint) {
      ctx.fillStyle = b.tint;
      ctx.fillRect(0, dy, STAGE_W, dh);
    }
  }
  const vAlpha = 0.3 + 0.1 * (camZoom - 1);
  const vg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  vg.addColorStop(0, `hsla(320, 60%, 6%, ${vAlpha})`);
  vg.addColorStop(0.5, "hsla(320, 60%, 6%, 0)");
  vg.addColorStop(1, `hsla(320, 60%, 6%, ${vAlpha + 0.1})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawPlatformGirder(ctx, p, topColor) {
  ctx.fillStyle = "hsla(320, 50%, 8%, 0.7)";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = topColor;
  ctx.fillRect(p.x, p.y, p.w, 3);
  const glow = ctx.createLinearGradient(0, p.y, 0, p.y + 14);
  glow.addColorStop(0, "hsla(330, 95%, 60%, 0.3)");
  glow.addColorStop(1, "hsla(330, 95%, 60%, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(p.x, p.y, p.w, 14);
}

export function drawStage(ctx, camera) {
  drawSkyFallback(ctx);
  drawParallaxBands(ctx, camera);
  drawRooftopBlock(ctx, PLATFORMS[PLATFORM_INDEX.marquee], 70);
  drawRooftopBlock(ctx, PLATFORMS[PLATFORM_INDEX.penthouse], 110);
  for (let i = 0; i < PLATFORMS.length; i++) {
    const p = PLATFORMS[i];
    if (!p.passThrough) {
      continue;
    }
    let color = "hsl(320, 95%, 60%)";
    if (i === PLATFORM_INDEX.fan) {
      color = "hsl(52, 100%, 65%)";
    } else if (i === PLATFORM_INDEX.marquee) {
      color = "hsl(180, 95%, 60%)";
    } else if (i === PLATFORM_INDEX.penthouse) {
      color = "hsl(280, 95%, 70%)";
    }
    drawPlatformGirder(ctx, p, color);
  }
}

function drawRooftopBlock(ctx, p, height) {
  if (!p) {
    return;
  }
  const x = p.x;
  const y = p.y;
  ctx.fillStyle = "hsl(320, 25%, 14%)";
  ctx.fillRect(x, y, p.w, height);
  ctx.fillStyle = "hsla(320, 25%, 8%, 0.55)";
  for (let by = 8; by < height; by += 14) {
    ctx.fillRect(x, y + by, p.w, 1);
  }
  ctx.fillStyle = "hsla(320, 25%, 8%, 0.35)";
  for (let bx = 18; bx < p.w; bx += 24) {
    ctx.fillRect(x + bx, y, 1, height);
  }
  ctx.fillStyle = "hsl(320, 25%, 22%)";
  ctx.fillRect(x, y, p.w, 4);
}

export const LEFTYS_STAGE = {
  id: "leftys",
  name: "LEFTY'S BLOCK",
  worldW: STAGE_W,
  spawn: [220, STAGE_W - 264],
  platforms: PLATFORMS,
  platformIndex: PLATFORM_INDEX,
  draw: drawStage,
  // tighter camera: close in like the other stages, still pulls back for the rooftops
  maxZoom: 1.95,
  padX: 100,
  padY: 70,
  music: "leftys",
};
