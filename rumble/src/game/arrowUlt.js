// Phil's ultimate, Arrow Retreat. Full meter + the ultimate button (Q) and he:
//   1. back dashes (the backDash sprite set), carried back a few steps,
//   2. locks in with a pink energy bow (ultLock),
//   3. aims for 2 real seconds, in slow motion (fx/slowmo.js): Up = high, neutral = mid, Down = low (ultAim frames),
//   4. fires with A (ultFire). The fire prompt lights up over his head from the start. If A is still not pressed when the
//      window runs out, the arrow fires in the direction he was aiming.
// Low slides along the floor and is jumped. Mid flies straight at chest height, above a crouch, so ducking clears it.
// High leaves at 50 degrees and arcs down: it passes over a standing or crouching foe and can catch a jump in the air.
// While this runs it owns the fighter: walking, jumping and buttons are read here, not by updateFighter's input block.
import { spawnProjectile } from "./projectiles";
import { ULT_SHARE } from "./classes";
import { slowmoLeft, slowmoStart, slowmoStop } from "./fx/slowmo";

export const ARROW_AIM_MS = 2000;
export const ARROW_PROMPT_MS = 0;
const AIM_SCALE = 0.3;                  // world speed while aiming
const DASH_TICKS = 24;                  // backDash: 6 frames x 4 ticks
const DASH_MOVE_TICKS = 14;             // the dash carries him back for this long, then he stops
const DASH_SPEED = 5.5;
const LOCK_TICKS = 20;                  // ultLock: 2 frames x 10 ticks
const FIRE_TICKS = 12;                  // ultFire: 3 frames x 4 ticks
const RELEASE_TICK = 4;                 // the arrow leaves on the release frame (ultFire frame 1)
const HIGH_ANGLE = 50 * Math.PI / 180;
const AIM_NAMES = ["LOW", "MID", "HIGH"];
// the arrow is drawn at the figures' sheet-to-world scale (0.4766, see projectiles.js ECHO_WORLD); its hitbox matches it
const ARROW_W = 54;
const ARROW_H = 10;
const ARROW_DMG_FRAC = ULT_SHARE; // of the target's max health (maxHp), like every ultimate. It can't be blocked, so jump it or duck it
const ARROW_KB = 6;

export function startArrowUlt(f) {
  // a press mid-attack is dropped: the ultimate takes the fighter from whatever he was doing
  f.arrowUlt = { phase: "dash", t: 0, aim: 1, prompt: false };
  f.attackKind = "none";
  f.attackCooldown = 1;
  f.attackActive = 0;
  f.attackStartup = 0;
  f.chain = null;
  f.juggleOn = false;
  f.juggleQueued = false;
  f.moveHit = false;
}

export function cancelArrowUlt(f) {
  slowmoStop();
  f.arrowUlt = null;
  f.attackCooldown = 0;
}

// the sheet the animator plays for each phase
export function arrowUltAnim(f) {
  switch (f.arrowUlt?.phase) {
    case "dash":
      return "backDash";
    case "lock":
      return "ultLock";
    case "aim":
      return "ultAim";
    case "fire":
      return "ultFire";
    default:
      return null;
  }
}

function release(f, aim) {
  const common = { w: ARROW_W, h: ARROW_H, dmgFrac: ARROW_DMG_FRAC, kb: ARROW_KB, anim: "arrow", unblockable: true };
  if (aim === 0) {
    spawnProjectile(f, { ...common, floor: true, speed: 14, life: 90 });
  } else if (aim === 1) {
    // 16 px: the arrow's underside sits about 46 px off the floor, just above the crouch box's top (about 43 px)
    spawnProjectile(f, { ...common, yOff: 16, speed: 16, life: 70 });
  } else {
    spawnProjectile(f, { ...common, yOff: 14, speed: 13, angle: HIGH_ANGLE, grav: 0.35, life: 140 });
  }
}

function fire(f) {
  const u = f.arrowUlt;
  u.phase = "fire";
  u.t = 0;
  slowmoStop();
  f.hitFx = "ult";
}

// called once a tick from updateFighter, before the normal input block (which is skipped while this runs)
export function tickArrowUlt(f, input) {
  const u = f.arrowUlt;
  if (!u) {
    return;
  }
  if (f.ko || f.hitstun > 0 || f.carriedBy || f.slamBy || f.pose) {
    cancelArrowUlt(f);
    return;
  }
  if (!f.onGround) {
    cancelArrowUlt(f);
    return;
  }
  // holds his facing (updateFighter turns him to the foe only while attackCooldown is 0)
  f.attackCooldown = Math.max(f.attackCooldown, 1);
  f.crouching = false;
  f.blocking = false;
  f.vx = 0;
  u.t++;
  switch (u.phase) {
    case "dash":
      f.vx = u.t <= DASH_MOVE_TICKS ? -f.facing * DASH_SPEED : 0;
      if (u.t >= DASH_TICKS) {
        u.phase = "lock";
        u.t = 0;
      }
      break;
    case "lock":
      if (u.t >= LOCK_TICKS) {
        u.phase = "aim";
        u.t = 0;
        slowmoStart(ARROW_AIM_MS, AIM_SCALE);
      }
      break;
    case "aim": {
      u.aim = input.up ? 2 : input.down ? 0 : 1;
      const left = slowmoLeft();
      if (ARROW_AIM_MS - left >= ARROW_PROMPT_MS) {
        u.prompt = true;
      }
      if (input.lightPressed || input.attackPressed || left <= 0) {
        fire(f);
      }
      break;
    }
    case "fire":
      if (u.t === RELEASE_TICK) {
        release(f, u.aim);
      }
      if (u.t >= FIRE_TICKS) {
        f.arrowUlt = null;
        f.attackCooldown = 8;
      }
      break;
    default:
      break;
  }
}

// the aim readout and the fire prompt above his head (drawn in world space, like the name tag)
export function drawArrowUltHud(ctx, f) {
  const u = f.arrowUlt;
  if (!u || u.phase !== "aim") {
    return;
  }
  const cx = f.x + f.w / 2;
  // above the name tag (fighter.js puts that about 76 px above the feet)
  const top = Math.max(18, f.y - 96);
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 13px Bangers, Impact, sans-serif";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#000";
  ctx.strokeText(AIM_NAMES[u.aim], cx, top);
  ctx.fillStyle = "#ff5fb0";
  ctx.fillText(AIM_NAMES[u.aim], cx, top);
  if (u.prompt) {
    const pulse = 0.6 + 0.4 * Math.sin(performance.now() / 90);
    ctx.globalAlpha = pulse;
    ctx.font = "bold 15px Bangers, Impact, sans-serif";
    ctx.strokeText("FIRE: A", cx, top - 16);
    ctx.fillStyle = "#ffe14d";
    ctx.fillText("FIRE: A", cx, top - 16);
  }
  ctx.restore();
}
