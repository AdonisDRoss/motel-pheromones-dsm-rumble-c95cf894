import { activeFighter } from "./team";
import { difficultyProfile } from "./settings";
import { profileFor } from "./moves";
import { PLATFORMS, WORLD } from "./stages/current";
import { GET_UP_FRAMES, HEAL_HOLD, MAX_FALL, STAGE_W, WALK_MAX } from "./types";
import { currentZones } from "./hazardZones";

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
  // the Unhinged Frontman: never backs off, snags you in and beats on you
  Bird: {
    range: 70, patience: 8, block: 0.3, antiAir: 0.45, punish: 0.85, aggro: 0.9,
    close: [["jab3", 3], ["heavy", 2], ["grab", 2], ["kick", 1]],
    mid: [["special:heavy", 3], ["special:light", 3], ["walkIn", 2]],
    far: [["special:kick", 2], ["walkIn", 4], ["special:heavy", 1]],
    toss: "slam",
  },
  // the Rolling Ruin: walks you down, flurries up close, rolls in from mid range
  "Stan Lee": {
    range: 65, patience: 12, block: 0.5, antiAir: 0.45, punish: 0.8, aggro: 0.7,
    close: [["special:light", 3], ["jab3", 2], ["heavy", 2], ["grab", 2]],
    mid: [["special:heavy", 3], ["special:kick", 2], ["walkIn", 3]],
    far: [["special:heavy", 2], ["walkIn", 4], ["special:kick", 1]],
    toss: "slam",
  },
  // the strategist: keeps her distance, hems you in, then drops a trophy on you
  Amber: {
    range: 150, patience: 18, block: 0.55, antiAir: 0.5, punish: 0.75, aggro: 0.35,
    close: [["jab3", 3], ["backOff", 3], ["kick", 2], ["grab", 1]],
    mid: [["special:kick", 3], ["special:heavy", 3], ["backOff", 1], ["walkIn", 1]],
    far: [["special:light", 4], ["special:heavy", 2], ["special:kick", 2], ["wait", 1]],
    toss: "slam",
  },
  // shredder: fast, aggressive, mixes up pressure and never lets up
  Johnny: {
    range: 70, patience: 10, block: 0.4, antiAir: 0.5, punish: 0.8, aggro: 0.8,
    close: [["jab3", 3], ["heavy", 2], ["kick", 2], ["grab", 1]],
    mid: [["special:kick", 3], ["walkIn", 2], ["kick", 2], ["special:heavy", 1]],
    far: [["special:light", 4], ["special:heavy", 2], ["walkIn", 3], ["wait", 1]],
    toss: "slam",
  },
  // the final boss: never lets up. Closes the distance, presses forward, punishes every gap and throws in grabs
  Halvorsen: {
    range: 80, patience: 6, block: 0.6, antiAir: 0.5, punish: 1, aggro: 0.95,
    close: [["jab3", 4], ["heavy", 3], ["kick", 2], ["grab", 2]],
    mid: [["walkIn", 4], ["jumpIn:kick", 3], ["special:heavy", 2], ["special:light", 2], ["kick", 2]],
    far: [["walkIn", 6], ["special:light", 2], ["jumpIn:light", 1]],
    toss: "heavy",
  },
};

// the final boss plays at this level whatever the player's CPU setting is: he reacts at once, makes his decisions fastest,
// always presses forward, and fires his ultimate whenever he can. In the red third of his health he turns defensive and heals,
// like any CPU (see tickAi). smart: he also reads the fight (see the notes above habitShare)
export const BOSS_DIFFICULTY = { id: "boss", label: "BOSS", react: 2.5, delay: 0, patience: 0.4, aggro: 1.5, ult: 1, slip: 0, chase: 1, smart: true };
// the gauntlet's ninjas: round 1 plays at the player's CPU level, and each round moves further toward the boss level
// (tier 0 in round 1, tier 9 in round 10). The brain carries the result as diffOverride (GameCanvas sets it).
export function gauntletDifficulty(tier) {
  const base = difficultyProfile();
  const t = Math.max(0, Math.min(1, tier / 9));
  const mix = (a, b) => a + (b - a) * t;
  const B = BOSS_DIFFICULTY;
  return {
    ...base,
    react: mix(base.react, B.react),
    delay: mix(base.delay, B.delay),
    patience: mix(base.patience, B.patience),
    aggro: mix(base.aggro, B.aggro),
    ult: mix(base.ult, B.ult),
    slip: mix(base.slip, B.slip),
    chase: mix(base.chase, B.chase),
    smart: t >= 0.8,
  };
}
// Halvorsen (the final boss) and Don Yeti (the secret 12th fight, and the hardest fighter to beat) play at boss level
const BOSS_IDS = ["Halvorsen", "Don Yeti", "White Ninja", "Ronny"];
// frames a knocked-down CPU lies there before it presses to get up
const DOWN_REACTION_FRAMES = 20;

