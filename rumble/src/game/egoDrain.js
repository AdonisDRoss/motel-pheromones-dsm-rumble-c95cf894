import { classStats, ultimateScale } from "./classes";
// the drain's share of the foe's max health (the sound ring adds 15%, moves.js ZACH_ULTIMATE)
const DRAIN_SHARE = 0.25;
import { emitHit } from "./events";
import { WORLD } from "./stages/current";
import { floorLineY } from "./stages/floorLine";

// Zach's Ego Drain: the cinematic that starts when his sound ring hits (GameCanvas runs it as `cine`).
// cine.n counts frames from the ring hit:
//   0 .. SHRINK_END        the victim drains and shrinks to nothing (the drain ticks still land)
//   SHRINK_END .. REAPPEAR they're gone
//   REAPPEAR .. UPPER_HIT  they fall back in from the sky, in front of Zach, in the hurt pose
//   UPPER_START .. UPPER_HIT  Zach rises into a spinning uppercut (Ken's shoryuken style)
//   UPPER_HIT              the uppercut connects: the final blow knocks them back into the air
//   END                    the cinematic ends and they play normally from there
export const EGO = { SHRINK_END: 52, REAPPEAR: 62, UPPER_START: 76, UPPER_HIT: 92, END: 110, DROP_Y: -150, RISE: 125, FALL_G: 0.9 };

// one frame of the cinematic; returns true on the frame it ends
export function tickEgoDrain(cine) {
  const { a: attacker, t: victim, n } = cine;

  // the drain: a tick of damage with the hit FX every 16 frames
  if (n % 16 === 8 && n < 90) {
    const tick = victim.maxHp * DRAIN_SHARE / 5;
    victim.hp = Math.max(0, victim.hp - tick);
    victim.damage += tick * 0.5;
    victim.flashTimer = 6;
    victim.flashStage = "white";
    victim.damageOverlay = Math.min(1, victim.damageOverlay + 0.1);
    emitHit({ x: victim.x + victim.w / 2, y: victim.y + victim.h / 2, weight: "special" });
  }

  if (n < EGO.REAPPEAR) {
    // drained where they stand, pinned to the floor (a hit may still have them in the air)
    victim.y = floorLineY() - victim.h;
    victim.vy = 0;
    victim.onGround = true;
  }
  if (n < EGO.SHRINK_END) {
    victim.shrink = 1 - n / EGO.SHRINK_END;
  } else if (n < EGO.REAPPEAR) {
    victim.shrink = 0;
    victim.invuln = Math.max(victim.invuln, 2);
  }

  if (n === EGO.REAPPEAR) {
    // back in the sky, just in front of Zach, in the hurt pose
    victim.shrink = 1;
    victim.facing = -attacker.facing;
    const front = attacker.facing > 0 ? attacker.x + attacker.w + 6 : attacker.x - victim.w - 6;
    victim.x = Math.max(WORLD.wallL, Math.min(WORLD.wallR - victim.w, front));
    victim.y = EGO.DROP_Y;
    victim.vx = 0;
    victim.vy = 0;
    victim.onGround = false;
    victim.invuln = 0;
    victim.hitstun = 60;
    // the camera frames Zach while they fall in, so the drop from the sky stays in view
    victim.offstage = true;
  } else if (n > EGO.REAPPEAR && n < EGO.UPPER_HIT) {
    victim.vy += EGO.FALL_G;
    victim.y += victim.vy;
    const floorY = floorLineY() - victim.h;
    if (victim.y >= floorY) {
      victim.y = floorY;
      victim.vy = 0;
      victim.onGround = true;
    }
  }

  if (n >= EGO.UPPER_START && n < EGO.END) {
    // Zach rises fast into the uppercut, spinning as he goes, then drops back to the floor
    if (n <= EGO.UPPER_HIT) {
      const k = (n - EGO.UPPER_START) / (EGO.UPPER_HIT - EGO.UPPER_START);
      attacker.y = cine.baseY - EGO.RISE * (1 - (1 - k) * (1 - k));
    } else {
      attacker.y = cine.baseY - EGO.RISE * (1 - (n - EGO.UPPER_HIT) / (EGO.END - EGO.UPPER_HIT));
    }
    attacker.attackKind = "heavy";
    attacker.moveAnim = "egoUppercut";
    attacker.moveTotal = 0;
    // a horizontal turn, like Ryu's or Ken's uppercut: the sprite squeezes through its width and back (fighter.js)
    attacker.spinTurn = Math.PI * 2 * Math.min(1, (n - EGO.UPPER_START) / (EGO.UPPER_HIT + 8 - EGO.UPPER_START));
  }

  if (n === EGO.UPPER_HIT) {
    // the uppercut connects: the final blow sends them flying
    victim.vx = attacker.facing * 13;
    victim.vy = -10;
    victim.hitstun = 42;
    victim.onGround = false;
    victim.invuln = 10;
    victim.offstage = false;
    victim.flashTimer = 6;
    victim.flashStage = "white";
    victim.damageOverlay = Math.min(1, victim.damageOverlay + 0.15);
    if (victim.hp <= 0) {
      victim.ko = true;
    }
    emitHit({ x: victim.x + victim.w / 2, y: victim.y + victim.h / 2, weight: "heavy" });
  }

  if (n >= EGO.END) {
    attacker.attackCooldown = 10;
    attacker.attackKind = "none";
    attacker.spinTurn = 0;
    attacker.y = cine.baseY;
    victim.shrink = 1;
    victim.offstage = false;
    return true;
  }
  return false;
}
