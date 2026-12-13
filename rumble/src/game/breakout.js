// Two-part stages. Any knockback that sends a fighter toward a shut door, and lands them in its zone, breaks the door:
// it cracks, then opens, and the fight moves outside. The studio's door opens onto the church lot. Lefty's bar has a
// cage door in its left wall: it breaks with smoke and sparks, then the open frame shows, and the fight moves to the
// alley. An open door is a straight pass for any knock. At the outside's left edge a fighter who can act sees a prompt
// (a flashing arrow and PRESS TAG); the tag button there changes screens, and they come back in on the inside's far edge.
// The pawn shop and the apartment above it: a knock up into the shop's ceiling breaks the apartment floor once per match
// (floorBreak.js), with the replay. After that the hole stays open for the match: a knock up through it takes a fighter up
// into the apartment, and a knock down through it drops them back into the shop. Only fighters count: a hit or a projectile
// that runs off screen does not switch anything. Whoever goes through a break is followed: the other fighter appears beside
// them, says a line, then jumps through after them.
import { setStage, WORLD } from "./stages/current";
import { CRESTWOOD_STAGE, CRESTWOOD_DOOR_BREAK, DOOR_EDGE_X, crestwoodDoor } from "./stages/Stage_09_Crestwood";
import { CRESTWOOD_OUTSIDE_STAGE } from "./stages/Stage_10_CrestwoodOutside";
import { PAWN_SHOP_STAGE } from "./stages/Stage_12_PawnShop";
import { APARTMENT_STAGE } from "./stages/Stage_13_Apartment";
import { PAWN_ROOM, roomPt } from "./stages/roomPaint";
import { breakFloorAt, holeAt, inFloorSpan, resetHoles, tickHoles } from "./floorBreak";
import { pickIntroLine } from "./introLines";
import { floorLineY } from "./stages/floorLine";
import { INDOOR_BAR_STAGE, barDoor, BAR_DOOR_EDGE_X, BAR_DOOR_BREAK } from "./stages/Stage_11_IndoorBar";
import { LEFTYS_ALLEY_STAGE } from "./stages/Stage_14_LeftysAlley";
import { burstDoorFx, clearDoorFx, tickDoorFx } from "./doorFx";
import { breakDoorPieces, clearDoorPieces, tickDoorPieces } from "./doorPieces";

// a break flies: the door cracks at once, opens openAt frames in, and the fighter flies out through it at switchAt.
// hold: the fighter stays pinned against the door until the switch (the door shows its break first).
// fx: where the smoke and sparks start on the break. pieces: the door breaks into pieces from that box and point (doorPieces.js).
// The studio's door breaks into pieces, then the open frame shows: the same timing as the bar's door, so the pieces can be seen.
const PAIRS = [
  { inside: CRESTWOOD_STAGE, outside: CRESTWOOD_OUTSIDE_STAGE, door: crestwoodDoor, doorEdge: DOOR_EDGE_X, openAt: 24, switchAt: 30, hold: true, fx: CRESTWOOD_DOOR_BREAK.impact, pieces: CRESTWOOD_DOOR_BREAK },
  { inside: INDOOR_BAR_STAGE, outside: LEFTYS_ALLEY_STAGE, door: barDoor, doorEdge: BAR_DOOR_EDGE_X, openAt: 24, switchAt: 30, hold: true, fx: BAR_DOOR_BREAK },
];
// the launch for a fighter who breaks a door or the floor, in px per frame (up is negative)
const FLY_DOOR_VX = -14;
const FLY_DOOR_VY = -6;
const FLY_FLOOR_VY = -12;
// frames after a switch before a fighter at the outside's left edge can send them back (no bouncing)
const COOL_FRAMES = 60;
// the pawn shop's ceiling, world px: a fighter knocked up past this line reaches the apartment floor
const CEILING_Y = roomPt(0, 60, PAWN_ROOM).y;
// the follower: they stand and say their line for FOLLOW_SAY frames, then jump after the fighter who went through
const FOLLOW_SAY = 80;
const FOLLOW_JUMP_VY = -13;
const FOLLOW_JUMP_VX = 4;
const FOLLOW_MAX = 240;
// the screen change: a fighter this close to the outside's left edge (world px) is at the edge
const EDGE_REACH = 0.5;
// the gap between a fighter and the inside's right wall when they come back in through a screen change
const ENTRY_GAP = 8;