// the health bar's red third (under a third of max health): a CPU this hurt turns defensive. It guards about twice as often,
// keeps its distance, and when its groove is full it heals instead of walking in (see tickAi)
const HURT_FRAC = 1 / 3;
const HURT_STALL_FRAMES = 600; // ten seconds of guarding with no attack of its own, then a hurt CPU presses again
const HURT_BLOCK = 2;
// a melee ultimate's box reaches about 145 px centre to centre (reach 110 from the fighter's edge), so the CPU throws it inside
// 120. JT's beam crosses the room, so JT throws from further off. A full-groove CPU out of range walks in this often.
const ULT_RANGE = 120;
const JT_ULT_RANGE = 260;
const ULT_WALK_IN = 0.5;
// the groove heal (fighter.js) is a hold of the ultimate button for HEAL_HOLD frames (1.5 seconds), plus a margin
const HEAL_FRAMES = HEAL_HOLD + 5;
// a hurt CPU heals only with this much room (px centre to centre); closer than that it backs off first
const HEAL_SPACE = 120;
// Buddy's satellite laser is armed after his hijack (satellite.js). A CPU with it armed backs off until it has this much room
// (centre to centre) unless it is cornered, then fires; the column falls where you stand at the press
const LASER_ROOM = 200;
// navigation (gap jumps and level changes) can't run longer than this many frames in a row (4 seconds); then it rests for NAV_REST
// frames (2 seconds) so the CPU's planned moves get to play out (see tickAiPlan)
const NAV_RUN_MAX = 240;
const NAV_REST = 120;

const DEFAULT_STYLE = {
  range: 100, patience: 16, block: 0.4, antiAir: 0.35, punish: 0.6, aggro: 0.5,
  close: [["jab3", 3], ["heavy", 2], ["kick", 2], ["grab", 1]],
  mid: [["walkIn", 3], ["kick", 1], ["jumpIn:kick", 1]],
  far: [["walkIn", 4], ["wait", 1]],
  toss: "heavy",
};

export function makeAiBrain() {
  return { plan: [], wait: 20, frame: 0, lastPlan: "", hazardDecided: false, braveT: 0 };
}

function clearAll(into) {
  for (const k of ["left", "right", "up", "down", "attack", "kickHeld", "grabHeld", "specialHeld"]) {
    into[k] = false;
  }
  for (const k of ["upPressed", "attackPressed", "tagPressed", "superPressed", "lightPressed", "heavyPressed", "kickPressed", "grabPressed", "grabCarryPressed", "grabThrowPressed", "specialPressed", "specialTap", "groovePressed"]) {
    into[k] = false;
  }
}

