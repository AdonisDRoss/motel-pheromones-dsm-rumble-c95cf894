// The stage currently being fought on. Everything that needs the level's size,
// platforms or camera limits imports from here; setStage() swaps them in place
// (same array/object), so existing imports keep working.
import { STAGE_H, STAGE_W } from "../types";

export const WORLD = { id: "leftys", w: STAGE_W, h: STAGE_H, spawnP1: 220, spawnP2: STAGE_W - 264, spawnFeet: STAGE_H - 80, music: "leftys", edgeDrop: false, spriteDrop: 0, spriteScale: 1, respawn: null };

export const PLATFORMS = [];

export const PLATFORM_INDEX = {};

export const CAMERA_BOUNDS = { minX: 0, minY: 0, maxX: STAGE_W, maxY: STAGE_H };

let drawFn = null;
let drawFrontFn = null;
let overFrontFn = null;
let fightStartFn = null;

export function setStage(def) {
  WORLD.id = def.id;
  WORLD.w = def.worldW;
  // the walls a fighter stays between: a painted room's edges, or the whole stage
  WORLD.wallL = def.walls?.l ?? 0;
  WORLD.wallR = def.walls?.r ?? def.worldW;
  WORLD.spawnP1 = def.spawn[0];
  WORLD.spawnP2 = def.spawn[1];
  // where fighters stand at the start of a round (the floor unless the stage has a raised start, like a ring)
  WORLD.spawnFeet = def.spawnFeet ?? STAGE_H - 80;
  WORLD.music = def.music;
  // a stage can let knocked-back fighters leave the world edge and fall (the bridge's river)
  WORLD.edgeDrop = !!def.edgeDrop;
  // how far the fighter art sits below its hit box (the basement's floor needs the art pushed down onto it)
  WORLD.spriteDrop = def.spriteDrop ?? 0;
  // how much bigger the stage draws every fighter (the riverboat's are a little bigger); the hit boxes do not change
  WORLD.spriteScale = def.spriteScale ?? 1;
  // where a fighter who fell off the stage comes back: the stage can pick the spot ({ x, feet }); null is the middle of the stage
  WORLD.respawn = def.respawn ?? null;
  PLATFORMS.length = 0;
  PLATFORMS.push(...def.platforms);
  for (const k of Object.keys(PLATFORM_INDEX)) {
    delete PLATFORM_INDEX[k];
  }
  Object.assign(PLATFORM_INDEX, def.platformIndex ?? {});
  // cameraTop/minZoom let a stage keep the camera inside a painting smaller than the screen
  Object.assign(CAMERA_BOUNDS, { minX: 0, minY: def.cameraTop ?? 0, maxX: def.worldW, maxY: def.cameraBottom ?? STAGE_H, minZoom: def.minZoom ?? 1, maxZoom: def.maxZoom ?? 1.6, padX: def.padX, padY: def.padY });
  drawFn = def.draw;
  // optional layer drawn over the fighters (ring ropes, for example)
  drawFrontFn = def.drawFront ?? null;
  // optional per-fighter test: true when that fighter should draw over the front layer (off the ring, for example)
  overFrontFn = def.overFront ?? null;
  // optional: called each time a round's fighting starts (after the intro), for stage clocks such as a storm
  fightStartFn = def.onFightStart ?? null;
}

// the round's fighting has started (the intro is over)
export function startFight() {
  fightStartFn?.();
}

export function drawStage(ctx, camera) {
  drawFn?.(ctx, camera);
}

// hz is the live hazard list: a stage whose front layer has hazards on it (the riverboat's waiter) draws them here
export function drawStageFront(ctx, camera, hz) {
  drawFrontFn?.(ctx, camera, hz);
}

export function drawsOverFront(f) {
  return overFrontFn ? overFrontFn(f) : false;
}
