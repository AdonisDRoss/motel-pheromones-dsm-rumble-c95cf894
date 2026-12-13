// Two-part stages. A special, or a grab that throws or slams a fighter into the studio's door, breaks the door: it
// cracks, then opens, and the fight moves to the church lot. A plain knock into a shut door does nothing. An open door
// is a straight pass for any knock. A fighter who goes off the lot's left edge (knocked or walking) is sent back in.
// The pawn shop and the apartment above it: a knock up into the shop's ceiling breaks the apartment floor, and the fighter
// goes up through it (floorBreak.js). Only fighters count: a hit or a projectile that runs off screen does not switch anything.
// Whoever goes through a break is followed: the other fighter appears beside them, says a line, then jumps through after them.
import { setStage, WORLD } from "./stages/current";
import { CRESTWOOD_STAGE, DOOR_EDGE_X, crestwoodDoor } from "./stages/Stage_09_Crestwood";
import { CRESTWOOD_OUTSIDE_STAGE } from "./stages/Stage_10_CrestwoodOutside";
import { PAWN_SHOP_STAGE } from "./stages/Stage_12_PawnShop";
import { APARTMENT_STAGE } from "./stages/Stage_13_Apartment";
import { roomPt } from "./stages/roomPaint";
import { breakFloorAt, resetHoles, tickHoles } from "./floorBreak";
import { pickIntroLine } from "./introLines";
import { STAGE_H } from "./types";

const PAIRS = [{ inside: CRESTWOOD_STAGE, outside: CRESTWOOD_OUTSIDE_STAGE, door: crestwoodDoor, doorEdge: DOOR_EDGE_X }];
// the door cracks at DOOR_OPEN_AT frames, opens 12 frames later, and the fight switches at DOOR_SWITCH_AT
const DOOR_OPEN_AT = 12;
const DOOR_SWITCH_AT = 30;
// frames after a switch before a fighter at the outside's left edge can send them back (no bouncing)
const COOL_FRAMES = 60;
// fighters land on the floor line in either half
const FLOOR_TOP = STAGE_H - 80;
// the pawn shop's ceiling, world px: a fighter knocked up past this line goes through the apartment floor
const CEILING_Y = roomPt(0, 60).y;
// the follower: they stand and say their line for FOLLOW_SAY frames, then jump after the fighter who went through
const FOLLOW_SAY = 80;
const FOLLOW_JUMP_VY = -13;
const FOLLOW_JUMP_VX = 4;
const FOLLOW_MAX = 240;

let pending = null; // { pair, fighter, t }: a fighter has broken the closed door and is going through
let cool = 0;
let brokeThisRound = false;
let follow = null; // { f, hero, t, line }: the other fighter, after a break
let lastFighters = []; // the two active fighters, as of the last frame

// tickBreakout's return value on the first door break of a round (the game plays its slow-motion replay then)
export const FIRST_BREAK = "first-break";

// the follower's speech bubble while they say their line, or null
export function followBubble() {
  if (!follow || follow.t >= FOLLOW_SAY) {
    return null;
  }
  return { fighter: follow.f, text: follow.line, t: follow.t };
}

// the round starts in the studio with the door shut, and the apartment's floor whole
export function resetBreakout() {
  pending = null;
  cool = 0;
  brokeThisRound = false;
  follow = null;
  resetHoles();
  for (const pair of PAIRS) {
    pair.door.frame = 0;
    if (WORLD.id === pair.outside.id) {
      setStage(pair.inside);
    }
  }
  if (WORLD.id === APARTMENT_STAGE.id) {
    setStage(PAWN_SHOP_STAGE);
  }
}

function place(f, x) {
  f.x = Math.max(0, Math.min(WORLD.w - f.w, x));
  f.y = FLOOR_TOP - f.h;
  f.vx = 0;
  f.vy = 0;
  f.onGround = true;
  f.hitstun = 0;
  f.breakHit = false;
  f.invuln = Math.max(f.invuln, 20);
}

// switch halves: the fighter who went through lands at the entry point; the other active fighter keeps their place
// until they follow (a break), or stays where they are (a walk back)
function switchTo(def, fighter, x, followed = true) {
  setStage(def);
  cool = COOL_FRAMES;
  place(fighter, x);
  if (followed) {
    startFollow(fighter);
  }
}