// the input that makes a held fighter's toss (fighter.js): light = shove, heavy = power slam, kick = punt. There is no slam button,
// so a "slam" style presses heavy. (The style used to press "slamPressed", which nothing reads, so those CPUs never let go on purpose.)
export function tossButton(toss) {
  return (toss === "slam" ? "heavy" : toss) + "Pressed";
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

// what a hurt CPU does instead of pressing: guard and keep its distance, and let the foe come to it. Up close and in the
// middle it doesn't lunge with its specials (those carry it forward). From far off it may still throw a ranged special.
function defensivePick(adx, style) {
  if (adx < 70) {
    return pickWeighted([["backOff", 5], ["block", 3], ["wait", 2]]);
  }
  if (adx < 200) {
    return pickWeighted([["backOff", 4], ["wait", 4], ["block", 1]]);
  }
  return pickWeighted([["wait", 3], ...style.far.filter(([name]) => name !== "walkIn" && !name.startsWith("jumpIn:"))]);
}

// ---------- the final boss reads the fight ----------
// Only the boss does these (BOSS_DIFFICULTY.smart). He keeps count of the attacks you throw, so he guards the one you lean on
// (habitShare). He punishes nearly every recovery, follows a hit up at once with a jab, grabs you while you guard, techs a grab
// aimed at him, and stays out of your ultimate's reach unless he is close enough to punish. The other CPUs keep their tables.
const READ_MIN = 3; // attacks seen before he trusts the count
const READ_KEEP = 8; // attacks he remembers
const FOE_ULT_RANGE = ULT_RANGE + 30; // a melee ultimate reaches about 145 px centre to centre; a little margin on top
const GUARD_GRAB_RANGE = 80; // a grab (a short walk, then the grab) reaches about this far centre to centre
const PUNISH_RANGE = 130; // he punishes a recovery from this far; up close it's a heavy or a kick, further out a walk in
const ZONE_PATIENCE = 30; // decisions he holds back from your ultimate's reach before he goes in anyway
// the share of your recent attacks that are the same kind as the one you are throwing (0 until he has seen a few)
function habitShare(brain, kind) {
  const kinds = brain.foeKinds ?? [];
  if (kinds.length < READ_MIN || !kind || kind === "none") {
    return 0;
  }
  return kinds.filter((k) => k === kind).length / kinds.length;
}
// plans that don't carry him toward you
const HOLDING = ["ultimate", "heal", "backOff", "block", "wait"];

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
    case "tech":
      // a press of grab within 10 frames of a grab landing breaks it (fighter.js, techAge)
      return [press("grabPressed"), ...rep(3, {})];
    case "ultimate":
      // fighter.js reads a tap of the ultimate button from specialTap (the CPU's specialHeld is always set now)
      return [press("specialPressed", { specialTap: true }), ...rep(30, {})];
    case "heal":
      // hold the ultimate button: after 1.5 seconds with a full groove, half the lost health comes back (fighter.js)
      return rep(HEAL_FRAMES, { specialHeld: true });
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

// ---------- getting onto the same level as the opponent ----------
// Platforms are jump-through ledges. When the opponent stands on one above, the CPU
// walks under it and jumps up (via a lower ledge if it's too high for one jump);
// when the opponent is below, it walks off the edge or drops through. If it decides
// not to chase (easier settings, or no way up) it waits underneath instead of
// swinging at the air.
const LEVEL_GAP = 40;
const feetOf = (f) => f.y + f.h;
function ledgeUnder(f) {
  if (!f.onGround) {
    return null;
  }
  const fy = feetOf(f);
  return PLATFORMS.find((p) => Math.abs(p.y - fy) < 3 && f.x + f.w > p.x + 2 && f.x < p.x + p.w - 2) ?? null;
}
function jumpReach(f) {
  const pr = profileFor(f.id);
  return (pr.jumpVy * pr.jumpVy) / (2 * pr.gravity) - 16;
}
// next ledge to jump to on the way up to `target` (any number of hops), or null if there's no way
function nextLedge(me, target) {
  const reach = jumpReach(me);
  const start = feetOf(me);
  // breadth-first over heights: from a height you can reach any ledge up to `reach` above it
  const ledges = PLATFORMS.filter((p) => p.passThrough);
  const seen = new Set();
  let frontier = [{ y: start, first: null }];
  for (let depth = 0; depth < 6 && frontier.length; depth++) {
    const next = [];
    for (const node of frontier) {
      for (const p of ledges) {
        const up = node.y - p.y;
        if (seen.has(p) || up < 20 || up > reach) {
          continue;
        }
        const first = node.first ?? p;
        if (p === target) {
          return first;
        }
        seen.add(p);
        next.push({ y: p.y, first });
      }
    }
    frontier = next;
  }
  return null;
}
function navigate(brain, me, foe, into, diff, style) {
  const meFeet = feetOf(me);
  const foeFeet = feetOf(foe);
  const foeCx = foe.x + foe.w / 2;
  const meCx = me.x + me.w / 2;
  // only steer while both are standing somewhere and the heights really differ
  if (Math.abs(meFeet - foeFeet) <= LEVEL_GAP) {
    brain.navTarget = null;
    return false;
  }
  if (!foe.onGround) {
    return false; // they're mid-air; keep the current plan for when they land
  }
  if (!me.onGround) {
    // mid-jump on the way up: keep drifting over the ledge we're aiming for
    const t = brain.navLedge;
    if (t && meFeet < t.y + 4) {
      const c = t.x + t.w / 2;
      if (Math.abs(meCx - c) > Math.max(6, t.w / 2 - 18)) {
        into[c > meCx ? "right" : "left"] = true;
      }
    }
    return true;
  }
  brain.plan = [];
  // jump pressed: hold it (and its direction) until the feet leave the ground
  if (brain.frame - (brain.navJumpAt ?? -99) < 6) {
    into.up = true;
    if (brain.navJumpDir) {
      into[brain.navJumpDir > 0 ? "right" : "left"] = true;
    }
    return true;
  }
  if (foeFeet > meFeet) {
    // they're below: walk off the edge toward them, or drop straight through
    const mine = ledgeUnder(me);
    if (!mine || !mine.passThrough) {
      return false;
    }
    if (foeCx < mine.x - 4 || foeCx > mine.x + mine.w + 4) {
      into[foeCx > meCx ? "right" : "left"] = true;
    } else {
      into.down = true;
    }
    return true;
  }
  // they're above: decide once per perch whether to go up after them
  const perch = ledgeUnder(foe);
  if (!perch) {
    return false;
  }
  // a CPU that chose to wait thinks again every few seconds
  if (brain.navTarget === perch && !brain.navChase && brain.frame - brain.navStart > 200) {
    brain.navTarget = null;
  }
  if (brain.navTarget !== perch) {
    brain.navTarget = perch;
    brain.navChase = Math.random() < (diff.chase ?? 0.75);
    brain.navStart = brain.frame + diff.delay * 2;
    brain.navJumps = 0;
  }
  const step = brain.navChase && brain.navJumps < 5 ? nextLedge(me, perch) : null;
  if (!step || brain.frame < brain.navStart) {
    // wait underneath, a little off to the side, ready for them to come down
    const want = foeCx + (meCx < foeCx ? -1 : 1) * Math.min(90, style.range);
    if (Math.abs(meCx - want) > 14) {
      into[want > meCx ? "right" : "left"] = true;
    }
    if (brain.navChase && brain.navJumps >= 5 && brain.frame % 240 === 0) {
      brain.navJumps = 0; // try again in a bit
    }
    return true;
  }
  // where can it stand right now? (anywhere on the floor, or along its current ledge)
  const sup = ledgeUnder(me);
  const sx0 = sup && sup.passThrough ? sup.x - me.w + 10 : 0;
  const sx1 = sup && sup.passThrough ? sup.x + sup.w - 10 : 1e9;
  // straight up works if it can stand somewhere that also overlaps the ledge above
  const lo = Math.max(sx0, step.x - me.w + 16);
  const hi = Math.min(sx1, step.x + step.w - 16);
  let goalX;
  let dirJump = 0;
  if (lo <= hi) {
    goalX = Math.max(lo, Math.min(hi, foeCx - me.w / 2));
  } else {
    // no air control once airborne, so pick the takeoff spot that lands a running jump on it
    const pr = profileFor(me.id);
    const v = -pr.jumpVy;
    const up = meFeet - step.y;
    const t = (v + Math.sqrt(Math.max(0, v * v - 2 * pr.gravity * up))) / pr.gravity;
    const travel = WALK_MAX * pr.walk * pr.drift * 1.1 * t;
    const buf = WALK_MAX * pr.walk * 3; // still walking during the 3-frame jump buffer
    // anywhere it lands overlapping the ledge is fine; aim for the middle when it can
    const landLo = step.x - me.w + 14;
    const landHi = step.x + step.w - 14;
    const landMid = step.x + step.w / 2 - me.w / 2;
    const opts = [1, -1].map((d) => {
      const shift = d * (travel + buf);
      const a = Math.max(sx0, Math.min(landLo, landHi) - shift);
      const b = Math.min(sx1, Math.max(landLo, landHi) - shift);
      return a <= b ? { d, x: Math.max(a, Math.min(b, landMid - shift)) } : null;
    }).filter(Boolean);
    const pick = opts.sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0];
    if (pick) {
      dirJump = pick.d;
      goalX = pick.x;
    } else {
      // can't land it cleanly from here: best effort from the nearest lip
      dirJump = step.x + step.w / 2 > meCx ? 1 : -1;
      goalX = dirJump > 0 ? sx1 - 16 : sx0 + 16;
    }
  }
  if (Math.abs(me.x - goalX) > (dirJump ? 6 : 10)) {
    into[goalX > me.x ? "right" : "left"] = true;
    return true;
  }
  if (dirJump) {
    into[dirJump > 0 ? "right" : "left"] = true;
  }
  brain.navLedge = step;
  // straight up through the ledge; the air steering above keeps it over the ledge.
  // Press jump once (pressing every frame keeps re-arming the jump buffer), then hold.
  into.up = true;
  if (brain.frame - (brain.navJumpAt ?? -99) > 20) {
    brain.navJumpAt = brain.frame;
    brain.navJumpDir = dirJump;
    brain.navJumps++;
    into.upPressed = true;
  }
  return true;
}

