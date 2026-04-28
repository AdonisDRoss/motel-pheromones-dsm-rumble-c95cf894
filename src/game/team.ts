import { emitTag } from "./events";
import { makeFighter } from "./fighter";
import {
  DEFAULT_HP,
  Fighter,
  FighterId,
  HEAL_PER_FRAME,
  STAGE_W,
  TAG_COOLDOWN_FRAMES,
  TAG_INVULN_FRAMES,
  Team,
} from "./types";

export function makeTeam(side: "P1" | "P2", ids: [FighterId, FighterId, FighterId]): Team {
  const facing: 1 | -1 = side === "P1" ? 1 : -1;
  const x = side === "P1" ? 220 : STAGE_W - 264;
  const fighters = ids.map((id) => {
    const f = makeFighter(id, x, 120, facing);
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
  // Spawn incoming above the outgoing position (drops in)
  incoming.x = active.x;
  incoming.y = active.y - 200;
  incoming.vx = 0;
  incoming.vy = 0;
  incoming.facing = active.facing;
  incoming.hitstun = 0;
  incoming.attackActive = 0;
  incoming.attackCooldown = 0;
  incoming.invuln = TAG_INVULN_FRAMES;
  incoming.jumpsLeft = 2;
  incoming.onGround = false;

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
      f.x = active.x;
      f.y = active.y - 200;
      f.vx = 0; f.vy = 0;
      f.facing = active.facing;
      f.hitstun = 0;
      f.invuln = TAG_INVULN_FRAMES + 12;
      f.jumpsLeft = 2;
      f.onGround = false;
      team.activeIndex = idx;
      team.tagCooldown = TAG_COOLDOWN_FRAMES;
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
  team.fighters.forEach((f) => {
    f.x = x;
    f.y = 120;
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
    f.onGround = false;
    f.dropThrough = 0;
  });
  team.activeIndex = 0;
  team.tagCooldown = 0;
}