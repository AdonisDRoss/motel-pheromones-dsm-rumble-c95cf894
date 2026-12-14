import { CAMERA_BOUNDS } from "./stages/current";
import { STAGE_H, STAGE_W } from "./types";

export function makeCamera() {
  return { cx: STAGE_W / 2, cy: STAGE_H / 2, zoom: 1 };
}


const PAD_X = 160;

const PAD_Y = 130;

const SMOOTH = 0.12;

// a stage with a painting top (cameraTop) lets the view rise this far above it, so a high jump (Phil's jump attack's raised guitar)
// stays on screen instead of being cut off at the top of the canvas. The sky above the painting is the stage's own dark fill.
const CAMERA_HEADROOM = 110;

export function tickCamera(cam, fighters) {
  // a fighter off the stage (Hew's finale) isn't framed until he's back in view
  const visible = fighters.filter((f) => !f.ko && !f.offstage);
  if (visible.length === 0) {
    return;
  }
  let minX = 1 / 0;
  let maxX = -1 / 0;
  let minY = 1 / 0;
  let maxY = -1 / 0;
  for (const f of visible) {
    minX = Math.min(minX, f.x);
    maxX = Math.max(maxX, f.x + f.w);
    minY = Math.min(minY, f.y);
    maxY = Math.max(maxY, f.y + f.h);
  }
  const targetCx = (minX + maxX) / 2;
  const targetCy = (minY + maxY) / 2;
  // a stage can tighten the framing (Lefty's does, so fighters fill more of the screen)
  const spanX = maxX - minX + (CAMERA_BOUNDS.padX ?? PAD_X) * 2;
  const spanY = maxY - minY + (CAMERA_BOUNDS.padY ?? PAD_Y) * 2;
  const fitZoom = Math.min(STAGE_W / spanX, STAGE_H / spanY);
  const targetZoom = Math.max(CAMERA_BOUNDS.minZoom ?? 1, Math.min(CAMERA_BOUNDS.maxZoom ?? 1.6, fitZoom));
  focusCamera(cam, targetCx, targetCy, targetZoom, SMOOTH);
}

// ease the camera toward a point and zoom (KO slow-mo and victory shots use this directly)
export function focusCamera(cam, targetCx, targetCy, targetZoom, smooth = SMOOTH) {
  cam.cx += (targetCx - cam.cx) * smooth;
  cam.cy += (targetCy - cam.cy) * smooth;
  cam.zoom += (targetZoom - cam.zoom) * smooth;
  // never zoom out past the edges of the stage
  cam.zoom = Math.max(cam.zoom, minZoomFor());
  const halfW = STAGE_W / (2 * cam.zoom);
  const halfH = STAGE_H / (2 * cam.zoom);
  const minCx = CAMERA_BOUNDS.minX + halfW;
  const maxCx = CAMERA_BOUNDS.maxX - halfW;
  const headroom = CAMERA_BOUNDS.minY > 0 ? CAMERA_HEADROOM : 0;
  const minCy = CAMERA_BOUNDS.minY - headroom + halfH;
  const maxCy = CAMERA_BOUNDS.maxY - halfH;
  cam.cx = Math.max(minCx, Math.min(maxCx, cam.cx));
  cam.cy = Math.max(minCy, Math.min(maxCy, cam.cy));
}

export function minZoomFor() {
  const b = CAMERA_BOUNDS;
  return Math.max(b.minZoom ?? 1, STAGE_W / Math.max(1, b.maxX - b.minX), STAGE_H / Math.max(1, b.maxY - b.minY));
}

export function applyCamera(ctx, cam) {
  ctx.translate(STAGE_W / 2, STAGE_H / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx, -cam.cy);
}