// ---------- gaps between solid platforms (the train's car roofs) ----------
// Two solid platforms at the same level with a gap between: a CPU that is across the gap from its foe walks to the lip and jumps.
// A jump keeps its takeoff speed (fighter.js: friction only in hitstun), so the takeoff spot is picked so the arc lands the body
// GAP_LAND px onto the far platform. The sideways speed is set at takeoff from the held way, so it holds that way until it leaves.
const GAP_MAX = 140; // the widest gap it will try to cross
const GAP_LAND = 24; // the body lands this far onto the far platform
const GAP_HOLD = 12; // frames it holds its jump input waiting to leave the ground, then it looks again
const PRESS_TOL = 2.6; // within this many px of the press spot it presses jump (it walks about 5 px a frame)

// how far a jump from the ground carries the fighter sideways: the arc fighter.js flies (gravity, then landing back at the takeoff
// height), at the takeoff speed, which it keeps all the way up
function airDistance(f) {
  const pr = profileFor(f.id);
  const vx = WALK_MAX * pr.walk * pr.drift * 1.1;
  let vy = pr.jumpVy;
  let y = 0;
  let frames = 0;
  do {
    vy = Math.min(MAX_FALL, vy + pr.gravity);
    y += vy;
    frames++;
  } while (!(y >= 0 && vy > 0) && frames < 400);
  return vx * frames;
}

