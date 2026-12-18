import { emitTag } from "./events";
import { makeFighter } from "./fighter";
import { resetMeters } from "./meters";
import { WORLD } from "./stages/current";
import { clearDrumFall } from "./drumFall";
import { cancelArrowUlt } from "./arrowUlt";
import { HEAL_PER_FRAME, STAGE_H, STAGE_W, TAG_COOLDOWN_FRAMES, TAG_INVULN_FRAMES, hpLayersFor, maxHpFor } from "./types";

const RUSH_FRAMES = 14;

const RUSH_SPEED = 22;

function configureRushIn(incoming, target, side) {
  const groundY = STAGE_H - 80 - incoming.h;
  // rush in from just off-screen on your side of the current fight (not the far end of a long stage)
  const fromX = side === "P1" ? Math.max(-incoming.w - 40, target.x - 520) : Math.min(WORLD.w + 40, target.x + 520);
  incoming.x = fromX;
  incoming.y = groundY;
  incoming.vx = side === "P1" ? RUSH_SPEED : -RUSH_SPEED;
  incoming.vy = 0;
  incoming.facing = side === "P1" ? 1 : -1;
  incoming.hitstun = 0;
  incoming.attackActive = 0;
  incoming.attackCooldown = 0;
  incoming.invuln = TAG_INVULN_FRAMES;
  incoming.jumpsLeft = 2;
  incoming.onGround = true;
  incoming.tagRush = RUSH_FRAMES;
  incoming.trail = [];
  target.vx = side === "P1" ? -6 : 6;
  target.vy = -8;
  target.tagOutTimer = 18;
  // tagging out ends Format C: (digitalEffect.js) so the benched fighter isn't left half-digital
  target.digitalT = 0;
  // Don's attack lock from his note volley (projectiles.js spawnNotes) is cleared too, so he can attack again when he comes back in. The notes already in the air keep flying.
  target.volleyT = 0;
}

export function makeTeam(side, ids) {
  if (ids.length === 0) {
    throw new Error("makeTeam requires at least one fighter id");
  }
  const facing = side === "P1" ? 1 : -1;
  const x = side === "P1" ? WORLD.spawnP1 : WORLD.spawnP2;
  const fighters = ids.map((id) => {
    const f = makeFighter(id, x, WORLD.spawnFeet - 72, facing);
    f.onGround = true;
    f.vy = 0;
    return f;
  });
  return { side, fighters, activeIndex: 0, tagCooldown: 0 };
}

export function activeFighter(team) {
  return team.fighters[team.activeIndex];
}

export function tickTeam(team) {
  if (team.tagCooldown > 0) {
    team.tagCooldown--;
  }
  team.fighters.forEach((f, i) => {
    if (!f.ko) {
      if (i !== team.activeIndex) {
        f.hp = Math.min(f.maxHp, f.hp + HEAL_PER_FRAME);
        f.damage = Math.max(0, f.damage - 0.1);
      }
    }
  });
}

export function tryTag(team) {
  if (team.tagCooldown > 0) {
    return false;
  }
  const active = activeFighter(team);
  if (active.hitstun > 0) {
    return false;
  }
  let next = -1;
  for (let step = 1; step < team.fighters.length; step++) {
    const idx = (team.activeIndex + step) % team.fighters.length;
    if (!team.fighters[idx].ko) {
      next = idx;
      break;
    }
  }
  if (next === -1) {
    return false;
  }
  const incoming = team.fighters[next];
  configureRushIn(incoming, active, team.side);
  team.activeIndex = next;
  team.tagCooldown = TAG_COOLDOWN_FRAMES;
  emitTag();
  return true;
}

export function autoTagIfDown(team) {
  const active = activeFighter(team);
  if (!active.ko) {
    return false;
  }
  for (let step = 1; step < team.fighters.length; step++) {
    const idx = (team.activeIndex + step) % team.fighters.length;
    const f = team.fighters[idx];
    if (!f.ko) {
      configureRushIn(f, active, team.side);
      f.invuln = TAG_INVULN_FRAMES + 12;
      team.activeIndex = idx;
      team.tagCooldown = TAG_COOLDOWN_FRAMES;
      emitTag();
      return true;
    }
  }
  return false;
}

