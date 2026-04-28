export type FighterId = "JT" | "Bird" | "Hew" | "Amber" | "Donny" | "Stan Lee";

export interface Fighter {
  id: FighterId;
  color: string; // hsl string
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  onGround: boolean;
  jumpsLeft: number;
  damage: number; // % accumulator (platform-fighter style)
  hitstun: number; // frames remaining unable to act
  attackCooldown: number; // frames
  attackActive: number; // frames the hitbox is live
  dropThrough: number; // frames currently dropping through platforms
  isDummy?: boolean;
}

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  passThrough: boolean;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  attack: boolean;
  // edge-triggered:
  upPressed: boolean;
  attackPressed: boolean;
}

export const STAGE_W = 1024;
export const STAGE_H = 576;
export const GRAVITY = 0.55;
export const MAX_FALL = 14;
export const WALK_ACCEL = 1.1;
export const WALK_MAX = 5.2;
export const FRICTION = 0.78;
export const AIR_FRICTION = 0.96;
export const JUMP_VY = -11.5;
export const DOUBLE_JUMP_VY = -10.5;