// the nearest solid platform on the same level in direction s, if the gap to it is one this CPU will cross
function farSide(p, s) {
  let best = null;
  for (const q of PLATFORMS) {
    if (q === p || q.passThrough || Math.abs(q.y - p.y) > 1) {
      continue;
    }
    const gap = s > 0 ? q.x - (p.x + p.w) : p.x - (q.x + q.w);
    if (gap >= 0 && gap <= GAP_MAX && (!best || gap < best.gap)) {
      best = { q, gap };
    }
  }
  return best;
}

// across a gap from its foe: walk to the takeoff spot, press jump, and hold the way across until it has left the ground
function navigateGap(brain, me, foe, into, meBusy) {
  const g = brain.gapJump;
  if (!me.onGround) {
    // airborne on a gap jump: the takeoff is set, so keep the way held and let the arc carry it
    if (g) {
      into[g.key] = true;
      brain.gapThisFrame = true;
      return true;
    }
    return false;
  }
  if (g) {
    if (brain.frame - g.at <= GAP_HOLD) {
      // the jump is buffered: keep walking the way until it takes off
      into[g.key] = true;
      brain.gapThisFrame = true;
      return true;
    }
    brain.gapJump = null; // it did not leave the ground: look again below
  }
  if (meBusy) {
    return false;
  }
  const p = ledgeUnder(me);
  if (!p || p.passThrough || Math.abs(feetOf(foe) - feetOf(me)) > LEVEL_GAP) {
    return false;
  }
  const meCx = me.x + me.w / 2;
  const foeCx = foe.x + foe.w / 2;
  const s = foeCx > meCx ? 1 : -1;
  // the foe has to be across the gap: past this platform's edge in that direction
  if (s > 0 ? foeCx <= p.x + p.w : foeCx >= p.x) {
    return false;
  }
  const far = farSide(p, s);
  if (!far) {
    return false;
  }
  const q = far.q;
  const pr = profileFor(me.id);
  const D = airDistance(me);
  // the takeoff: the body's near edge, so the arc lands its far edge GAP_LAND px onto the far platform
  const want = s > 0 ? q.x + GAP_LAND - me.w - D : q.x + q.w - GAP_LAND + D;
  const takeoffX = Math.max(p.x, Math.min(p.x + p.w - me.w, want));
  // the jump is buffered for a few frames while it keeps walking, so the press comes that far before the takeoff
  const pressX = takeoffX - s * WALK_MAX * pr.walk * 3;
  const dist = s * (pressX - me.x);
  const key = s > 0 ? "right" : "left";
  brain.gapThisFrame = true;
  if (dist > PRESS_TOL) {
    into[key] = true;
    return true;
  }
  if (dist < -PRESS_TOL) {
    into[s > 0 ? "left" : "right"] = true;
    return true;
  }
  into[key] = true;
  into.up = true;
  into.upPressed = true;
  brain.gapJump = { key, at: brain.frame };
  return true;
}

// ---------- hazards: the CPU minds them on every stage ----------
// A zone is the rectangle a hazard hits (hazardZones.js), marked every frame by each stage's hazards. And the edge of a solid platform
// is a hazard too: walking off it drops the fighter onto whatever is below, a gap between cars or the track. So the CPU:
//   - does not jump up into an overhead zone its jump would reach
//   - does not walk into a ground zone, and steps out of one it is standing in
//   - does not walk off the edge of a solid platform. The one exception is a gap jump it makes on purpose (navigateGap).
const ZONE_LOOK = 36; // a ground zone is avoided this far ahead (a walk slides about 18 px after the key is let go)
const LIP_LOOK = 30; // the lip is held this far from the edge
// the CPU isn't scared of every hazard: when one comes into play it rolls once whether to walk through it. If it does, the zones stop
// steering it until it is clear of them (the ledge rule still does), with a cap so it can't stay brave in a hazard forever.
// A CPU that avoids everything isn't fun to fight.
const BRAVE_CHANCE = 0.5;
const BRAVE_TICKS = 150; // two and a half seconds at most
const bodyOf = (f) => ({ x: f.x + 4, y: f.y + 6, w: f.w - 8, h: f.h - 8 }); // the body the hazards hit (hazards.js tryHit)
const overlaps = (a, z) => a.x < z.x + z.w && a.x + a.w > z.x && a.y < z.y + z.h && a.y + a.h > z.y;

