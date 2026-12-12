import { classStats, ultimateScale } from "./classes";
import { emitHit } from "./events";
import { WORLD } from "./stages/current";
import { STAGE_H, STAGE_W } from "./types";
import openMicCordWrapImg from "../assets/sprites/bird/openMicCordWrap.webp";

// Bird's Open Mic: the cinematic that starts when his Q ultimate connects (GameCanvas runs it as `cine`).
// Bird runs past the victim and the cord wraps their feet. He runs off the edge and they go down.
// He comes back to the edge and hauls, and the victim rises into a hang, upside down, like a heavy bag.
// He runs in for a punch, a kick, an uppercut and a knee, then jumps and cuts the cord at the top.
// The victim drops and rights itself, and Bird comes down with an elbow drop as the final blow.
//
// cine.om.ph is the current phase:
//   pass       Bird runs past the victim (the cord wraps their feet as he crosses them)
//   trip       Bird is off the edge; the victim is knocked flat
//   back       Bird waits offscreen, then runs back in to the edge
//   lift       Bird hauls and the victim is reeled up into the hang
//   approach   Bird runs in beside the hanging victim
//   combo      punch, kick, uppercut, knee
//   cut        Bird jumps, and at the top of the jump the cord is cut
//   fall       the victim drops and rights itself while Bird falls with an elbow
//   land       the elbow drop lands: the final blow

// frame counts and timings here must match the Bird sheets in sheets.js (dur x frames)
export const OM = {
  RUN: 14, // px per frame while Bird runs
  WRAP_FRAMES: 4,
  WRAP_DUR: 4,
  TRIP_PAUSE: 10, // frames the victim lies flat before Bird comes back
  WAIT: 14, // frames Bird waits offscreen
  LIFT_T: 36, // cordLift: 4 frames x 9
  COMBO_STEP: 9, // each combo hit: 3 frames x 3
  CUT_T: 10, // frames from the start of the jump to the cut at the top
  JUMP_H: 130, // how high the cut jump rises
  FALL_T: 26, // frames for the victim to drop and Bird to fall
  DROP_T: 12, // elbowDrop: 3 frames x 4
  LAND_HOLD: 24, // frames the landing holds after the elbow drop
  HANG_FEET_Y: 320, // screen height of the hanging victim's feet (their body hangs down to about waist height on Bird)
  FALL_G: 0.9,
  SWING_DECAY: 0.9,
};

// the four combo hits in order: the sprite, the impact weight (freeze), and how far the hanging victim swings
const COMBO = [
  { anim: "openMicPunch", weight: "jab", swing: 8 },
  { anim: "openMicKick", weight: "jab", swing: 10 },
  { anim: "openMicUppercut", weight: "heavy", swing: 22 },
  { anim: "openMicKnee", weight: "jab", swing: 12 },
];

const clamp01 = (k) => Math.max(0, Math.min(1, k));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => k * k * (3 - 2 * k);
const easeIn = (k) => k * k;
const easeOut = (k) => 1 - (1 - k) * (1 - k);

// top of the victim's box for their feet to hang at HANG_FEET_Y: drawFighter turns them 180 degrees
// about a point 0.6 of their height up from the feet, which lowers the feet by 1.2 heights
const hangTop = (v) => OM.HANG_FEET_Y + 0.2 * v.h - WORLD.spriteDrop;

function startOpenMic(bird, victim) {
  const dir = bird.facing >= 0 ? 1 : -1;
  const haulX = dir > 0 ? STAGE_W - bird.w - 8 : 8;
  return {
    ph: "pass",
    t: 0,
    dir,
    exitX: dir > 0 ? STAGE_W + 8 : -8 - bird.w,
    haulX,
    hangX: Math.max(0, Math.min(STAGE_W - victim.w, haulX - dir * (victim.w + 96))),
    wrapT: -1,
    swing: 0,
    x0: 0,
    fallY0: 0,
    apexY: 0,
    bx0: 0,
  };
}

// the spot in front of the victim where Bird stands for the combo, on the side he hauled from
const comboX = (bird, victim, dir) => (dir > 0 ? victim.x + victim.w - 8 : victim.x - bird.w + 8);

// Bird's hand on the cord: in front of him, at about shoulder height
const handOf = (bird) => ({ x: bird.x + bird.w / 2 + bird.facing * bird.w * 0.4, y: bird.y - 8 });

// the hanging victim sways after each hit and settles
function sway(victim, om) {
  if (victim.pose) {
    victim.pose.rot = 180 + Math.sin(om.t * 0.8) * om.swing;
  }
  om.swing *= OM.SWING_DECAY;
}

function fallTo(victim, floorY) {
  if (victim.onGround) {
    return;
  }
  victim.vy += OM.FALL_G;
  victim.y += victim.vy;
  if (victim.y >= floorY) {
    victim.y = floorY;
    victim.vy = 0;
    victim.onGround = true;
  }
}

