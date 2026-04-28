import { Fighter, STAGE_H, STAGE_W } from "./types";
import { CAMERA_BOUNDS } from "./stage";

/**
 * Cinematic camera that frames both fighters.
 *
 * The world is still drawn in STAGE_W x STAGE_H coordinates; the camera
 * applies a translate+scale around the canvas centre. Zoom backs off when
 * the fighters spread apart and tightens when they're close. Movement is
 * critically damped so the view never feels jittery.
 *
 * Bounds: scale is clamped so the view never reveals area outside the stage,
 * and the translation is clamped to the stage rectangle.
 */
export interface Camera {
  cx: number;   // world-space focus x
  cy: number;   // world-space focus y
  zoom: number; // 1.0 = stage exactly fits canvas; >1 = zoomed in
}

export function makeCamera(): Camera {
  return { cx: STAGE_W / 2, cy: STAGE_H / 2, zoom: 1 };
}

const MIN_ZOOM = 1.0;     // never reveal beyond stage bounds
const MAX_ZOOM = 1.35;    // close-up cap
const PAD_X = 220;        // horizontal padding around fighters before zooming out
const PAD_Y = 180;
const SMOOTH = 0.12;      // 0..1 lerp factor per frame

export function tickCamera(cam: Camera, fighters: Fighter[]) {
  const visible = fighters.filter((f) => !f.ko);
  if (visible.length === 0) return;

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const f of visible) {
    minX = Math.min(minX, f.x);
    maxX = Math.max(maxX, f.x + f.w);
    minY = Math.min(minY, f.y);
    maxY = Math.max(maxY, f.y + f.h);
  }
  const targetCx = (minX + maxX) / 2;
  const targetCy = (minY + maxY) / 2;

  const spanX = (maxX - minX) + PAD_X * 2;
  const spanY = (maxY - minY) + PAD_Y * 2;
  const fitZoom = Math.min(STAGE_W / spanX, STAGE_H / spanY);
  const targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, fitZoom));

  cam.cx += (targetCx - cam.cx) * SMOOTH;
  cam.cy += (targetCy - cam.cy) * SMOOTH;
  cam.zoom += (targetZoom - cam.zoom) * SMOOTH;

  // Clamp focus so the visible window stays inside the stage's CAMERA_BOUNDS.
  const halfW = STAGE_W / (2 * cam.zoom);
  const halfH = STAGE_H / (2 * cam.zoom);
  const minCx = CAMERA_BOUNDS.minX + halfW;
  const maxCx = CAMERA_BOUNDS.maxX - halfW;
  const minCy = CAMERA_BOUNDS.minY + halfH;
  const maxCy = CAMERA_BOUNDS.maxY - halfH;
  cam.cx = Math.max(minCx, Math.min(maxCx, cam.cx));
  cam.cy = Math.max(minCy, Math.min(maxCy, cam.cy));
}

/** Apply the camera transform to ctx. Caller must `ctx.save()` first. */
export function applyCamera(ctx: CanvasRenderingContext2D, cam: Camera) {
  ctx.translate(STAGE_W / 2, STAGE_H / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx, -cam.cy);
}