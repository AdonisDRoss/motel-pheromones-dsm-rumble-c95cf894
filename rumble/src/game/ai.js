import { activeFighter } from "./team";

export function makeAiBrain() {
  return { state: "approach", timer: 0, lastJabAt: -999, frame: 0, reactionDelay: 0 };
}

const ATTACK_RANGE = 58;

const TOO_CLOSE = 28;

const VERT_TOLERANCE = 80;

const JAB_COOLDOWN = 28;

const REACTION = 6;

function clearEdges(into) {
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

function clearAll(into) {
  into.left = false;
  into.right = false;
  into.up = false;
  into.down = false;
  into.attack = false;
  clearEdges(into);
}

export function tickAi(brain, selfTeam, enemyTeam, into) {
  brain.frame++;
  const me = activeFighter(selfTeam);
  const foe = activeFighter(enemyTeam);
  clearAll(into);
  if (me.ko || me.hitstun > 0) {
    return;
  }
  if (brain.reactionDelay > 0) {
    brain.reactionDelay--;
  }
  const dx = foe.x + foe.w / 2 - (me.x + me.w / 2);
  const adx = Math.abs(dx);
  const dy = Math.abs(foe.y + foe.h / 2 - (me.y + me.h / 2));
  const facingTowards = (dx >= 0 ? 1 : -1) === me.facing;
  switch ((brain.timer--, brain.timer <= 0 && (brain.state === "attack" ? (brain.state = "recover", brain.timer = 14) : brain.state === "recover" ? (brain.state = "approach", brain.timer = 0) : adx < ATTACK_RANGE && dy < VERT_TOLERANCE && facingTowards && brain.frame - brain.lastJabAt > JAB_COOLDOWN && me.attackCooldown === 0 && (brain.state = "attack", brain.timer = 10, brain.lastJabAt = brain.frame)), brain.state)) {
    case "approach": {
      if (adx > TOO_CLOSE) {
        if (dx > 0) {
          into.right = true;
        } else {
          into.left = true;
        }
      }
      if (foe.y + foe.h < me.y - 20 && me.onGround && brain.reactionDelay <= 0) {
        into.up = true;
        into.upPressed = true;
        brain.reactionDelay = REACTION * 3;
      }
      break;
    }
    case "attack": {
      if (dx > 2) {
        into.right = true;
      } else if (dx < -2) {
        into.left = true;
      }
      if (brain.timer === 9) {
        into.attack = true;
        into.attackPressed = true;
      }
      break;
    }
    case "recover": {
      if (dx > 0) {
        into.left = true;
      } else {
        into.right = true;
      }
      break;
    }
  }
  if (brain.reactionDelay <= 0) {
    brain.reactionDelay = REACTION;
  }
}
