// Two-part stages. A fighter knocked through a studio door switches the fight to the outside half of the stage;
// a fighter who goes off the outside's left edge (knocked or walking) is sent back in. Only fighters count:
// a hit or a projectile that runs off screen does not switch anything.
import { setStage, WORLD } from "./stages/current";
import { CRESTWOOD_STAGE, DOOR_EDGE_X, crestwoodDoor } from "./stages/Stage_09_Crestwood";
import { CRESTWOOD_OUTSIDE_STAGE } from "./stages/Stage_10_CrestwoodOutside";
import { STAGE_H } from "./types";

const PAIRS = [{ inside: CRESTWOOD_STAGE, outside: CRESTWOOD_OUTSIDE_STAGE, door: crestwoodDoor, doorEdge: DOOR_EDGE_X }];
// the door cracks at DOOR_OPEN_AT frames, opens 12 frames later, and the fight switches at DOOR_SWITCH_AT
const DOOR_OPEN_AT = 12;
const DOOR_SWITCH_AT = 30;
// frames after a switch before a fighter at the outside's left edge can send them back (no bouncing)
const COOL_FRAMES = 60;
// fighters land on the floor line in either half
const FLOOR_TOP = STAGE_H - 80;

let pending = null; // { pair, fighter, t }: a fighter is going through a closed door
let cool = 0;

// the round starts in the studio with the door shut
export function resetBreakout() {
  pending = null;
  cool = 0;
  for (const pair of PAIRS) {
    pair.door.frame = 0;
    if (WORLD.id === pair.outside.id) {
      setStage(pair.inside);
    }
  }
}

function place(f, x) {
  f.x = Math.max(0, Math.min(WORLD.w - f.w, x));
  f.y = FLOOR_TOP - f.h;
  f.vx = 0;
  f.vy = 0;
  f.onGround = true;
  f.hitstun = 0;
  f.invuln = Math.max(f.invuln, 20);
}

// switch halves: the fighter who went through lands at the entry point; the other active fighter keeps their place
function switchTo(def, fighter, x) {
  setStage(def);
  cool = COOL_FRAMES;
  place(fighter, x);
}

// called once per frame of play: fighters are the two active fighters, inputs their button state this frame
export function tickBreakout(fighters, inputs) {
  if (cool > 0) {
    cool--;
  }
  for (const pair of PAIRS) {
    if (pending && pending.pair === pair) {
      pending.t++;
      if (pending.t === DOOR_OPEN_AT) {
        pair.door.frame = 1;
      }
      if (pending.t === DOOR_OPEN_AT + 12) {
        pair.door.frame = 2;
      }
      if (pending.t >= DOOR_SWITCH_AT) {
        const f = pending.fighter;
        pending = null;
        switchTo(pair.outside, f, 150);
      }
      return;
    }
  }
  if (cool > 0) {
    return;
  }
  for (let i = 0; i < fighters.length; i++) {
    const f = fighters[i];
    if (!f || f.ko || f.carriedBy || f.slamBy || f.ballT > 0) {
      continue;
    }
    const pressingLeft = !!inputs?.[i]?.left;
    for (const pair of PAIRS) {
      if (WORLD.id === pair.inside.id && f.hitstun > 0 && f.vx < 0 && f.x <= pair.doorEdge + 12) {
        if (pair.door.frame === 2) {
          // the door is already open this round: straight through
          switchTo(pair.outside, f, 150);
        } else {
          pending = { pair, fighter: f, t: 0 };
          pair.door.frame = 0;
        }
        return;
      }
      if (WORLD.id === pair.outside.id && f.x <= 0 && (f.hitstun > 0 || pressingLeft)) {
        switchTo(pair.inside, f, 100);
        return;
      }
    }
  }
}
