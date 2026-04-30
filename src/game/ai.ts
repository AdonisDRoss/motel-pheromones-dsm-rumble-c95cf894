import { activeFighter } from "./team";
import { Fighter, InputState, Team } from "./types";

/**
 * Tiny state-machine AI. Drives an InputState exactly like a human controller
 * would, so it composes with the existing fighter physics, supers, tags, etc.
 *
 * States:
 *   approach — close horizontal distance until inside attack range
 *   attack   — press jab once, hold for active frames
 *   recover  — back off briefly after attacking or being hit
 */
export type AiState = "approach" | "attack" | "recover";

export interface AiBrain {
  state: AiState;
  timer: number;       // frames remaining in the current state
  lastJabAt: number;   // frame counter of last jab attempt (cooldown gate)
  frame: number;       // monotonic frame counter
  reactionDelay: number; // frames until next decision
}

export function makeAiBrain(): AiBrain {
  return { state: "approach", timer: 0, lastJabAt: -999, frame: 0, reactionDelay: 0 };
}

const ATTACK_RANGE = 58;       // ~ fighter.w + jab reach margin
const TOO_CLOSE = 28;          // back off if intersecting
const VERT_TOLERANCE = 80;     // only attack if roughly the same height
const JAB_COOLDOWN = 28;       // frames between AI jab attempts
const REACTION = 6;            // frames between input refreshes (humanizes)

function clearEdges(into: InputState) {
  into.upPressed = false;
  into.attackPressed = false;
  into.tagPressed = false;
  into.superPressed = false;
  into.lightPressed = false;
  into.heavyPressed = false;
  into.kickPressed = false;
  into.grabPressed = false;
  into.specialPressed = false;
  into.groovePressed = false;
  into.grabHeld = false;
}

function clearAll(into: InputState) {
  into.left = false;
  into.right = false;
  into.up = false;
  into.down = false;
  into.attack = false;
  clearEdges(into);
}

/**
 * Update an InputState in-place so the consumer (game loop) can pass it to
 * updateFighter unchanged. Edge-triggered fields (upPressed, attackPressed)
 * fire on the frame they're set; held fields persist until cleared.
 */
export function tickAi(brain: AiBrain, selfTeam: Team, enemyTeam: Team, into: InputState) {
  brain.frame++;
  const me = activeFighter(selfTeam);
  const foe = activeFighter(enemyTeam);

  // Default: do nothing this frame; we may set fields below.
  clearAll(into);

  if (me.ko || me.hitstun > 0) return;

  // Reaction-delay gating: keep current decision but never spam edge fields.
  if (brain.reactionDelay > 0) {
    brain.reactionDelay--;
    // Hold whatever movement decision already made (re-derive from state).
  }

  const dx = (foe.x + foe.w / 2) - (me.x + me.w / 2);
  const adx = Math.abs(dx);
  const dy = Math.abs((foe.y + foe.h / 2) - (me.y + me.h / 2));
  const facingTowards = (dx >= 0 ? 1 : -1) === me.facing;

  // State transitions
  brain.timer--;
  if (brain.timer <= 0) {
    if (brain.state === "attack") {
      brain.state = "recover";
      brain.timer = 14;
    } else if (brain.state === "recover") {
      brain.state = "approach";
      brain.timer = 0;
    } else {
      // approach: re-evaluate
      if (adx < ATTACK_RANGE && dy < VERT_TOLERANCE && facingTowards
          && (brain.frame - brain.lastJabAt) > JAB_COOLDOWN
          && me.attackCooldown === 0) {
        brain.state = "attack";
        brain.timer = 10;
        brain.lastJabAt = brain.frame;
      }
    }
  }

  // Per-state behaviour
  switch (brain.state) {
    case "approach": {
      if (adx > TOO_CLOSE) {
        if (dx > 0) into.right = true;
        else into.left = true;
      }
      // If foe is significantly above us, occasionally jump
      if ((foe.y + foe.h) < me.y - 20 && me.onGround && brain.reactionDelay <= 0) {
        into.up = true;
        into.upPressed = true;
        brain.reactionDelay = REACTION * 3;
      }
      break;
    }
    case "attack": {
      // Face the target
      if (dx > 2) into.right = true;
      else if (dx < -2) into.left = true;
      // Edge-trigger jab on the frame we entered the attack state
      if (brain.timer === 9) {
        into.attack = true;
        into.attackPressed = true;
      }
      break;
    }
    case "recover": {
      // Small back-step away from the foe
      if (dx > 0) into.left = true;
      else into.right = true;
      break;
    }
  }

  if (brain.reactionDelay <= 0) brain.reactionDelay = REACTION;
}