// one hit's worth of damage, the same share the generic ULTIMATE drains per tick (40% of max HP over five hits)
function hitVictim(bird, victim) {
  const tick = victim.maxHp * 0.4 / 5 * ultimateScale(bird.id);
  victim.hp = Math.max(0, victim.hp - tick * classStats(victim.id).dmgIn);
  victim.damage += tick * 0.5;
  victim.flashTimer = 6;
  victim.flashStage = "white";
  victim.damageOverlay = Math.min(1, victim.damageOverlay + 0.1);
}

function strike(bird, victim, weight) {
  hitVictim(bird, victim);
  emitHit({ x: victim.x + victim.w / 2, y: victim.y + victim.h / 2, weight });
}

function finalBlow(bird, victim) {
  hitVictim(bird, victim);
  if (victim.hp <= 0) {
    victim.ko = true;
  }
  emitHit({ x: victim.x + victim.w / 2, y: victim.y + victim.h / 2, weight: victim.hp <= 0 ? "ko" : "heavy" });
}

function finish(cine) {
  const { a: bird, t: victim } = cine;
  bird.omOn = false;
  bird.offstage = false;
  bird.attackKind = "none";
  bird.moveAnim = "";
  bird.moveTotal = 0;
  bird.attackCooldown = 10;
  bird.y = cine.baseY;
  victim.pose = null;
  victim.omCord = null;
  victim.omWrap = null;
  victim.offstage = false;
  victim.vx = 0;
  victim.vy = 0;
  return true;
}