export function teamWiped(team) {
  return team.fighters.every((f) => f.ko);
}

// keepMeter: the ultimate meter carries over from round to round (a new match starts it empty).
// feet: the floor the round starts on (the floor the last knockout landed on; the stage's start floor otherwise).
export function resetTeam(team, side, { keepMeter = false, feet = WORLD.spawnFeet } = {}) {
  const facing = side === "P1" ? 1 : -1;
  const x = side === "P1" ? WORLD.spawnP1 : WORLD.spawnP2;
  team.fighters.forEach((f) => {
    f.x = x;
    f.y = feet - f.h;
    f.vx = 0;
    f.vy = 0;
    f.facing = facing;
    f.fallBounce = null;
    f.maxHp = Math.round(maxHpFor(f.id) * (f.healthTier ?? 1));
    f.hp = f.maxHp;
    f.hpLayers = hpLayersFor(f.id);
    f.damage = 0;
    f.hitstun = 0;
    f.attackActive = 0;
    f.attackCooldown = 0;
    f.invuln = 0;
    f.ko = false;
    f.koShow = false;
    f.koSeen = false;
    f.victoryPose = false;
    f.noLabel = false;
    f.inkTimer = 0;
    f.gregInk = 0;
    f.beerSlowT = 0;
    f.stitched = 0;
    f.jumpsLeft = 2;
    f.onGround = true;
    f.dropThrough = 0;
    f.damageOverlay = 0;
    f.flashTimer = 0;
    f.flashStage = "none";
    f.lightChain = 0;
    f.lightChainTimer = 0;
    f.landTimer = 0;
    f.tagOutTimer = 0;
    f.tagRush = 0;
    // a reset mid-finale (Hew) puts him back on the stage with nothing left to play
    f.offstage = false;
    f.finaleDir = 0;
    f.chain = null;
    // a round can end while a fighter is held, holding someone, frozen, snared, mid-ultimate or mid-move (a timeout ends the round
    // without playing any of it out). None of that may carry into the next round, where it would toss, hurt or pin the fresh fighter
    f.carriedBy = null;
    f.carrying = null;
    f.carryTimer = 0;
    f.tossKind = null;
    f.tossBtn = null;
    f.slamBy = null;
    f.slamT = 0;
    f.slamRide = false;
    f.snaredBy = null;
    f.snareT = 0;
    f.iceBy = null;
    f.iceT = 0;
    f.cineBy = null;
    f.ballT = 0;
    f.ballIn = null;
    f.flying = false;
    f.floorTimer = 0;
    f.hypnoT = 0;
    f.hypnoBy = null;
    f.volleyT = 0;
    f.move = null;
    f.moveAnim = "";
    f.moveTotal = 0;
    f.attackKind = "none";
    f.attackStartup = 0;
    f.pose = null;
    clearDrumFall(f);
    // Phil's Arrow Retreat: a stale aim would fire its arrow (an instant KO) into the next round
    cancelArrowUlt(f);
    // the timed effects end with the round: Format C (Buddy) would otherwise leave him untouchable into the next one, Binary Time's
    // slow would leave the foe slowed, and an open juggle could auto-swing at a fresh opponent. Their cooldowns are not touched.
    f.digitalT = 0;
    f.slowT = 0;
    f.slowAcc = 0;
    f.slowSkip = false;
    f.juggleOn = false;
    f.juggleAuto = 0;
    f.juggleQueued = false;
    const meter = f.meter;
    const meterFull = f.meterFull;
    resetMeters(f);
    if (keepMeter) {
      f.meter = meter;
      f.meterFull = meterFull;
    }
  });
  team.activeIndex = 0;
  team.tagCooldown = 0;
}
