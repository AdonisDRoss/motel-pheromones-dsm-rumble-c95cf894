export type FighterId = "JT" | "Bird" | "Hew" | "Amber" | "Donny" | "Stan Lee";

export type MeterKind = "groove" | "rage";

export const METER_BARS = 4;            // segmented display
export const METER_MAX = 100;           // internal 0..100
export const RAGE_DECAY_PER_FRAME = 0.18;     // ~11/sec while idle
export const RAGE_IDLE_FRAMES = 90;           // ~1.5s without dealing/taking
export const COMBO_WINDOW_FRAMES = 90;        // ~1.5s to keep combo alive

export const METER_KIND_BY_FIGHTER: Record<FighterId, MeterKind> = {
  JT: "groove",
  Hew: "groove",
  Donny: "groove",
  Amber: "groove",
  "Stan Lee": "groove",
  Bird: "rage",
};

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
  hp: number;        // current health
  maxHp: number;     // max health
  invuln: number;    // invuln frames (post-tag-in)
  ko: boolean;       // out of the match
  tagRush: number;   // frames remaining of dash-in streak fx
  trail: { x: number; y: number; life: number }[]; // motion trail for tag-in
  isDummy?: boolean;

  // Session 3: meters
  meterKind: MeterKind;
  meter: number;            // 0..METER_MAX
  meterFull: boolean;       // latched until spent (no spending in S3)
  idleFrames: number;       // for Rage decay (frames since last damage in/out)
  comboCount: number;       // active combo length
  comboTimer: number;       // frames until combo resets
  glowPhase: number;        // for portrait pulse animation

  // New A/B/X/Y attack state
  attackKind: "none" | "light" | "heavy" | "kick" | "grab";
  blocking: boolean;        // back+Y held
  dashTimer: number;        // frames remaining of forward dash
  tauntTimer: number;       // frames remaining of taunt anim
  grooveActive: number;     // frames of groove FX (visual only for now)

  // Damage overlay system (no new sprites — overlay is drawn on top of base)
  damageOverlay: number;    // 0..1 — accumulated wear from hits
  flashTimer: number;       // frames remaining of color flash on impact
  flashStage: "none" | "white" | "red"; // which color we're in this flash

  // Visual-only combo chain index for the light-attack chain (1 → 2 → 3).
  // Increments on each consecutive light press inside `lightChainTimer`;
  // resets to 0 once the timer expires. Used purely to pick lightAttack /
  // lightAttack2 / lightAttack3 sprite strips — no gameplay impact.
  lightChain: 0 | 1 | 2 | 3;
  lightChainTimer: number;  // frames before the chain resets

  // Frames remaining of the post-landing recovery animation (jumpLand).
  // Drives a brief "land" pose right after touching ground from a jump.
  landTimer: number;

  // Frames remaining of the tag-out exit animation, set on the outgoing
  // fighter when a tag swap happens. Independent of `tagRush` (incoming).
  tagOutTimer: number;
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
  tagPressed: boolean;
  superPressed: boolean;
  // New A/B/X/Y scheme:
  lightPressed: boolean;   // A — fast jab/punch
  heavyPressed: boolean;   // B — slow heavy strike
  kickPressed: boolean;    // X — kick
  grabPressed: boolean;    // Y — grab/throw
  grabHeld: boolean;       // Y held (for back+Y = block)
  // edge-triggered combos:
  specialPressed: boolean; // Y+B together
  groovePressed: boolean;  // A+B+X+Y together
}

export interface Team {
  side: "P1" | "P2";
  fighters: Fighter[];     // length 3
  activeIndex: number;     // index into fighters
  tagCooldown: number;     // frames
}

export const DEFAULT_HP = 120;
export const TAG_COOLDOWN_FRAMES = 12;   // ~0.2s, snappier
export const TAG_INVULN_FRAMES = 30;     // brief invuln on entry
export const HEAL_PER_FRAME = 0.08; // ~5/sec for benched fighters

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