// what the zones make the CPU hold back this frame (written to `out`). threatened: a zone is in play, whether or not it steers.
// escaping: it is standing in a ground zone and is steering out of it.
function zoneRules(me, zones, b, out) {
  let threatened = false;
  if (zones.overhead.length > 0) {
    const reach = airDistance(me);
    const under = zones.overhead.some((z) => {
      const gap = b.x + b.w < z.x ? z.x - (b.x + b.w) : b.x > z.x + z.w ? b.x - (z.x + z.w) : 0;
      return gap <= reach;
    });
    if (under) {
      threatened = true;
      out.up = false;
      out.upPressed = false;
    }
  }
  if (!me.onGround) {
    return { threatened, escaping: false };
  }
  let escaping = false;
  const inside = zones.ground.find((z) => overlaps(b, z));
  if (inside) {
    // standing in a hazard: out by the nearer edge
    threatened = true;
    escaping = true;
    const outLeft = b.x + b.w - inside.x;
    const outRight = inside.x + inside.w - b.x;
    const dir = outLeft <= outRight ? "left" : "right";
    out.left = dir === "left";
    out.right = dir === "right";
  } else {
    for (const z of zones.ground) {
      if (b.y >= z.y + z.h || b.y + b.h <= z.y) {
        continue;
      }
      const toRight = z.x - (b.x + b.w);
      if (toRight >= 0 && toRight <= ZONE_LOOK) {
        threatened = true;
        out.right = false;
      }
      const toLeft = b.x - (z.x + z.w);
      if (toLeft >= 0 && toLeft <= ZONE_LOOK) {
        threatened = true;
        out.left = false;
      }
    }
  }
  return { threatened, escaping };
}

function mindHazards(brain, me, into) {
  const zones = currentZones();
  const b = bodyOf(me);
  // the first frame a hazard is in play, the CPU rolls once whether to walk through it; the roll holds until it is clear of the hazard
  const threatened = zoneRules(me, zones, b, {}).threatened;
  if (!threatened) {
    brain.hazardDecided = false;
    brain.braveT = 0;
  } else if (!brain.hazardDecided) {
    brain.hazardDecided = true;
    brain.braveT = Math.random() < BRAVE_CHANCE ? BRAVE_TICKS : 0;
  }
  let escaping = false;
  if (brain.braveT > 0) {
    brain.braveT--;
  } else {
    escaping = zoneRules(me, zones, b, into).escaping;
  }
  if (!me.onGround) {
    return;
  }
  // the lip of a solid platform, unless it is getting out of a hazard or crossing a gap on purpose
  const p = ledgeUnder(me);
  if (!escaping && !brain.gapThisFrame && p && !p.passThrough) {
    if (p.x + p.w < STAGE_W - 2 && p.x + p.w - (me.x + me.w) <= LIP_LOOK) {
      into.right = false;
    }
    if (p.x > 2 && me.x - p.x <= LIP_LOOK) {
      into.left = false;
    }
  }
}

export function tickAi(brain, selfTeam, enemyTeam, into) {
  brain.gapThisFrame = false;
  tickAiPlan(brain, selfTeam, enemyTeam, into);
  mindHazards(brain, activeFighter(selfTeam), into);
}

