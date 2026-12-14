// Southern Draw (moves.js JED_ULTIMATE), after its scream connects. GameCanvas.jsx calls tickSouthernDraw once a tick, with the
// cinematic's own tick count (cine.n, 1 on the first tick), until it returns true. The scream's hit has already frozen both fighters.
//   n 1             the foe drops to their knees: they can't act and stay on the floor. J.E.D. starts the guitar solo (tauntB)
//   n 16, 32, 48    a yellow bolt leaves the guitar, one every 16 ticks. Each does BOLT_PCT of the foe's max HP, scaled by his class.
//                   Bolts are unblockable, and they don't start the cinematic again (noCine)
//   n 80            the last bolt has landed: the foe is launched away from him, and he drinks a beer and smashes the can on his head (beerSmash)
//   n 120           the cinematic ends
import { spawnProjectile } from "./projectiles";
import { ultimateScale } from "./classes";
import { STAGE_H } from "./types";

export const SD_BOLT_TICKS = [16, 32, 48];
export const SD_LAUNCH_TICK = 80;
export const SD_END_TICK = 120;

// the bolts together do about 41% of the foe's max HP (3 x 16% x 0.85), the same total the old tick-by-tick cinematic did
const BOLT_PCT = 0.16;
const BOLT_KB = 6;
const BOLT_SPEED = 12;
const BOLT_LIFE = 80;

// the foe's feet on the stage floor (the same floor as team.js's tag-in)
const floorY = (f) => STAGE_H - 80 - f.h;

export function tickSouthernDraw(cine) {
  const { a: attacker, t: victim } = cine;
  const n = cine.n;
  if (victim.ko) {
    // knocked out during the solo: no launch, no beer
    victim.kneelT = 0;
    attacker.attackKind = "none";
    attacker.attackCooldown = 10;
    return true;
  }
  if (n === 1) {
    victim.kneelT = 1;
    attacker.moveAnim = "tauntB";
    attacker.moveTotal = 0;
  }
  if (n < SD_LAUNCH_TICK) {
    // kneeling: held on the floor and unable to act (the bolts' knockback is held until the launch)
    // a bolt's hit gives the foe i-frames, but those only count down in the main loop, which the cinematic skips: clear them each tick so every bolt lands
    victim.invuln = 0;
    victim.vx = 0;
    victim.vy = 0;
    victim.onGround = true;
    victim.y = floorY(victim);
    victim.hitstun = Math.max(victim.hitstun, 2);
    attacker.vx = 0;
    // the solo lasts as long as the cinematic: the attack can't end (and reset the pose) while it plays
    attacker.attackCooldown = Math.max(attacker.attackCooldown, 30);
  }
  if (SD_BOLT_TICKS.includes(n)) {
    const dmg = Math.round(victim.maxHp * BOLT_PCT * ultimateScale(attacker.id));
    spawnProjectile(attacker, { anim: "southernBolt", w: 56, h: 44, speed: BOLT_SPEED, yOff: -4, dmg, kb: BOLT_KB, life: BOLT_LIFE, noCine: true, drawW: 96 });
  }
  if (n === SD_LAUNCH_TICK) {
    victim.kneelT = 0;
    victim.vx = attacker.facing * 13;
    victim.vy = -10;
    victim.onGround = false;
    victim.hitstun = 42;
    victim.invuln = 10;
    if (victim.hp <= 0) {
      victim.ko = true;
    }
    if (victim.ko) {
      attacker.attackKind = "none";
      attacker.attackCooldown = 10;
      return true;
    }
    // the beer: he drinks it and smashes the can on his own head while the foe is in the air
    attacker.moveAnim = "beerSmash";
    attacker.moveTotal = 0;
    attacker.attackCooldown = 40;
  }
  if (n >= SD_END_TICK) {
    attacker.attackKind = "none";
    attacker.attackCooldown = 10;
    return true;
  }
  return false;
}
