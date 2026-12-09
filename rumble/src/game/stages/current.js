// The stage currently being fought on. Everything that needs the level's size,
// platforms or camera limits imports from here; setStage() swaps them in place
// (same array/object), so existing imports keep working.
import { STAGE_H, STAGE_W } from "../types";

export const WORLD = { id: "leftys", w: STAGE_W, h: STAGE_H, spawnP1: 220, spawnP2: STAGE_W - 264, music: "leftys" };

export const PLATFORMS = [];

export const PLATFORM_INDEX = {};

export const CAMERA_BOUNDS = { minX: 0, minY: 0, maxX: STAGE_W, maxY: STAGE_H };

let drawFn = null;

export function setStage(def) {
  WORLD.id = def.id;
  WORLD.w = def.worldW;
  WORLD.spawnP1 = def.spawn[0];
  WORLD.spawnP2 = def.spawn[1];
  WORLD.music = def.music;
  PLATFORMS.length = 0;
  PLATFORMS.push(...def.platforms);
  for (const k of Object.keys(PLATFORM_INDEX)) {
    delete PLATFORM_INDEX[k];
  }
  Object.assign(PLATFORM_INDEX, def.platformIndex ?? {});
  Object.assign(CAMERA_BOUNDS, { minX: 0, minY: 0, maxX: def.worldW, maxY: STAGE_H });
  drawFn = def.draw;
}

export function drawStage(ctx, camera) {
  drawFn?.(ctx, camera);
}
