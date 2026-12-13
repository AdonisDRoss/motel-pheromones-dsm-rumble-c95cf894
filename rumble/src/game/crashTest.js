import { classStats, ultimateScale } from "./classes";
import { emitHit } from "./events";
import { STAGE_H } from "./types";
import { WORLD } from "./stages/current";

// The Dummy's Crash Test (Q): the cinematic that starts when his airbag roll connects (GameCanvas runs it as `cine`).
// He rolls in on the airbag, snaps a knee into the foe, then a shockwave flings them up, spinning, until they land flat
// and the last blow lands. cine.ct.ph is the current phase:
//   roll     the airbag roll (the foe stays where they are)
//   snap     the knee drives in (blow 1); he snaps in beside them
//   launch   the shockwave flings them up, spinning (blow 2), until they land
//   land     they land flat and the last blow lands (blow 3); then the cinematic ends

// frame counts and timings here match the Dummy sheets in sheets.js (frames x dur)
export const CT = {
  ROLL_T: 20, // crashTestRoll: 4 frames x 5
  SNAP_T: 25, // slam: 5 frames x 5
  LAUNCH_V: 13, // how fast they go up
  GRAV: 0.9,
  SPIN: 24, // degrees per frame while they're flung
  LAND_HOLD: 30, // frames the landing holds before the cinematic ends
  MAX_AIR: 90, // the fling always ends by this frame
};

// three blows share 40% of max HP: the same total the old generic ultimate drained
const BLOW_SHARE = 0.4 / 3;

function blow(dummy, victim, weight) {
  const tick = victim.maxHp * BLOW_SHARE * ultimateScale(dummy.id);
  victim.hp = Math.max(0, victim.hp - tick * classStats(victim.id).dmgIn);
  victim.damage += tick * 0.5;
  victim.flashTimer = 6;
  victim.flashStage = "white";
  victim.damageOverlay = Math.min(1, victim.damageOverlay + 0.1);
  emitHit({ x: victim.x + victim.w / 2, y: victim.y + victim.h / 2, weight });
}

// the foe is held on the floor while the roll and the knee play
function pinFoe(victim, floorY) {
  victim.y = floorY;
  victim.vy = 0;
  victim.vx = 0;
  victim.onGround = true;
}

function finish(cine) {
  const { a: dummy, t: victim } = cine;
  dummy.attackKind = "none";
  dummy.moveAnim = "";
  dummy.moveTotal = 0;
  dummy.attackCooldown = 10;
  dummy.y = cine.baseY;
  victim.pose = null;
  victim.offstage = false;
  victim.vx = 0;
  victim.vy = 0;
  return true;
}

// one frame of the cinematic; returns true on the frame it ends
export function tickCrashTest(cine) {
  const { a: dummy, t: victim } = cine;
  const floorY = STAGE_H - 80 - victim.h;
  if (!cine.ct) {
    // facing the foe, on the side they're on
    const dir = victim.x + victim.w / 2 > dummy.x + dummy.w / 2 ? 1 : -1;
    cine.ct = { ph: "roll", t: 0, dir };
  }
  const ct = cine.ct;
  const t = ct.t++;
  const go = (ph) => {
    ct.ph = ph;
    ct.t = 0;
  };
  dummy.y = cine.baseY;

  if (ct.ph === "roll") {
    pinFoe(victim, floorY);
    dummy.facing = ct.dir;
    dummy.moveAnim = "crashTestRoll";
    dummy.attackKind = "heavy";
    dummy.moveTotal = 0;
    if (t >= CT.ROLL_T) {
      go("snap");
    }
    return false;
  }

  if (ct.ph === "snap") {
    pinFoe(victim, floorY);
    if (t === 0) {
      // snaps in beside the foe, knee first
      dummy.x = Math.max(WORLD.wallL, Math.min(WORLD.wallR - dummy.w, ct.dir > 0 ? victim.x - dummy.w + 8 : victim.x + victim.w - 8));
      dummy.moveAnim = "slam";
      dummy.attackKind = "heavy";
      dummy.moveTotal = 0;
      blow(dummy, victim, "heavy");
    }
    if (t >= CT.SNAP_T) {
      go("launch");
    }
    return false;
  }

  if (ct.ph === "launch") {
    if (t === 0) {
      dummy.moveAnim = "special2";
      dummy.attackKind = "heavy";
      dummy.moveTotal = 0;
      victim.vy = -CT.LAUNCH_V;
      victim.vx = 0;
      victim.onGround = false;
      blow(dummy, victim, "heavy");
    }
    victim.vy += CT.GRAV;
    victim.y += victim.vy;
    victim.onGround = false;
    // flung upright, spinning about the hips
    victim.pose = { anim: "hitHeavy", frame: 1, rot: (t * CT.SPIN) % 360 };
    if (victim.y >= floorY || t >= CT.MAX_AIR) {
      victim.y = floorY;
      victim.vy = 0;
      go("land");
    }
    return false;
  }

  if (ct.ph === "land") {
    if (t === 0) {
      // flat on the floor, the last blow
      victim.pose = null;
      victim.y = floorY;
      victim.vy = 0;
      victim.onGround = true;
      victim.floorTimer = 44;
      dummy.moveAnim = "";
      dummy.attackKind = "none";
      blow(dummy, victim, "heavy");
      if (victim.hp <= 0) {
        victim.ko = true;
      }
    }
    if (t >= CT.LAND_HOLD) {
      return finish(cine);
    }
    return false;
  }

  return finish(cine);
}
