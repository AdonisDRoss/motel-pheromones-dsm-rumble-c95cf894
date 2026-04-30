import { emitTag } from "./events";
import { makeFighter } from "./fighter";
import { resetMeters } from "./meters";
import {
  DEFAULT_HP,
  Fighter,
  FighterId,
  HEAL_PER_FRAME,
  STAGE_H,
  STAGE_W,
  TAG_COOLDOWN_FRAMES,
  TAG_INVULN_FRAMES,
  Team,
} from "./types";

const RUSH_FRAMES = 14;
const RUSH_SPEED = 22;

function configureRushIn(incoming: Fighter, target: Fighter, side: "P1" | "P2") {
  // Land on the main floor at the outgoing fighter's x
  const groundY = STAGE_H - 80 - incoming.h;
  // Start just off the player's side of the screen at floor height
  const fromX = side === "P1" ? -incoming.w - 40 : STAGE_W + 40;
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
  // Outgoing: slight back-launch for hype
  target.vx = side === "P1" ? -6 : 6;
  target.vy = -8;
  // Drive the tagOut animation for a short window so the outgoing fighter
  // visibly plays the exit pose before disappearing.
  target.tagOutTimer = 18;
}

export function makeTeam(side: "P1" | "P2", ids: FighterId[]): Team {
  if (ids.length === 0) throw new Error("makeTeam requires at least one fighter id");
  const facing: 1 | -1 = side === "P1" ? 1 : -1;
  const x = side === "P1" ? 220 : STAGE_W - 264;
  // Spawn directly on the main floor (matches PLATFORMS[0] in stage.ts at y = STAGE_H - 80).
  const FLOOR_TOP = STAGE_H - 80;
  const fighters = ids.map((id) => {
    const f = makeFighter(id, x, FLOOR_TOP - 72 /* fighter.h */, facing);
    f.onGround = true;
    f.vy = 0;
    return f;
  });
  return {
    side,
    fighters,
    activeIndex: 0,
    tagCooldown: 0,
  };
}

export function activeFighter(team: Team): Fighter {
  return team.fighters[team.activeIndex];
}

export function tickTeam(team: Team) {
  if (team.tagCooldown > 0) team.tagCooldown--;
  // Offscreen healing for benched, non-KO fighters
  team.fighters.forEach((f, i) => {
    if (f.ko) return;
    if (i === team.activeIndex) return;
    f.hp = Math.min(f.maxHp, f.hp + HEAL_PER_FRAME);
    // Bench reset: damage % decays slowly while healing
    f.damage = Math.max(0, f.damage - 0.1);
  });
}

/** Try to swap active fighter with the next non-KO reserve. Returns true if swapped. */
export function tryTag(team: Team): boolean {
  if (team.tagCooldown > 0) return false;
  const active = activeFighter(team);
  if (active.hitstun > 0) return false;
  // Find next alive reserve
  let next = -1;
  for (let step = 1; step < team.fighters.length; step++) {
    const idx = (team.activeIndex + step) % team.fighters.length;
    if (!team.fighters[idx].ko) { next = idx; break; }
  }
  if (next === -1) return false;

  const incoming = team.fighters[next];
  configureRushIn(incoming, active, team.side);

  team.activeIndex = next;
  team.tagCooldown = TAG_COOLDOWN_FRAMES;
  emitTag();
  return true;
}

/** Auto-tag in the next reserve if active is KO'd. Returns true if a swap happened. */
export function autoTagIfDown(team: Team): boolean {
  const active = activeFighter(team);
  if (!active.ko) return false;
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

export function teamWiped(team: Team): boolean {
  return team.fighters.every((f) => f.ko);
}

export function resetTeam(team: Team, side: "P1" | "P2") {
  const facing: 1 | -1 = side === "P1" ? 1 : -1;
  const x = side === "P1" ? 220 : STAGE_W - 264;
  const FLOOR_TOP = STAGE_H - 80;
  team.fighters.forEach((f) => {
    f.x = x;
    f.y = FLOOR_TOP - f.h;
    f.vx = 0; f.vy = 0;
    f.facing = facing;
    f.hp = DEFAULT_HP;
    f.maxHp = DEFAULT_HP;
    f.damage = 0;
    f.hitstun = 0;
    f.attackActive = 0;
    f.attackCooldown = 0;
    f.invuln = 0;
    f.ko = false;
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
    resetMeters(f);
  });
  team.activeIndex = 0;
  team.tagCooldown = 0;
}