// the other active fighter appears just behind the one who went through, and holds still while they say their line
function startFollow(hero) {
  const other = lastFighters.find((g) => g && g !== hero && !g.ko && !g.carriedBy && !g.slamBy);
  if (!other) {
    return;
  }
  follow = { f: other, hero, t: 0, line: pickIntroLine(other.id) };
  place(other, hero.x - 70);
}

// runs every frame: holds the follower on the floor while they speak, then jumps them after the fighter who went through
function tickFollow() {
  if (!follow) {
    return;
  }
  const { f, hero } = follow;
  if (f.ko) {
    follow = null;
    return;
  }
  follow.t++;
  if (follow.t < FOLLOW_SAY) {
    f.vx = 0;
    f.vy = 0;
    f.onGround = true;
    f.hitstun = 0;
    f.y = FLOOR_TOP - f.h;
    return;
  }
  if (follow.t === FOLLOW_SAY) {
    f.onGround = false;
    f.vy = FOLLOW_JUMP_VY;
    f.vx = (hero.x >= f.x ? 1 : -1) * FOLLOW_JUMP_VX;
  }
  if ((f.onGround && follow.t > FOLLOW_SAY) || follow.t > FOLLOW_MAX) {
    follow = null;
  }
}

// called once per frame of play: fighters are the two active fighters, inputs their button state this frame.
// Returns FIRST_BREAK on the frame the round's first door break starts, otherwise null.
export function tickBreakout(fighters, inputs) {
  lastFighters = fighters;
  tickHoles();
  tickFollow();
  if (cool > 0) {
    cool--;
  }
  if (pending) {
    pending.t++;
    if (pending.t === DOOR_OPEN_AT) {
      pending.pair.door.frame = 1;
    }
    if (pending.t === DOOR_OPEN_AT + 12) {
      pending.pair.door.frame = 2;
    }
    if (pending.t >= DOOR_SWITCH_AT) {
      const f = pending.fighter;
      pending = null;
      switchTo(CRESTWOOD_OUTSIDE_STAGE, f, 150);
    }
    return null;
  }
  if (cool > 0) {
    return null;
  }
  for (let i = 0; i < fighters.length; i++) {
    const f = fighters[i];
    if (!f || f.ko || f.carriedBy || f.slamBy || f.ballT > 0) {
      continue;
    }
    // breakHit: this fighter was hit by a special or thrown/slammed (set in fighter.js); it lasts while they're in hitstun
    if (f.hitstun <= 0) {
      f.breakHit = false;
    }
    const pressingLeft = !!inputs?.[i]?.left;
    // the pawn shop's ceiling: a knock up into it breaks the apartment floor, and the fighter goes up through the break
    if (WORLD.id === PAWN_SHOP_STAGE.id && f.hitstun > 0 && f.vy < 0 && f.y <= CEILING_Y) {
      breakFloorAt(f.x + f.w / 2);
      switchTo(APARTMENT_STAGE, f, f.x);
      return null;
    }
    // the apartment's left edge sends a fighter back down to the shop, as the lot's edge does for the studio
    if (WORLD.id === APARTMENT_STAGE.id && f.x <= 0 && (f.hitstun > 0 || pressingLeft)) {
      switchTo(PAWN_SHOP_STAGE, f, 100, false);
      return null;
    }
    for (const pair of PAIRS) {
      const inZone = f.x <= pair.doorEdge + 12;
      if (WORLD.id === pair.inside.id && f.hitstun > 0 && f.vx < 0 && inZone) {
        if (pair.door.frame === 2) {
          // the door is already open this round: any knock goes straight through
          switchTo(pair.outside, f, 150);
          return null;
        }
        if (f.breakHit) {
          pending = { pair, fighter: f, t: 0 };
          pair.door.frame = 0;
          f.breakHit = false;
          if (brokeThisRound) {
            return null;
          }
          brokeThisRound = true;
          return FIRST_BREAK;
        }
      }
      if (WORLD.id === pair.outside.id && f.x <= 0 && (f.hitstun > 0 || pressingLeft)) {
        switchTo(pair.inside, f, 100, false);
        return null;
      }
    }
  }
  return null;
}