function tickAiPlan(brain, selfTeam, enemyTeam, into) {
  brain.frame++;
  if (typeof window !== "undefined") {
    (window.__aiBrains ||= {})[selfTeam.side] = brain; // test hook
  }
  const me = activeFighter(selfTeam);
  const foe = activeFighter(enemyTeam);
  clearAll(into);
  // knocked flat: the CPU presses a button to get up once it has lain there a moment (the timer waits for that press)
  if (me.onGround && !me.ko && me.floorTimer > GET_UP_FRAMES && me.floorTimer < 300 && !me.snaredBy && !me.carriedBy && !me.pose) {
    brain.downT = (brain.downT ?? 0) + 1;
    if (brain.downT === DOWN_REACTION_FRAMES) {
      into.lightPressed = true;
    }
    return;
  }
  brain.downT = 0;
  if (me.ko || me.hitstun > 0 || me.carriedBy) {
    brain.plan = [];
    return;
  }
  const diff = brain.diffOverride ?? (BOSS_IDS.includes(me.id) ? BOSS_DIFFICULTY : difficultyProfile());
  const style = STYLES[brain.styleId ?? me.id] ?? DEFAULT_STYLE;
  const chance = (p) => Math.min(0.97, p * diff.react);
  const dx = foe.x + foe.w / 2 - (me.x + me.w / 2);
  const adx = Math.abs(dx);
  const toward = dx >= 0 ? "right" : "left";
  const away = dx >= 0 ? "left" : "right";
  // the red third of its health bar. A hurt CPU guards and keeps its distance, but not forever: after HURT_STALL_FRAMES with no
  // attack of its own (two hurt CPUs facing each other, say) it picks its normal moves until it attacks again
  const hurtNow = me.hp <= me.maxHp * HURT_FRAC;
  if (!hurtNow || me.attackKind !== "none") {
    brain.hurtStall = 0;
  } else {
    brain.hurtStall = (brain.hurtStall ?? 0) + 1;
  }
  const hurt = hurtNow && brain.hurtStall <= HURT_STALL_FRAMES;
  // the satellite laser is armed (charges left): the CPU fires it rather than waiting (see the laser branch below)
  const laserArmed = (me.laser?.charges ?? 0) > 0;
  // the boss reads the fight (see the notes above habitShare)
  const smart = !!diff.smart;

  // holding someone: walk a beat, then finish with this fighter's favourite toss
  if (me.carrying) {
    brain.plan = [];
    brain.carryFor = (brain.carryFor ?? 0) + 1;
    into[toward] = true;
    if (brain.carryFor > 18 + Math.floor(Math.random() * 20)) {
      into[tossButton(style.toss)] = true;
      brain.carryFor = 0;
    }
    return;
  }
  brain.carryFor = 0;

  // reactions interrupt whatever it was doing (only if it isn't mid-attack itself)
  const meBusy = me.attackCooldown > 0;
  // across a gap from the foe: walk to the lip and jump it (in the air it just holds its way); on different levels: climb / drop /
  // wait first, attacks only once we're level. Both return before the plan runs, so a navigation that never ends (two CPUs keep
  // crossing a gap, or keep chasing each other between levels) would stop the CPU attacking for good. After NAV_RUN_MAX frames in
  // a row navigation rests for NAV_REST frames, so the plan can play out.
  let navigated = false;
  if (brain.navRest > 0) {
    brain.navRest--;
  } else if (me.blockstun === 0 && navigateGap(brain, me, foe, into, meBusy)) {
    navigated = true;
  } else if (!meBusy && me.blockstun === 0 && navigate(brain, me, foe, into, diff, style)) {
    navigated = true;
  }
  if (navigated) {
    brain.navRun = (brain.navRun ?? 0) + 1;
    if (brain.navRun > NAV_RUN_MAX) {
      brain.navRun = 0;
      brain.navRest = NAV_REST;
      brain.gapJump = null;
      brain.navTarget = null;
    }
    return;
  }
  brain.navRun = 0;
  const foeAttacking = foe.attackStartup > 0 || foe.attackActive > 0;
  const foeRecovering = foe.attackCooldown > 0 && foe.attackStartup === 0 && foe.attackActive === 0 && foe.attackKind !== "none";
  const foeDiving = !foe.onGround && foe.vy > -2 && adx < 150 && foe.y < me.y;
  // it needs a few frames to notice a new attack (more on easier settings)
  const atkKey = foe.moveTotal + ":" + foe.attackKind;
  if (foeAttacking && brain.seenKey !== atkKey) {
    brain.seenKey = atkKey;
    brain.seenAt = brain.frame;
    brain.foeKinds = [...(brain.foeKinds ?? []), foe.attackKind].slice(-READ_KEEP);
  }
  const noticed = brain.frame - (brain.seenAt ?? 0) >= diff.delay;
  if (smart) {
    // a hit lands: he follows it up at once with a jab, while the foe is still reeling
    if (foe.hitstun === 0) {
      brain.followedHit = false;
    } else if (!brain.followedHit && !meBusy && me.blockstun === 0 && adx < 90) {
      brain.followedHit = true;
      brain.plan = buildPlan("jab3", style);
    }
    // you guard: a grab goes through a guard, so he grabs you (once for each guard)
    if (!foe.blocking) {
      brain.guardSeen = false;
    } else if (!brain.guardSeen) {
      brain.guardSeen = true;
      if (!meBusy && !foeAttacking && adx < GUARD_GRAB_RANGE && Math.random() < 0.75) {
        brain.plan = buildPlan("grab", style);
      }
    }
  }
  if (!meBusy && brain.reactAt !== atkKey) {
    // a block does nothing against a grab, so when he reads one coming he techs it instead
    const foeGrab = smart && foeAttacking && foe.attackKind === "grab" && adx < 110;
    // one block roll per attack (rolling every frame made it block nearly always)
    const blockRoll = foeAttacking && noticed && adx < 110 && foe.onGround && brain.blockRolled !== atkKey && !foeGrab;
    if (blockRoll) {
      brain.blockRolled = atkKey;
    }
    // he has seen you throw this kind of attack a lot: he guards it more
    const habit = smart ? habitShare(brain, foe.attackKind) : 0;
    if (foeGrab && Math.random() < 0.9) {
      brain.plan = buildPlan("tech", style);
      brain.reactAt = atkKey;
    } else if (blockRoll && Math.random() < chance(style.block * (hurt ? HURT_BLOCK : 1) * (1 + habit))) {
      brain.plan = buildPlan("block", style);
      brain.reactAt = atkKey;
    } else if (foeDiving && Math.random() < (smart ? 0.35 : chance(style.antiAir) * 0.08)) {
      brain.plan = buildPlan("jumpIn:light", style);
    } else if (smart ? foeRecovering && adx < PUNISH_RANGE && Math.random() < 0.9 : foeRecovering && !hurt && adx < 90 && Math.random() < chance(style.punish) * 0.25) {
      brain.plan = buildPlan(adx < 60 ? "heavy" : adx < 90 ? "kick" : "walkIn", style);
      brain.reactAt = foe.moveTotal + ":" + foe.attackKind;
    }
  }

  if (brain.plan.length === 0) {
    if (brain.wait > 0 && !laserArmed) {
      brain.wait--;
      // drift toward its preferred spacing while thinking. A hurt CPU with a full groove keeps the room it backed into for the heal.
      const keepingRoom = hurt && me.meterFull;
      if (adx > style.range + 30 && !keepingRoom) {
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
    const ultRange = me.id === "JT" ? JT_ULT_RANGE : ULT_RANGE;
    const cornered = (away === "left" && me.x <= 4) || (away === "right" && me.x + me.w >= WORLD.w - 4);
    if (laserArmed) {
      // the laser is armed: make room first, then fire it (the ultimate button fires a shot while it is armed, fighter.js)
      choice = adx < LASER_ROOM && !cornered ? "backOff" : "ultimate";
    } else if (hurt && me.meterFull) {
      // hurt with a full groove: heal before anything else. It backs off until it has the room, then holds the ultimate button
      // (a hit cancels the hold, see fighter.js). Backed into a corner with the foe in range, it spends the groove instead.
      if (cornered && adx < ultRange) {
        choice = "ultimate";
      } else if (!me.onGround || foeAttacking) {
        choice = defensivePick(adx, style);
      } else if (adx < HEAL_SPACE) {
        choice = "backOff";
      } else {
        choice = "heal";
      }
    } else if (me.meterFull && adx < ultRange && Math.random() < diff.ult) {
      choice = "ultimate";
    } else if (hurt) {
      choice = defensivePick(adx, style);
    } else if (me.meterFull && adx >= ultRange && Math.random() < ULT_WALK_IN) {
      // full groove but too far for the ultimate to reach: step in
      choice = "walkIn";
    } else if (adx < 70) {
      choice = pickWeighted(style.close);
    } else if (adx < 200) {
      choice = Math.random() < Math.min(0.95, style.aggro * diff.aggro) ? pickWeighted(style.mid) : pickWeighted([["wait", 2], ...style.mid]);
    } else {
      choice = pickWeighted(style.far);
    }
    // he keeps out of your ultimate's reach while you hold a full groove: no walking in (or a move that carries him in) unless
    // he is cornered, and then he waits for you to come to him. After a while of that he goes in anyway.
    const foeUltRange = foe.id === "JT" ? JT_ULT_RANGE : FOE_ULT_RANGE;
    if (smart && adx >= foeUltRange) {
      brain.zoneWait = 0;
    }
    if (smart && foe.meterFull && !foeAttacking && adx < foeUltRange && !HOLDING.includes(choice) && (brain.zoneWait ?? 0) < ZONE_PATIENCE) {
      brain.zoneWait = (brain.zoneWait ?? 0) + 1;
      choice = cornered ? "wait" : "backOff";
    }
    // don't spam the exact same plan back to back
    if (choice === brain.lastPlan && choice !== "walkIn" && choice !== "heal" && !(hurt && choice === "backOff") && !laserArmed && Math.random() < 0.6) {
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