// one frame of the cinematic; returns true on the frame it ends
export function tickOpenMic(cine) {
  const { a: bird, t: victim } = cine;
  if (!cine.om) {
    cine.om = startOpenMic(bird, victim);
    bird.omOn = true;
  }
  const om = cine.om;
  const t = om.t++;
  const floorY = STAGE_H - 80 - victim.h;
  const baseY = cine.baseY;
  const go = (ph) => {
    om.ph = ph;
    om.t = 0;
  };

  if (om.ph === "pass") {
    bird.moveAnim = "openMicRun";
    bird.attackKind = "heavy";
    bird.moveTotal = 0;
    bird.facing = om.dir;
    bird.y = baseY;
    bird.x += om.dir * OM.RUN;
    // the cord catches their feet as Bird crosses them
    const cx = bird.x + bird.w / 2;
    const vcx = victim.x + victim.w / 2;
    if (om.wrapT < 0 && (om.dir > 0 ? cx >= vcx : cx <= vcx)) {
      om.wrapT = 0;
    }
    if (om.wrapT >= 0) {
      victim.omWrap = Math.min(OM.WRAP_FRAMES - 1, Math.floor(om.wrapT / OM.WRAP_DUR));
      om.wrapT++;
    }
    const gone = om.dir > 0 ? bird.x > STAGE_W + 8 : bird.x + bird.w < -8;
    if (gone) {
      // off the edge: the cord pulls their feet out and they go down
      bird.x = om.exitX;
      bird.offstage = true;
      bird.moveAnim = "";
      bird.attackKind = "none";
      victim.onGround = false;
      victim.vy = -5;
      victim.floorTimer = 300;
      go("trip");
    }
    return false;
  }

  if (om.ph === "trip") {
    bird.x = om.exitX;
    bird.offstage = true;
    fallTo(victim, floorY);
    victim.omWrap = OM.WRAP_FRAMES - 1;
    if (victim.onGround && t >= OM.TRIP_PAUSE) {
      go("back");
    }
    return false;
  }

  if (om.ph === "back") {
    victim.omWrap = OM.WRAP_FRAMES - 1;
    if (t < OM.WAIT) {
      bird.x = om.exitX;
      bird.offstage = true;
      return false;
    }
    // back in from the edge he went out of
    bird.offstage = false;
    bird.moveAnim = "openMicRun";
    bird.attackKind = "heavy";
    bird.moveTotal = 0;
    bird.facing = -om.dir;
    bird.y = baseY;
    const d = om.haulX - bird.x;
    if (Math.abs(d) <= OM.RUN) {
      bird.x = om.haulX;
      om.x0 = victim.x;
      go("lift");
    } else {
      bird.x += Math.sign(d) * OM.RUN;
    }
    return false;
  }

  if (om.ph === "lift") {
    bird.moveAnim = "openMicCordLift";
    bird.attackKind = "heavy";
    bird.moveTotal = 0;
    bird.facing = -om.dir;
    bird.y = baseY;
    victim.omWrap = null;
    // reeled up and turned over: feet go from the floor to the hang
    const k = smooth(clamp01(t / OM.LIFT_T));
    victim.x = lerp(om.x0, om.hangX, k);
    victim.y = lerp(floorY, hangTop(victim), k);
    victim.vy = 0;
    victim.onGround = false;
    victim.pose = { anim: "hitHeavy", frame: 1, rot: 180 * k };
    victim.omCord = handOf(bird);
    if (t >= OM.LIFT_T) {
      go("approach");
    }
    return false;
  }

  if (om.ph === "approach") {
    bird.moveAnim = "openMicRun";
    bird.attackKind = "heavy";
    bird.moveTotal = 0;
    bird.facing = -om.dir;
    bird.y = baseY;
    const target = comboX(bird, victim, om.dir);
    const d = target - bird.x;
    if (Math.abs(d) <= OM.RUN) {
      bird.x = target;
      go("combo");
    } else {
      bird.x += Math.sign(d) * OM.RUN;
    }
    sway(victim, om);
    victim.omCord = handOf(bird);
    return false;
  }

  if (om.ph === "combo") {
    bird.facing = -om.dir;
    bird.y = baseY;
    bird.x = comboX(bird, victim, om.dir);
    const i = Math.floor(t / OM.COMBO_STEP);
    if (i >= COMBO.length) {
      go("cut");
      return false;
    }
    if (t % OM.COMBO_STEP === 0) {
      bird.moveAnim = COMBO[i].anim;
      bird.attackKind = "heavy";
      bird.moveTotal = 0;
      om.swing = COMBO[i].swing;
      strike(bird, victim, COMBO[i].weight);
    }
    sway(victim, om);
    victim.omCord = handOf(bird);
    return false;
  }

  if (om.ph === "cut") {
    bird.moveAnim = "openMicCordCutJump";
    bird.attackKind = "heavy";
    bird.moveTotal = 0;
    bird.facing = -om.dir;
    bird.y = baseY - OM.JUMP_H * easeOut(clamp01(t / OM.CUT_T));
    sway(victim, om);
    victim.omCord = handOf(bird);
    if (t >= OM.CUT_T) {
      // the cord is cut at the top of the jump: the victim drops
      victim.omCord = null;
      om.apexY = bird.y;
      om.fallY0 = victim.y;
      om.bx0 = bird.x;
      bird.moveAnim = "openMicElbowDive";
      go("fall");
    }
    return false;
  }

  if (om.ph === "fall") {
    bird.moveAnim = "openMicElbowDive";
    bird.attackKind = "heavy";
    bird.moveTotal = 0;
    const k = clamp01(t / OM.FALL_T);
    const g = easeIn(k);
    victim.y = lerp(om.fallY0, floorY, g);
    victim.vy = 0;
    victim.onGround = false;
    victim.pose = { anim: "hitHeavy", frame: 1, rot: 180 * (1 - g) };
    bird.y = lerp(om.apexY, baseY, g);
    bird.x = lerp(om.bx0, victim.x + victim.w / 2 - bird.w / 2, g);
    if (k >= 1) {
      // they land flat and Bird's elbow lands on them
      victim.pose = null;
      victim.y = floorY;
      victim.onGround = true;
      victim.floorTimer = 44;
      bird.y = baseY;
      bird.x = victim.x + victim.w / 2 - bird.w / 2;
      bird.moveAnim = "openMicElbowDrop";
      finalBlow(bird, victim);
      go("land");
    }
    return false;
  }

  if (om.ph === "land") {
    bird.y = baseY;
    bird.moveAnim = "openMicElbowDrop";
    bird.attackKind = "heavy";
    bird.moveTotal = 0;
    if (t >= OM.DROP_T + OM.LAND_HOLD) {
      return finish(cine);
    }
    return false;
  }

  return finish(cine);
}

// the thin cord that wraps the victim's feet as Bird passes, drawn over the victim (fighter.js)
const wrapImg = new Image();
wrapImg.src = openMicCordWrapImg;

export function drawOpenMicWrap(ctx, f, drawX, drawW, drawH, dy) {
  if (!wrapImg.complete || !wrapImg.naturalWidth) {
    return;
  }
  const cw = wrapImg.naturalWidth / OM.WRAP_FRAMES;
  const ch = wrapImg.naturalHeight;
  const fr = Math.min(OM.WRAP_FRAMES - 1, Math.max(0, f.omWrap | 0));
  const w = cw * drawH / ch;
  const feetY = dy + drawH;
  ctx.drawImage(wrapImg, fr * cw, 0, cw, ch, drawX + drawW / 2 - w / 2, feetY - drawH, w, drawH);
}

// Bird's mic cord from his hand to the victim's feet: black with a grey highlight, like the cord on his back (fighter.js drawMicCable)
export function drawOpenMicCord(ctx, x1, y1, x2, y2) {
  ctx.save();
  ctx.lineCap = "round";
  for (const [w, col] of [[4.5, "hsl(0,0%,4%)"], [1.5, "hsla(0,0%,45%,0.7)"]]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}