let pending = null; // { pair, fighter, t, x, y }: a fighter has broken the closed door and is going through
let floorBroke = false; // the apartment floor has broken this match (there is one hole per match)
let cool = 0;
let brokeThisRound = false;
let follow = null; // { f, hero, t, line }: the other fighter, after a break
let lastFighters = []; // the two active fighters, as of the last frame
let promptFighter = null; // the fighter at a two-part stage's outside edge who can change screens now (the prompt shows over them)
let promptT = 0; // frames that prompt has been up (it flashes)

// tickBreakout's return value on the first door break of a round (the game plays its slow-motion replay then)
export const FIRST_BREAK = "first-break";
// tickBreakout's return value on the knock into the shop's ceiling that breaks the apartment floor (the replay plays then)
export const FLOOR_BREAK = "floor-break";

// the follower's speech bubble while they say their line, or null
export function followBubble() {
  if (!follow || follow.t >= FOLLOW_SAY) {
    return null;
  }
  return { fighter: follow.f, text: follow.line, t: follow.t };
}

// a new match: the apartment floor is whole again, and the ceiling can break once more
export function resetMatchBreaks() {
  floorBroke = false;
  resetHoles();
}

// a new round starts in the studio with the door shut (the apartment's hole, if any, stays for the match)
export function resetBreakout() {
  pending = null;
  cool = 0;
  brokeThisRound = false;
  follow = null;
  promptFighter = null;
  promptT = 0;
  clearDoorFx();
  clearDoorPieces();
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
  f.x = Math.max(WORLD.wallL, Math.min(WORLD.wallR - f.w, x));
  f.y = floorLineY() - f.h;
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

// a break carries the fighter through: the half changes around them and they keep their flight (no landing spot is set)
function switchFlying(def, f) {
  setStage(def);
  cool = COOL_FRAMES;
  f.flying = true;
  f.invuln = Math.max(f.invuln, 20);
  startFollow(f);
}

// the two-part stage whose outside is the current stage (the lot or the alley), or null
function pairForOutside() {
  return PAIRS.find((p) => p.outside.id === WORLD.id) ?? null;
}

// a fighter standing at the outside's left edge who can act (not knocked, not flying, past the cool-down) can change screens
export function edgeReady(f) {
  if (!f || f.ko || f.carriedBy || f.slamBy || f.ballT > 0 || f.flying || f.hitstun > 0 || pending || cool > 0) {
    return false;
  }
  return !!pairForOutside() && f.x <= WORLD.wallL + EDGE_REACH;
}

// a tag press while standing at that edge is a screen change, not a tag (GameCanvas skips the tag then)
export function tagIsScreenChange(f, input) {
  return !!input?.tagPressed && edgeReady(f);
}

// the prompt over the fighter who can change screens (its flashing arrow and PRESS TAG), or null
export function currentScreenPrompt() {
  return promptFighter ? { fighter: promptFighter, t: promptT } : null;
}

// back through the door: the fighter appears at the inside's far (right) edge and walks on; the other fighter keeps their place
function switchBack(pair, f) {
  setStage(pair.inside);
  cool = COOL_FRAMES;
  promptFighter = null;
  promptT = 0;
  place(f, WORLD.wallR - f.w - ENTRY_GAP);
}

// a flying fighter lands on the way down: until then the hole and the edges leave them be
function tickFlights(fighters) {
  for (const f of fighters) {
    if (f && f.flying && f.onGround && f.vy >= 0) {
      f.flying = false;
    }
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
    f.y = floorLineY() - f.h;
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
// Returns FIRST_BREAK on the frame the round's first door break starts, FLOOR_BREAK on the frame the match's floor
// breaks (the replay plays then), otherwise null.
export function tickBreakout(fighters, inputs) {
  lastFighters = fighters;
  promptFighter = fighters.find((f) => edgeReady(f)) ?? null;
  promptT = promptFighter ? promptT + 1 : 0;
  tickHoles();
  tickDoorFx();
  tickDoorPieces();
  tickFollow();
  tickFlights(fighters);
  if (cool > 0) {
    cool--;
  }
  if (pending) {
    const { pair, fighter: f } = pending;
    pending.t++;
    if (pair.hold) {
      // the fighter stays against the door while it cracks and the smoke rises
      f.x = pending.x;
      f.y = pending.y;
      f.vx = 0;
      f.vy = 0;
    }
    if (pending.t === pair.openAt) {
      pair.door.frame = 2;
    }
    if (pending.t >= pair.switchAt) {
      pending = null;
      if (pair.hold) {
        f.vx = FLY_DOOR_VX;
        f.vy = FLY_DOOR_VY;
      }
      switchFlying(pair.outside, f);
    }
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
    // the pawn shop's ceiling: a knock up into it breaks the apartment floor, and the fighter flies up through the gap (the replay plays).
    // After that the hole is open: a knock up at its place flies up through it; a knock elsewhere does nothing.
    // Only a knock up over the apartment floor (between its walls) counts; the shop's ceiling past those walls is just a ceiling.
    if (WORLD.id === PAWN_SHOP_STAGE.id && f.hitstun > 0 && f.vy < 0 && f.y <= CEILING_Y && inFloorSpan(f.x + f.w / 2)) {
      if (floorBroke) {
        if (holeAt(f.x + f.w / 2)) {
          switchFlying(APARTMENT_STAGE, f);
          return null;
        }
      } else {
        floorBroke = true;
        breakFloorAt(f.x + f.w / 2);
        f.vy = Math.min(f.vy, FLY_FLOOR_VY);
        switchFlying(APARTMENT_STAGE, f);
        return FLOOR_BREAK;
      }
    }
    // the apartment: a knock while over the open hole drops the fighter back down into the shop (a flying fighter lands first)
    if (WORLD.id === APARTMENT_STAGE.id && f.hitstun > 0 && !f.flying && holeAt(f.x + f.w / 2)) {
      switchTo(PAWN_SHOP_STAGE, f, f.x);
      return null;
    }
    // the edges and the door: after a switch these wait out the cool-down, so a fighter doesn't bounce straight back
    if (cool > 0) {
      continue;
    }
    for (const pair of PAIRS) {
      const inZone = f.x <= pair.doorEdge + 12;
      if (WORLD.id === pair.inside.id && f.hitstun > 0 && f.vx < 0 && inZone) {
        if (pair.door.frame === 2) {
          // the door is already open this round: any knock goes straight through
          switchTo(pair.outside, f, 150);
          return null;
        }
        // any knockback toward the shut door breaks it: the door cracks now, and the fighter flies out through it
        pending = { pair, fighter: f, t: 0, x: f.x, y: f.y };
        pair.door.frame = 1;
        if (pair.fx) {
          burstDoorFx(pair.fx.x, pair.fx.y);
        }
        if (pair.pieces) {
          breakDoorPieces(pair.pieces.rect, pair.pieces.impact);
        }
        f.breakHit = false;
        f.vx = Math.min(f.vx, FLY_DOOR_VX);
        f.vy = Math.min(f.vy, FLY_DOOR_VY);
        f.flying = true;
        if (brokeThisRound) {
          return null;
        }
        brokeThisRound = true;
        return FIRST_BREAK;
      }
      // the outside's left edge: standing there, the tag button changes screens back through the door
      if (WORLD.id === pair.outside.id && inputs?.[i]?.tagPressed && edgeReady(f)) {
        switchBack(pair, f);
        return null;
      }
    }
  }
  return null;
}
