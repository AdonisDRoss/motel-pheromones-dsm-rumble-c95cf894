import { activeFighter } from "./team";
import { difficultyProfile } from "./settings";

// CPU opponent. Instead of walking in and jabbing forever, it reads the
// distance and what the player is doing, then picks a short "plan" (a few
// frames of button input) based on that fighter's personality.

// How each fighter likes to play. Chances are 0..1 per decision.
//   range:   distance it tries to hold (px between centres)
//   patience: frames it waits between decisions (higher = calmer)
//   block / antiAir / punish: how often it reacts to those situations
//   aggro:   how often it walks in instead of holding its spot
//   moves:   weighted picks when it decides to attack
const STYLES = {
  // biker bassist: slow, patient bruiser. Waits, blocks, punishes hard, loves grabs
  Hew: {
    range: 95, patience: 22, block: 0.55, antiAir: 0.35, punish: 0.85, aggro: 0.35,
    close: [["heavy", 4], ["grab", 4], ["jab2", 2], ["sweep", 1]],
    mid: [["special:heavy", 3], ["special:kick", 2], ["jumpIn:light", 2], ["walkIn", 3]],
    far: [["special:light", 3], ["walkIn", 5], ["wait", 2]],
    toss: "heavy",
  },
  // smooth frontman: flashy, likes to zone then dive in
  Donny: {
    range: 150, patience: 14, block: 0.35, antiAir: 0.5, punish: 0.6, aggro: 0.55,
    close: [["jab3", 4], ["kick", 2], ["grab", 1], ["heavy", 1]],
    mid: [["special:light", 3], ["special:kick", 3], ["jumpIn:kick", 2], ["jumpIn:light", 1], ["walkIn", 2]],
    far: [["special:light", 4], ["special:heavy", 2], ["walkIn", 3]],
    toss: "kick",
  },
  // drummer: calm, few wasted moves, keeps spacing and pokes on the beat
  JT: {
    range: 120, patience: 18, block: 0.6, antiAir: 0.6, punish: 0.75, aggro: 0.3,
    close: [["jab3", 2], ["sweep", 3], ["kick", 2], ["backOff", 2]],
    mid: [["kick", 2], ["special:light", 3], ["special:kick", 2], ["wait", 2]],
    far: [["special:light", 4], ["special:heavy", 2], ["walkIn", 2], ["wait", 2]],
    toss: "light",
  },
  // rhythm guitarist: precise counter-puncher, spaces and whiff-punishes
  Jackson: {
    range: 110, patience: 16, block: 0.5, antiAir: 0.45, punish: 0.9, aggro: 0.45,
    close: [["jab3", 4], ["lowJab", 2], ["grab", 2], ["backOff", 1]],
    mid: [["special:light", 3], ["special:kick", 3], ["jumpIn:light", 1], ["walkIn", 2]],
    far: [["special:light", 3], ["walkIn", 3], ["wait", 2]],
    toss: "kick",
  },
  // print-shop bassist: shy, keeps his distance and zones; only commits up close when cornered
  Greg: {
    range: 140, patience: 20, block: 0.55, antiAir: 0.4, punish: 0.7, aggro: 0.3,
    close: [["heavy", 3], ["backOff", 3], ["jab3", 2], ["grab", 1]],
    mid: [["special:heavy", 3], ["special:kick", 2], ["heavy", 2], ["backOff", 2]],
    far: [["special:light", 4], ["special:kick", 2], ["walkIn", 2], ["wait", 2]],
    toss: "heavy",
  },
  // shredder: fast, aggressive, mixes up pressure and never lets up
  Johnny: {
    range: 70, patience: 10, block: 0.4, antiAir: 0.5, punish: 0.8, aggro: 0.8,
    close: [["jab3", 3], ["heavy", 2], ["kick", 2], ["grab", 1]],
    mid: [["walkIn", 3], ["kick", 2], ["heavy", 1]],
    far: [["walkIn", 4], ["wait", 1]],
    toss: "slam",
  },
};

const DEFAULT_STYLE = {
  range: 100, patience: 16, block: 0.4, antiAir: 0.35, punish: 0.6, aggro: 0.5,
  close: [["jab3", 3], ["heavy", 2], ["kick", 2], ["grab", 1]],
  mid: [["walkIn", 3], ["kick", 1], ["jumpIn:kick", 1]],
  far: [["walkIn", 4], ["wait", 1]],
  toss: "heavy",
};

export function makeAiBrain() {
  return { plan: [], wait: 20, frame: 0, lastPlan: "" };
}

function clearAll(into) {
  for (const k of ["left", "right", "up", "down", "attack", "kickHeld", "grabHeld"]) {
    into[k] = false;
  }
  for (const k of ["upPressed", "attackPressed", "tagPressed", "superPressed", "lightPressed", "heavyPressed", "kickPressed", "grabPressed", "grabCarryPressed", "grabThrowPressed", "specialPressed", "groovePressed"]) {
    into[k] = false;
  }
}

function pickWeighted(list) {
  const total = list.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [name, w] of list) {
    r -= w;
    if (r <= 0) {
      return name;
    }
  }
  return list[0][0];
}

const rep = (n, frame) => Array.from({ length: n }, () => ({ ...frame }));

// Builds a list of per-frame inputs. "fwd"/"back" are resolved against facing when played.
function buildPlan(name, style) {
  const press = (btn, extra = {}) => ({ [btn]: true, ...extra });
  switch (name) {
    case "walkIn":
      return rep(12 + Math.floor(Math.random() * 14), { fwd: true });
    case "backOff":
      return rep(14 + Math.floor(Math.random() * 10), { back: true });
    case "wait":
      return rep(10 + Math.floor(Math.random() * 16), {});
    case "block":
      return rep(16, { back: true, kickHeld: true });
    case "jab2":
      return [press("lightPressed"), ...rep(7, {}), press("lightPressed"), ...rep(10, {})];
    case "jab3":
      return [press("lightPressed"), ...rep(7, {}), press("lightPressed"), ...rep(7, {}), press("lightPressed"), ...rep(12, {})];
    case "heavy":
      return [press("heavyPressed"), ...rep(22, {})];
    case "kick":
      return [press("kickPressed"), ...rep(16, {})];
    case "sweep":
      return [{ down: true }, press("kickPressed", { down: true }), ...rep(18, { down: true })];
    case "lowJab":
      return [{ down: true }, press("lightPressed", { down: true }), ...rep(8, { down: true }), press("lightPressed", { down: true }), ...rep(10, {})];
    case "grab":
      return [...rep(4, { fwd: true }), press("grabPressed", { fwd: true }), ...rep(14, {})];
    case "ultimate":
      return [press("specialPressed"), ...rep(30, {})];
    default:
      if (name.startsWith("special:")) {
        // quarter circle forward: down, down-forward, forward + button
        const btn = name.split(":")[1] + "Pressed";
        return [{ down: true }, { down: true }, { down: true, fwd: true }, { down: true, fwd: true }, { fwd: true }, { fwd: true, [btn]: true }, ...rep(24, {})];
      }
      if (name.startsWith("jumpIn:")) {
        const btn = name.split(":")[1] + "Pressed";
        return [{ upPressed: true, up: true, [btn]: true }, ...rep(40, {})];
      }
      return rep(10, {});
  }
}

export function tickAi(brain, selfTeam, enemyTeam, into) {
  brain.frame++;
  const me = activeFighter(selfTeam);
  const foe = activeFighter(enemyTeam);
  clearAll(into);
  if (me.ko || me.hitstun > 0 || me.carriedBy) {
    brain.plan = [];
    return;
  }
  const diff = difficultyProfile();
  const style = STYLES[me.id] ?? DEFAULT_STYLE;
  const chance = (p) => Math.min(0.97, p * diff.react);
  const dx = foe.x + foe.w / 2 - (me.x + me.w / 2);
  const adx = Math.abs(dx);
  const toward = dx >= 0 ? "right" : "left";
  const away = dx >= 0 ? "left" : "right";

  // holding someone: walk a beat, then finish with this fighter's favourite toss
  if (me.carrying) {
    brain.plan = [];
    brain.carryFor = (brain.carryFor ?? 0) + 1;
    into[toward] = true;
    if (brain.carryFor > 18 + Math.floor(Math.random() * 20)) {
      into[style.toss + "Pressed"] = true;
      brain.carryFor = 0;
    }
    return;
  }
  brain.carryFor = 0;

  // reactions interrupt whatever it was doing (only if it isn't mid-attack itself)
  const meBusy = me.attackCooldown > 0;
  const foeAttacking = foe.attackStartup > 0 || foe.attackActive > 0;
  const foeRecovering = foe.attackCooldown > 0 && foe.attackStartup === 0 && foe.attackActive === 0 && foe.attackKind !== "none";
  const foeDiving = !foe.onGround && foe.vy > -2 && adx < 150 && foe.y < me.y;
  // it needs a few frames to notice a new attack (more on easier settings)
  const atkKey = foe.moveTotal + ":" + foe.attackKind;
  if (foeAttacking && brain.seenKey !== atkKey) {
    brain.seenKey = atkKey;
    brain.seenAt = brain.frame;
  }
  const noticed = brain.frame - (brain.seenAt ?? 0) >= diff.delay;
  if (!meBusy && brain.reactAt !== atkKey) {
    // one block roll per attack (rolling every frame made it block nearly always)
    const blockRoll = foeAttacking && noticed && adx < 110 && foe.onGround && brain.blockRolled !== atkKey;
    if (blockRoll) {
      brain.blockRolled = atkKey;
    }
    if (blockRoll && Math.random() < chance(style.block)) {
      brain.plan = buildPlan("block", style);
      brain.reactAt = atkKey;
    } else if (foeDiving && Math.random() < chance(style.antiAir) * 0.08) {
      brain.plan = buildPlan("jumpIn:light", style);
    } else if (foeRecovering && adx < 90 && Math.random() < chance(style.punish) * 0.25) {
      brain.plan = buildPlan(adx < 60 ? "heavy" : "kick", style);
      brain.reactAt = foe.moveTotal + ":" + foe.attackKind;
    }
  }

  if (brain.plan.length === 0) {
    if (brain.wait > 0) {
      brain.wait--;
      // drift toward its preferred spacing while thinking
      if (adx > style.range + 30) {
        into[toward] = true;
      } else if (adx < style.range - 50 && Math.random() < 0.5) {
        into[away] = true;
      }
      return;
    }
    let choice;
    if (diff.slip && Math.random() < diff.slip) {
      // easier CPUs lose the thread now and then
      brain.plan = buildPlan("wait", style);
      brain.wait = Math.floor(style.patience * diff.patience);
      return;
    }
    if (me.meterFull && adx < (me.id === "JT" ? 260 : 90) && Math.random() < diff.ult) {
      choice = "ultimate";
    } else if (adx < 70) {
      choice = pickWeighted(style.close);
    } else if (adx < 200) {
      choice = Math.random() < Math.min(0.95, style.aggro * diff.aggro) ? pickWeighted(style.mid) : pickWeighted([["wait", 2], ...style.mid]);
    } else {
      choice = pickWeighted(style.far);
    }
    // don't spam the exact same plan back to back
    if (choice === brain.lastPlan && choice !== "walkIn" && Math.random() < 0.6) {
      choice = adx < 70 ? "backOff" : "wait";
    }
    brain.lastPlan = choice;
    brain.plan = buildPlan(choice, style);
    brain.wait = Math.floor(style.patience * diff.patience * (0.5 + Math.random()));
  }

  const step = brain.plan.shift();
  if (!step) {
    return;
  }
  if (step.fwd) {
    into[toward] = true;
  }
  if (step.back) {
    into[away] = true;
  }
  for (const k of Object.keys(step)) {
    if (k !== "fwd" && k !== "back") {
      into[k] = step[k];
    }
  }
  if (step.lightPressed) {
    into.attack = true;
    into.attackPressed = true;
  }
}
