import { classDamage, classStats, ultimateScale } from "./classes";
import { carryPoseFor, slamSeqFor } from "./grabPoses";
import { spitAt } from "./fx/particles";
import { spawnBeam } from "./beams";
import { emitHit, emitJump, emitLand, emitSwing, emitUltimate } from "./events";
import { BACK_SPECIALS, BUDDY_LASER_SHOT, COMBO_TREES, FORWARD_SPECIALS, GRAB_CARRY, GRAB_THROW, JT_BEAM, JUGGLE_HIT, JUMPINS, PHIL_DASH_KICK, PHIL_DASH_SMASH, SPECIALS, ULTIMATE, ULTIMATE_BY_FIGHTER, ULTIMATE_NAMES, getMove, profileFor } from "./moves";
import { spawnSatellite } from "./satellite";
import { drawHypnoHearts, drawIceBlock, drawThread, smokePoof, spawnBike, spawnProjectile } from "./projectiles";
import { spawnSmokeCloud } from "./smokeCloud";
import { drawArrowUltHud, startArrowUlt, tickArrowUlt } from "./arrowUlt";

// Buddy's Rubik's ice: a fighter frozen by his cube can't act until a Buddy hit breaks the ice. This is the longest it
// holds without one (about 8 seconds), so a frozen fighter is never stuck for good.
export const ICE_FRAMES = 480;
import { getSpriteFrame, tickAnimator } from "./sprites/animator";
import { isDigital, paintDigital } from "./digitalEffect";
import { currentFootprints, currentZones } from "./hazardZones";
import { PLATFORMS, WORLD } from "./stages/current";
import { floorLineY } from "./stages/floorLine";
import { TRAINING } from "./training";
import { drawOpenMicCord, drawOpenMicWrap } from "./openMic";
import { tickDrumFall } from "./drumFall";
import { drawCircleOfFifths } from "./circleFifths";
import { drawLevitateFx } from "./levitateFx";
import { noteLessonHit } from "./lessons";
import { AIR_FRICTION, FRICTION, GET_UP_FRAMES, HEAL_HOLD, MAX_FALL, METER_KIND_BY_FIGHTER, STAGE_H, STAGE_W, WALK_MAX, hpLayersFor, maxHpFor } from "./types";

// Greg's juggle: how many frames before the next swing a press still counts (the last frames of each swing)
const JUGGLE_WINDOW = 10;
// ...and the highest a juggle lifts them (their top edge, px): a long juggle hangs there instead of flying off the top
const JUGGLE_CEILING = 220;
// Hew's finale (moves.js): how far a px he runs per tick off the edge, and back on
const FINALE_RUN = 13;
const FINALE_BACK_RUN = 9;
// how many frames an ultimate's name stays up (f.ultBanner, drawn by GameCanvas)
export const ULT_BANNER_FRAMES = 84;
// how many frames REVERSE! stays up (f.reverseFlash, set on the fighter who reverses; drawn by GameCanvas)
export const REVERSE_FLASH_FRAMES = 42;

// Per-fighter body scale so everyone stands the same height on screen.
// The Dummy is the reference (1.0); the others were measured head-to-toe
// in their idle pose and matched to it (Dummy ~103px tall at 1x).
export const BODY_SCALE = { Dummy: 1, Ronny: 0.585, Zach: 1, Hew: 0.595, Donny: 0.585, JT: 0.83, Jackson: 0.5, Greg: 0.5, Johnny: 0.5, Amber: 0.5, "Stan Lee": 0.5, Bird: 0.5, "Buddy Harley": 0.5, Phil: 0.5, "J.E.D.": 0.5, Trent: 0.5, Sam: 0.53, "Don Yeti": 0.5, Ninja: 0.46, "White Ninja": 0.55, Halvorsen: 1.2 }; // Sam's sheets are 232 px tall (the others' are 128), so 0.57 draws his standing figure a touch shorter than 0.6, about Zach's height on The Tavern. Jackson's art is cut at 2x for sharpness. Halvorsen (the final boss) is 20% bigger than the rest

export const FIGHTER_COLORS = { Johnny: "hsl(110, 90%, 50%)", Greg: "hsl(210, 90%, 60%)", Dummy: "hsl(48, 100%, 55%)", JT: "hsl(330, 95%, 58%)", Bird: "hsl(200, 90%, 60%)", Hew: "hsl(90, 80%, 55%)", Amber: "hsl(35, 100%, 58%)", Donny: "hsl(280, 70%, 60%)", Jackson: "hsl(4, 85%, 58%)", "Stan Lee": "hsl(0, 85%, 58%)" };

export function makeFighter(id, x, y, facing = 1) {
  return { id, color: FIGHTER_COLORS[id], x, y, vx: 0, vy: 0, w: 44, h: 72, facing, onGround: false, jumpsLeft: 1, crouching: false, downHold: 0, aimDx: 1, aimDy: 0, jumpBuf: 0, jumpAge: 99, cancelWindow: 0, lastRank: 0, carriedBy: null, carrying: null, carryTimer: 0, cineBy: null, foe: null, blockstun: 0, dirHist: [], techAge: 99, attackStartup: 0, moveAnim: "", moveTotal: 0, move: null, damage: 0, hitstun: 0, attackCooldown: 0, attackActive: 0, dropThrough: 0, hp: maxHpFor(id), maxHp: maxHpFor(id), hpLayers: hpLayersFor(id), invuln: 0, ko: false, tagRush: 0, trail: [], meterKind: METER_KIND_BY_FIGHTER[id], meter: 0, meterFull: false, idleFrames: 0, comboCount: 0, comboTimer: 0, glowPhase: 0, attackKind: "none", blocking: false, dashTimer: 0, backDashTimer: 0, tauntTimer: 0, turnTimer: 0, grooveActive: 0, damageOverlay: 0, flashTimer: 0, flashStage: "none", lightChain: 0, lightChainTimer: 0, landTimer: 0, tagOutTimer: 0 };
}

// What happens when a carried fighter is released. dmg = damage, vx/vy = launch, stun = hitstun frames.
const TOSSES = {
  shove: { anim: "throw", dmg: 8, vx: 7, vy: -5, stun: 24 },
  slam: { anim: "slam", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 30 },
  // Zach's other two slams: A = bear hug body slam, X = waist lift backdrop
  slamBearHug: { anim: "slamBearHug", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 30 },
  slamBackdrop: { anim: "slamBackdrop", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 30 },
  // Phil's two slams: B = driver slam (the guitar strike sheet), X = powerbomb (the bonfire sheet). ride: the slam frames play on any sheet
  slamPhil: { anim: "slamDriver", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 30, ride: true },
  slamPowerbomb: { anim: "bonfire", dmg: 18, vx: 3, vy: -13, stun: 44, heavy: true, cd: 34, ride: true },
  // J.E.D.'s two carry slams: B = guitar slam (the jedSlam sheet), Y = back suplex (the jedSupplex sheet), in place of the plain behind throw.
  // Both names start with "slam", so they take the slam path: the victim rides the carrier's frames, then lands from SLAM_SEQ["J.E.D.:<anim>"]
  // cd sets the carrier's pace: cd / 4 frames = 7 ticks a frame. The victim lands at impact x 5 ticks:
  // guitar tick 15 (frame 3 starts at 14), supplex tick 20 (frame 4 starts at 21).
  slamGuitar: { anim: "jedSlam", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 28, ride: true },
  slamSupplex: { anim: "jedSupplex", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 28, ride: true },
  // Sam's and Trent's carry slams: B = forward slam (their slamForward sheet), Y = slam behind them (slamBack sheet)
  slamForward: { anim: "slamForward", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 24, ride: true },
  slamBack: { anim: "slamBack", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 28, ride: true },
  // Don Yeti: B = hurricanrana (5 frames, 7 ticks each), Y = slam behind him (slamBack, like Sam and Trent)
  slamHurricanrana: { anim: "slamHurricanrana", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 35, ride: true },
  // Ronny's belly body slam (B while carrying): he jumps with the foe, lets go after frame 1, then falls belly-first on them.
  // cd 32 = 8 ticks a frame; the victim drops at impact 2 (tick 10), see SLAM_SEQ["Ronny:slamBelly"] in grabPoses.js
  slamBelly: { anim: "slamBelly", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 32, ride: true },
  // Ronny's back suplex (Y while carrying): 3 frames, 10 ticks each; the foe drops behind him at impact 4 (tick 20, the arch), see SLAM_SEQ["Ronny:slamSuplex"]
  slamSuplex: { anim: "slamSuplex", dmg: 16, vx: 3, vy: -13, stun: 40, heavy: true, cd: 30, ride: true },
  punt: { anim: "kick", dmg: 12, vx: 12.5, vy: -7, stun: 34, heavy: true },
  behind: { anim: "throw", dmg: 12, vx: 8.5, vy: -9, stun: 32, behind: true, heavy: true },
  auto: { anim: "throw", dmg: 10, vx: 8.5, vy: -9, stun: 32 },
};

// put a held fighter where the carrier's pose table says, in the carrier's facing
function placeHeld(f, carrier, pose) {
  const dir = carrier.facing;
  const cx = carrier.x + carrier.w / 2 + dir * pose.x;
  const cy = carrier.y + carrier.h + pose.y;
  f.x = cx - f.w / 2;
  f.y = cy - f.h / 2;
  f.facing = pose.flip ? dir : -dir;
  f.pose = { anim: pose.anim ?? "hitHeavy", frame: pose.frame ?? 1, rot: pose.rot * dir };
  f.vx = 0;
  f.vy = 0;
  f.onGround = false;
  f.hitstun = Math.max(f.hitstun, 3);
}

// Breaking out of a carry. While carried, the victim's own buttons matter:
//   - a press of the grab button (the one the carrier grabbed with) cancels the grab;
//   - the same button as the carrier's armed toss blocks the toss, and the victim jumps out of the arms (a counter);
//   - enough quick presses of the attack buttons (MASH_PRESSES within MASH_WINDOW frames) break the hold.
// The carrier's toss is armed for COUNTER_WINDOW frames after the toss button, so the counter has time to land.
export const COUNTER_WINDOW = 12;
const MASH_PRESSES = 4;
const MASH_WINDOW = 30;
const GRAB_EDGES = ["grabPressed", "grabCarryPressed", "grabThrowPressed"];
const BUTTON_EDGES = { light: ["lightPressed"], heavy: ["heavyPressed"], kick: ["kickPressed"], grab: GRAB_EDGES };

// Reversals: the opponent can reverse any melee move, ultimates included, by pressing grab at the same time the attacker presses
// (or starts) the move. Projectiles can't be reversed. Each fighter counts its own frames (rvClock). A move's start and a grab press
// within REVERSAL_WINDOW frames of each other reverse the move: the attacker is thrown off and the defender is freed (reverseMove).
// A juggler's attack press during a juggle counts as a move start too.
export const REVERSAL_WINDOW = 6;
const ATTACK_EDGES = ["lightPressed", "heavyPressed", "kickPressed", "superPressed"];
const closeIn = (a, b) => Math.abs((a ?? -99) - (b ?? -99)) <= REVERSAL_WINDOW;
// a move that can be reversed: no grabs, no projectiles (an ultimate can be reversed even if it fires one), and it has a hitbox
// a reversal needs the opponent in grab range: the grab move's reach (moves.js GRAB), level with the body
const GRAB_RANGE = 32;
function inGrabRange(a, d) {
  const gap = Math.max(a.x - (d.x + d.w), d.x - (a.x + a.w), 0);
  return gap <= GRAB_RANGE && a.y < d.y + d.h && d.y < a.y + a.h;
}
// a move that can be reversed: not a grab, and not a projectile. Anything started by the ultimate button (ult) can be reversed, whatever it is
function reversible(m, ult) {
  if (!m || m.grab || m.anim === "grab") {
    return false;
  }
  return !!ult || (m.reach > 0 && !m.proj);
}
// the attacker loses the move and is thrown off; the defender is freed, and pops up if they were in the air
function reverseMove(a, d) {
  const dir = d.x + d.w / 2 >= a.x + a.w / 2 ? 1 : -1;
  // the reverser's REVERSE! pops up on screen (GameCanvas)
  d.reverseFlash = { t: 0 };
  a.move = null;
  a.moveAnim = null;
  a.attackKind = "none";
  a.attackStartup = 0;
  a.attackActive = 0;
  a.attackCooldown = Math.max(a.attackCooldown, 24);
  a.chain = null;
  a.juggleOn = false;
  a.juggleQueued = false;
  a.juggleAuto = 0;
  a.moveHit = false;
  a.hitstun = Math.max(a.hitstun, 14);
  a.vx = -dir * 4.5;
  a.vy = -6;
  a.onGround = false;
  d.hitstun = 0;
  d.blockstun = 0;
  d.invuln = Math.max(d.invuln, 14);
  if (!d.onGround) {
    d.vx = dir * 3;
    d.vy = -7;
  }
}
// called where a move starts (the dispatch, and each chain step): it is reversed at once if the opponent pressed grab in time
function moveStarted(f, ult) {
  f.moveStartAt = f.rvClock ?? 0;
  f.moveUlt = !!ult;
  const foe = f.foe;
  if (foe && reversible(f.move, ult) && closeIn(f.moveStartAt, foe.grabAt) && inGrabRange(f, foe)) {
    reverseMove(f, foe);
  }
}
// run every frame for each fighter, with that fighter's own input
function reversalCheck(f, input) {
  const foe = f.foe;
  if (!input || !foe) {
    return;
  }
  if (GRAB_EDGES.some((k) => input[k])) {
    f.grabAt = f.rvClock ?? 0;
    // the opponent's move is running and started in time with this grab
    if (foe.attackCooldown > 0 && reversible(foe.move, foe.moveUlt) && closeIn(foe.moveStartAt, f.grabAt) && inGrabRange(f, foe)) {
      reverseMove(foe, f);
      return;
    }
  }
  if (f.juggleOn && ATTACK_EDGES.some((k) => input[k])) {
    f.moveStartAt = f.rvClock ?? 0;
    if (closeIn(f.moveStartAt, foe.grabAt) && inGrabRange(f, foe)) {
      reverseMove(f, foe);
    }
  }
}

// this frame's escape from a carry: "cancel", "counter", "mash", or null
function carriedEscape(f, input) {
  if (!input) {
    return null;
  }
  if (GRAB_EDGES.some((k) => input[k])) {
    return "cancel";
  }
  if (f.tossBtn && BUTTON_EDGES[f.tossBtn].some((k) => input[k])) {
    return "counter";
  }
  // mash: MASH_PRESSES presses of the SAME attack button within MASH_WINDOW frames break the hold.
  // Switching buttons starts the count over, so mashing across several buttons never breaks it
  f.carryFrame = (f.carryFrame ?? 0) + 1;
  const fresh = ["light", "heavy", "kick"].find((b) => BUTTON_EDGES[b].some((k) => input[k]));
  if (fresh) {
    if (fresh === f.mashBtn && f.carryFrame - f.mashStart < MASH_WINDOW) {
      f.mashN = (f.mashN ?? 0) + 1;
    } else {
      f.mashBtn = fresh;
      f.mashStart = f.carryFrame;
      f.mashN = 1;
    }
  }
  return (f.mashN ?? 0) >= MASH_PRESSES ? "mash" : null;
}

// the victim gets loose: they jump out of the carrier's arms, and the carrier is left a beat to recover
function breakFree(f, carrier, how) {
  const away = f.x + f.w / 2 < carrier.x + carrier.w / 2 ? -1 : 1;
  const counter = how === "counter";
  carrier.carrying = null;
  carrier.attackCooldown = Math.max(carrier.attackCooldown, counter ? 22 : 12);
  f.carriedBy = null;
  f.carryTimer = 0;
  f.tossKind = null;
  f.tossBtn = null;
  f.mashN = 0;
  f.mashBtn = null;
  f.carryFrame = 0;
  f.pose = null;
  f.onGround = false;
  f.vx = away * (counter ? 4.5 : 3.5);
  f.vy = counter ? -9.5 : -7;
  f.invuln = Math.max(f.invuln, 14);
}

function landToss(f, carrier, toss, behind) {
  f.hp = Math.max(0, f.hp - toss.dmg);
  f.damage += toss.dmg;
  if (f.hp <= 0) {
    f.ko = true;
  }
  f.vx = carrier.facing * toss.vx * (behind ? -1 : 1);
  f.vy = toss.vy;
  f.hitstun = toss.stun;
  // a throw or a slam sends them into the studio door (breakout.js)
  f.breakHit = true;
  f.invuln = 10;
  f.flashTimer = 6;
  f.flashStage = "white";
  // heavy tosses leave them on the floor for a moment before they get up
  if (toss.heavy) {
    f.floorTimer = 34;
  }
  emitHit({ x: f.x + f.w / 2, y: f.y + f.h / 2, weight: f.ko ? "ko" : toss.heavy ? "heavy" : "jab", victim: f.id, kind: "throw" });
}

// Stan's Rolling Ruin: while he's the ball he's frozen, untouchable and not drawn (the bouncing sprite is him);
// when the roll ends he stands up where the ball stopped.
function standUpFromBall(f) {
  f.x = Math.max(WORLD.wallL, Math.min(WORLD.wallR - f.w, (f.ballX ?? f.x + f.w / 2) - f.w / 2));
  f.y = (f.ballGround ?? f.y + f.h) - f.h;
  f.vx = 0;
  f.vy = 0;
  f.onGround = true;
  f.invuln = 12;
  const up = f.ballStand;
  if (up) {
    f.move = up;
    f.moveAnim = up.anim;
    f.attackKind = "special";
    f.attackStartup = 0;
    f.attackActive = 0;
    f.attackCooldown = up.startup;
    f.moveTotal = up.startup;
  }
  f.ballStand = null;
  f.ballIn = null;
}

// a knockdown waits on the floor for the player's press. Holds that are not knockdowns keep their own timers:
// the snare, the carry, the pose, the ball and the long timers (open mic 300, bike and finale 400).
export function waitingToGetUp(f) {
  return f.floorTimer > GET_UP_FRAMES && f.floorTimer < 300 && !f.ko && !f.pose && !f.carriedBy && !f.slamBy && !f.snaredBy && !f.ballT;
}

// Up on the floor: the fighter jumps straight up out of the knockdown
function jumpUpFromFloor(f) {
  f.floorTimer = 0;
  f.hitstun = 0;
  f.jumpAge = 0;
  f.vy = profileFor(f.id).jumpVy;
  f.jumpsLeft = Math.max(0, f.jumpsLeft - 1);
  f.onGround = false;
  f.crouching = false;
  emitJump();
}

// a turn (a grounded facing flip) plays the fighter's turn sheet for this many ticks: the turn sheets are 4 frames at 6 ticks
const TURN_TICKS = 24;

export function updateFighter(f, input) {
  // Sam's Drum Solo fall (drumFall.js): he is moved by the fall, not by his own physics, until he finishes
  if (f.drumFall) {
    tickDrumFall(f);
    return;
  }
  f.rvClock = (f.rvClock ?? 0) + 1;
  if ((f.slowCool ?? 0) > 0) {
    f.slowCool--;
  }
  // Binary Time's slow (moves.js): a slowed fighter acts on SLOW_RATE of the frames, spread evenly by an accumulator.
  // The five seconds count every frame, so the slow lasts the same real time. The animator skips the same frames (drawFighter).
  if (f.slowT > 0) {
    f.slowT--;
    f.slowAcc = (f.slowAcc ?? 0) + SLOW_RATE;
    f.slowSkip = f.slowAcc < 1;
    if (!f.slowSkip) {
      f.slowAcc -= 1;
    }
    if (f.slowSkip) {
      return;
    }
  } else {
    f.slowSkip = false;
    f.slowAcc = 0;
  }
  if (f.ultBanner && ++f.ultBanner.t > ULT_BANNER_FRAMES) {
    f.ultBanner = null;
  }
  if (f.reverseFlash && ++f.reverseFlash.t > REVERSE_FLASH_FRAMES) {
    f.reverseFlash = null;
  }
  if (f.ballT > 0) {
    f.ballT--;
    // the ball is steered with the same input as a fighter (left stick / arrows / WASD)
    f.ballIn = input ? { left: !!input.left, right: !!input.right, up: !!input.up, down: !!input.down } : null;
    if (f.ballT === 0) {
      standUpFromBall(f);
    }
    return;
  }
  if (f.slamBy) {
    // mid-slam: ride the carrier's slam frames, then hit the floor on the impact frame
    const carrier = f.slamBy;
    const seq = slamSeqFor(carrier.id, carrier.moveAnim);
    const k = Math.floor((f.slamT ?? 0) / 5);
    f.slamT = (f.slamT ?? 0) + 1;
    if (k < seq.impact && !carrier.ko && (String(carrier.moveAnim).startsWith("slam") || carrier.slamRide)) {
      placeHeld(f, carrier, seq.keys[Math.min(k, seq.keys.length - 1)]);
      return;
    }
    f.slamBy = null;
    f.pose = null;
    if (!carrier.ko) {
      const dir = carrier.facing;
      f.x = carrier.x + carrier.w / 2 + dir * seq.land - f.w / 2;
      f.y = carrier.y + carrier.h - f.h;
      f.facing = seq.land < 0 ? dir : -dir;
      landToss(f, carrier, { ...TOSSES.slam, vx: 1.2, vy: -3, stun: 44 }, seq.land < 0);
      f.floorTimer = 44;
      f.invuln = 44;
    }
    return;
  }
  if (f.carriedBy) {
    const carrier = f.carriedBy;
    const how = carriedEscape(f, input);
    if (how) {
      breakFree(f, carrier, how);
      return;
    }
    f.carryTimer--;
    placeHeld(f, carrier, carryPoseFor(carrier.id));
    if (f.carryTimer <= 0 || carrier.ko) {
      // the carrier picked a toss with A / B / X / Y (or held too long and it defaults)
      const kind = f.tossKind;
      const toss = TOSSES[kind] ?? TOSSES.auto;
      f.tossKind = null;
      f.tossBtn = null;
      f.carriedBy = null;
      carrier.carrying = null;
      if (!carrier.ko) {
        carrier.attackKind = "grab";
        carrier.move = GRAB_THROW;
        carrier.moveAnim = toss.anim;
        carrier.slamRide = !!toss.ride;
        carrier.attackStartup = 0;
        carrier.attackActive = 0;
        // each fighter's own slam sheet runs longer than a quick toss
        carrier.attackCooldown = toss.cd ?? 18;
        carrier.moveTotal = toss.cd ?? 18;
      }
      if (String(kind).startsWith("slam") && !carrier.ko) {
        // the slam carries them through the animation; damage lands on the impact frame
        f.slamBy = carrier;
        f.slamT = 0;
        return;
      }
      f.pose = null;
      f.y = carrier.y;
      if (toss.behind) {
        f.x = carrier.x - carrier.facing * 40;
      } else {
        f.x = carrier.x + carrier.facing * 46;
      }
      landToss(f, carrier, toss, toss.behind);
    }
    return;
  }
  if (f.gregInk > 0) {
    f.gregInk--;
  }
  if (f.beerSlowT > 0) {
    f.beerSlowT--;
  }
  if (f.stitched > 0) {
    f.stitched--;
  }
  if (f.iceT > 0) {
    // frozen in ice: can't act and holds still. Only a Buddy hit breaks the ice (applyHit), or it runs out
    f.iceT--;
    f.vx = 0;
    f.hitstun = Math.max(f.hitstun, 2);
    if (f.iceT === 0 || f.ko) {
      f.iceT = 0;
      f.iceBy = null;
    }
  }
  if (f.volleyT > 0) {
    // Don's note volley is still playing (projectiles.js spawnNotes): he can walk and jump, but starts no attack, grab or special
    f.volleyT--;
  }
  if (f.hypnoT > 0) {
    // Don's hypnosis: can't act and holds still for the whole volley (set when his notes launch, see spawnNotes)
    f.hypnoT--;
    f.vx = 0;
    f.hitstun = Math.max(f.hitstun, 2);
    if (f.ko) {
      f.hypnoT = 0;
    }
  }
  if (f.snareT > 0) {
    // being reeled in by Amber's thread: slide along the floor on your back toward her
    const o = f.snaredBy;
    f.snareT--;
    const dest = o.x + o.w / 2 + o.facing * (o.w + 26) - f.w / 2;
    const d = dest - f.x;
    f.x += Math.sign(d) * Math.min(Math.abs(d), Math.max(5, Math.abs(d) * 0.22));
    f.vx = 0;
    f.floorTimer = Math.max(f.floorTimer || 0, 30);
    if (f.snareT === 0 || Math.abs(d) < 3 || o.ko || o.hitstun > 0) {
      f.snareT = 0;
      f.snaredBy = null;
      f.floorTimer = Math.min(f.floorTimer || 0, 26);
    }
  }
  if (f.floorTimer > 0) {
    // knocked flat: can't act. Once they've hit the floor they stay down until a press: A, B or X gets them up,
    // Up jumps them up (see waitingToGetUp)
    f.hitstun = Math.max(f.hitstun, 2);
    if (f.onGround && waitingToGetUp(f)) {
      if (input?.upPressed) {
        jumpUpFromFloor(f);
      } else if (input && (input.lightPressed || input.heavyPressed || input.kickPressed)) {
        f.floorTimer = Math.min(f.floorTimer, GET_UP_FRAMES);
      }
    } else if (f.onGround) {
      f.floorTimer--;
      // the floor holds hitstun only while they are down: when they stand up, the hit pose ends with it
      if (f.floorTimer === 0) {
        f.hitstun = 0;
      }
    }
  }
  if (f.hitstun > 0) {
    f.hitstun--;
  }
  if (f.stuckT > 0) {
    f.stuckT--;
  }
  if (f.attackCooldown > 0) {
    f.attackCooldown--;
  }
  // a rampage plays its steps in order: the next one starts when the last one's recovery runs out
  // a follow-up only plays if the move's hit landed (Amber's needles need Best in Show to connect)
  if (f.attackCooldown === 0 && f.move?.followUp && !f.moveHit) {
    f.chain = null;
  }
  // Greg's juggle (moves.js): the strike launches them, then two swings come on their own; after that a swing comes only if
  // the player pressed on time (juggleQueued). Buddy's high kick uses the same loop: juggleAuto swings on their own (3),
  // juggleStep is the swing it plays, and juggleFixed means presses add no more. The juggle ends when a swing misses or the opponent is back on the floor.
  if (f.attackCooldown === 0 && f.juggleOn) {
    const foeUp = f.foe && !f.foe.onGround && !f.foe.ko;
    if (f.moveHit && foeUp && (f.juggleAuto > 0 || (f.juggleQueued && !f.juggleFixed))) {
      if (f.juggleAuto > 0) {
        f.juggleAuto--;
      }
      f.chain = [f.juggleStep ?? JUGGLE_HIT];
      f.moveHit = false;
    } else {
      f.juggleOn = false;
      f.chain = null;
    }
    f.juggleQueued = false;
  }
  if (f.attackCooldown === 0 && f.chain?.length) {
    const step = f.chain.shift();
    // a tree step's automatic follow-up (Phil's uppercut after a landed jab) joins the press string, so a heavy after it is PPH
    if (step.treeLetter && COMBO_TREES[f.id] && f.pressLanded) f.pressSeq = (f.pressSeq ?? "") + step.treeLetter;
    f.move = step;
    f.moveAnim = step.anim;
    f.attackKind = "heavy";
    f.attackStartup = step.startup;
    f.attackActive = step.active;
    f.attackCooldown = step.startup + step.active + step.recovery;
    f.moveTotal = f.attackCooldown;
    placeRampage(f, step);
    placeFinale(f, step);
    placeHack(f, step);
    moveStarted(f, f.moveUlt);
  }
  if (f.move?.finale && f.attackCooldown > 0) {
    tickFinale(f);
  }
  // Amber's leap rises off the floor and drifts over the opponent; her needle drop hovers there
  if ((f.move?.rise || f.move?.hover) && f.attackCooldown > 0 && f.foe) {
    const foe = f.foe;
    const tx = foe.x + foe.w / 2 - f.w / 2;
    const ty = foe.y - 70;
    const k = f.move.rise ? 0.2 : 1;
    f.x = Math.max(WORLD.wallL, Math.min(WORLD.wallR - f.w, f.x + (tx - f.x) * k));
    f.y += (ty - f.y) * (f.move.rise ? 0.25 : 1);
    f.vx = 0;
    f.vy = 0;
  }
  // Greg's rush closes in on the opponent from the center side (the wall pins them); the strike stays on them
  if ((f.move?.rush || f.move?.snap) && f.attackStartup > 0 && f.foe) {
    const foe = f.foe;
    const side = foe.x + foe.w / 2 > WORLD.w / 2 ? -1 : 1;
    const tx = side < 0 ? foe.x - f.w - 4 : foe.x + foe.w + 4;
    f.x = Math.max(WORLD.wallL, Math.min(WORLD.wallR - f.w, f.x + (tx - f.x) * (f.move.snap ? 1 : 0.3)));
    f.facing = -side;
    f.y = foe.y + foe.h - f.h;
    f.vx = 0;
    f.vy = 0;
  }
  // Greg's juggle: he rises level with the opponent, beside them, and swings into them in the air
  if (f.juggleOn && f.attackCooldown > 0 && f.foe) {
    const foe = f.foe;
    const side = foe.x + foe.w / 2 > WORLD.w / 2 ? -1 : 1;
    const tx = side < 0 ? foe.x - f.w - 4 : foe.x + foe.w + 4;
    f.x = Math.max(WORLD.wallL, Math.min(WORLD.wallR - f.w, f.x + (tx - f.x) * 0.3));
    f.facing = -side;
    f.y = foe.y + foe.h / 2 - f.h / 2;
    f.vx = 0;
    f.vy = 0;
    f.onGround = false;
  }
  // while dropping from above he hangs over the opponent's head
  if (f.move?.at === "above" && f.attackCooldown > 0 && f.foe) {
    f.x = f.foe.x + f.foe.w / 2 - f.w / 2;
    f.y = f.foe.y - 60;
    f.vy = 0;
  }
  if (f.cancelWindow > 0) {
    f.cancelWindow--;
  }
  if (f.move && f.move.vx !== undefined && f.move.vy === undefined && f.onGround && f.attackStartup === 0 && f.attackActive > 0) {
    f.vx = f.facing * f.move.vx;
  }
  f.techAge = input && (input.grabCarryPressed || input.grabThrowPressed || input.grabPressed) ? 0 : Math.min(99, f.techAge + 1);
  if (f.attackStartup > 0) {
    f.attackStartup--;
    if (f.attackStartup === 0 && f.move?.proj) {
      spawnProjectile(f, f.move.proj);
    }
    // Round 11: a side projectile spawns beside the melee box (Phil's air light music note, moves.js PHIL_NOTE)
    if (f.attackStartup === 0 && f.move?.sideProj) {
      spawnProjectile(f, f.move.sideProj);
    }
    // Donny's spit: droplets out of his mouth in the ticks just before the flame (the move's spit window, moves.js)
    if (f.move?.spit && f.attackStartup <= f.move.spit.from && f.attackStartup >= f.move.spit.to) {
      spitAt(f.facing === 1 ? f.x + f.w : f.x, f.y - 5, f.facing);
    }
    if (f.attackStartup === 0 && f.move?.beam) {
      spawnBeam(f, f.aimDx, f.aimDy);
    }
  } else if (f.attackActive > 0) {
    f.attackActive--;
  }
  if (f.attackActive === 0 && f.attackKind !== "none" && f.attackCooldown <= 4) {
    f.attackKind = "none";
  }
  if (f.dashTimer > 0) {
    f.dashTimer--;
  }
  if (f.backDashTimer > 0) {
    f.backDashTimer--;
  }
  f.jumpAge = f.onGround ? 99 : Math.min(99, f.jumpAge + 1);
  if (f.tauntTimer > 0) {
    f.tauntTimer--;
  }
  // a grounded fighter who turns to face the other way plays his turn sheet, if he has one (animator.js pickAnim).
  // A hit, an attack, a jump or a block ends it
  if (f.seenFacing !== undefined && f.seenFacing !== f.facing && f.onGround && !f.floorTimer && !f.ko && !f.pose && !f.blocking && !f.carriedBy && !f.carrying && !f.arrowUlt && f.attackKind === "none" && f.hitstun === 0) {
    f.turnTimer = TURN_TICKS;
  }
  f.seenFacing = f.facing;
  if (f.hitstun > 0 || f.attackKind !== "none" || !f.onGround || f.blocking) {
    f.turnTimer = 0;
  }
  if (f.turnTimer > 0) {
    f.turnTimer--;
  }
  if (f.grooveActive > 0) {
    f.grooveActive--;
  }
  if (f.dropThrough > 0) {
    f.dropThrough--;
  }
  if (f.invuln > 0) {
    f.invuln--;
  }
  // Format C: the digital special's five seconds (digitalEffect.js); then a cooldown before it can be used again
  if (isDigital(f)) {
    f.digitalT--;
    if (f.digitalT === 0) {
      f.digitalCool = DIGITAL_COOLDOWN;
    }
  }
  if ((f.digitalCool ?? 0) > 0) {
    f.digitalCool--;
  }
  // each projectile special's own cooldown (PROJ_COOLDOWN): one timer per projectile, counted down every frame
  if (f.projCool) {
    for (const k of Object.keys(f.projCool)) {
      if (f.projCool[k] > 0) {
        f.projCool[k]--;
      }
    }
  }
  if (f.tagRush > 0) {
    f.tagRush--;
  }
  if (f.landTimer > 0) {
    f.landTimer--;
  }
  if (f.tagOutTimer > 0) {
    f.tagOutTimer--;
  }
  if (f.lightChainTimer > 0) {
    f.lightChainTimer--;
    if (f.lightChainTimer === 0) {
      f.lightChain = 0;
    }
  }
  // a landed press step keeps its press open for 36 ticks; a press after that starts the chain over
  if (f.pressT > 0) {
    f.pressT--;
    if (f.pressT === 0) {
      f.pressLanded = false;
      f.pressIdx = 0;
      f.pressSeq = "";
    }
  }
  if (f.tagRush > 0) {
    f.trail.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, life: 12 });
    if (f.trail.length > 14) {
      f.trail.shift();
    }
  }
  for (const seg of f.trail) {
    seg.life--;
  }
  f.trail = f.trail.filter((seg) => seg.life > 0);
  const inBlockstun = f.blockstun > 0;
  if (inBlockstun) {
    f.blockstun--;
  }
  // stuck in sludge (the pawn shop's puddles): no walking, jumping or attacks until it wears off
  // the training dummy only moves when its CPU brain is driving it (TEACH fighting back, or FIGHT mode)
  const canAct = f.hitstun === 0 && !inBlockstun && (!f.isDummy || f.aiDriven) && input !== null && !(f.stuckT > 0);
  // Groove heal: hold the ultimate button (Q / L) for 1.5 seconds (HEAL_HOLD) with a full groove meter
  // to win back half the health you've lost. A quick tap still fires the ultimate (on release).
  let ultTap = input?.specialPressed ?? false;
  if (f.healFlash > 0) {
    f.healFlash--;
  }
  if (input && input.specialHeld !== undefined) {
    ultTap = false;
    if (input.specialHeld) {
      if (f.hitstun > 0 || !f.onGround || f.attackKind !== "none" && (f.qHold ?? 0) > 15) {
        f.qHold = -1; // knocked out of it: let go and press again
        f.healCharge = 0;
      } else if ((f.qHold ?? 0) >= 0) {
        f.qHold = (f.qHold ?? 0) + 1;
        f.healCharge = f.qHold > 15 && f.meterFull ? (f.qHold - 15) / (HEAL_HOLD - 15) : 0;
        if (f.qHold >= HEAL_HOLD && f.meterFull) {
          f.hp = Math.min(f.maxHp, f.hp + (f.maxHp - f.hp) * 0.5);
          f.damage = (f.damage ?? 0) * 0.5;
          f.meter = 0;
          f.meterFull = false;
          f.qHold = -1;
          f.healCharge = 0;
          f.healFlash = 30;
        }
      }
    } else {
      if ((f.qHold ?? 0) > 0 && f.qHold <= 15 || input.specialTap) {
        ultTap = true;
      }
      f.qHold = 0;
      f.healCharge = 0;
    }
  }
  // (a carrier keeps the way he's facing: the held fighter can sit right on top of him)
  // reversals are checked every frame, not only when the fighter can act: a juggled opponent is in hitstun
  reversalCheck(f, input);
  if (f.foe && f.onGround && f.attackCooldown === 0 && f.hitstun === 0 && !inBlockstun && !f.carrying) {
    f.facing = f.foe.x + f.foe.w / 2 >= f.x + f.w / 2 ? 1 : -1;
  }
  if (!f.onGround || f.hitstun > 0) {
    f.crouching = false;
  }
  f.blocking = inBlockstun;
  // back + X blocks, except Buddy's Rubik's Throw (↓← + X): on the press frame the back-X special wins over the block
  const backKickSpecial = input && input.kickPressed && BACK_SPECIALS[f.id]?.kick && hasQcf(f, 4);
  // Trent's back dash (back + X on the press) wins over the block, and doesn't start his kick: the dash block below runs it
  const trentBackDash = f.id === "Trent" && input && input.kickPressed && f.onGround && f.dashTimer === 0 && f.backDashTimer === 0 && (f.facing === 1 && input.left || f.facing === -1 && input.right);
  if (canAct && input && f.onGround && f.attackCooldown === 0 && (f.facing === 1 && input.left || f.facing === -1 && input.right) && input.kickHeld && !input.up && !backKickSpecial && !trentBackDash && f.backDashTimer === 0) {
    f.blocking = true;
  }
  // Phil's Arrow Retreat (arrowUlt.js): a full-meter Q tap starts it. While it runs it owns movement and buttons, so the input block below is skipped.
  if (f.id === "Phil" && input && ultTap && f.meterFull && canAct && f.onGround && !f.arrowUlt && !f.carrying && !f.carriedBy && !f.slamBy && !f.pose) {
    f.meterFull = false;
    f.meter = 0;
    f.ultBanner = { name: ULTIMATE_NAMES[f.id] ?? "ULTIMATE", t: 0 };
    emitUltimate(f.id);
    startArrowUlt(f);
  }
  if (f.arrowUlt && input) {
    tickArrowUlt(f, input);
  }
  if (canAct && input && f.tauntTimer === 0 && !f.blocking && !f.arrowUlt) {
    const prof = profileFor(f.id);
    const locked = f.onGround && f.attackCooldown > 0;
    f.crouching = f.onGround && input.down && !locked ? true : f.onGround && input.down && f.crouching;
    f.downHold = input.down ? f.downHold + 1 : 0;
    f.dirHist.push((input.down ? 1 : 0) | ((f.facing === 1 ? input.right : input.left) ? 2 : 0) | ((f.facing === 1 ? input.left : input.right) ? 4 : 0));
    if (f.dirHist.length > 24) {
      f.dirHist.shift();
    }
    const dir = input.right ? 1 : input.left ? -1 : 0;
    // a back dash is one push: holding back during it doesn't walk him on
    if (f.onGround && !locked && !f.crouching && f.backDashTimer === 0 && dir !== 0) {
      const backing = dir !== f.facing;
      if (!f.foe) {
        f.facing = dir;
      }
      const speed = WALK_MAX * (backing ? prof.back : prof.walk) * (f.dashTimer > 0 ? 1.7 : 1) * (f.gregInk > 0 ? 0.7 : 1) * (f.beerSlowT > 0 ? 0.5 : 1) * (f.stitched > 0 ? 0 : 1);
      f.vx = dir * speed;
    }
    if (input.upPressed && f.jumpsLeft > 0 && f.onGround && !locked && !f.crouching && !(f.stitched > 0)) {
      f.jumpBuf = 3;
    }
    if (f.jumpBuf > 0) {
      f.jumpBuf--;
      if (f.jumpBuf === 0 && f.jumpsLeft > 0 && f.onGround && !locked) {
        f.jumpAge = 0;
        f.vy = prof.jumpVy;
        f.vx = dir * WALK_MAX * prof.walk * prof.drift * 1.1;
        if (dir !== 0 && !f.foe) {
          f.facing = dir;
        }
        f.jumpsLeft--;
        f.onGround = false;
        f.crouching = false;
        emitJump();
      }
    }
    // hold down this many frames on a pass-through platform to drop through it
    if (f.downHold === 10 && f.onGround) {
      f.dropThrough = 12;
    }
    const free = f.attackCooldown === 0 && f.attackActive === 0 && f.tauntTimer === 0;
    if (input.groovePressed) {
      f.grooveActive = 90;
      f.meter = Math.min(100, f.meter + 35);
    }
    // a press in the last frames of a juggle swing books the next one (the juggle's timing)
    if (f.juggleOn && f.attackCooldown > 0 && f.attackCooldown <= JUGGLE_WINDOW && (input.lightPressed || input.heavyPressed || input.kickPressed || input.attackPressed)) {
      f.juggleQueued = true;
    }
    const canCancel = f.cancelWindow > 0 && f.attackKind !== "none" && f.onGround && f.tauntTimer === 0;
    // Pressing the second grab button a hair late (touch screens!) turns a just-started normal into the grab.
    const grabInput = input.grabPressed || input.grabCarryPressed || input.grabThrowPressed;
    const lateGrab = grabInput && f.onGround && f.attackKind !== "grab" && f.attackStartup > 0 && !f.move?.ultimate && f.moveTotal - f.attackCooldown <= 6;
    // a combo-tree press that continues a landed step (the tree's window, pressT) may start while that step is still in its recovery,
    // not only on a cancel or once free: the press starts the next step, the same as it does at the end of the recovery
    const treeLetterNow = input.lightPressed ? "P" : input.kickPressed ? "K" : input.heavyPressed ? "H" : null;
    const treeStep = treeLetterNow && COMBO_TREES[f.id] ? COMBO_TREES[f.id][(f.pressSeq ?? "") + treeLetterNow] : undefined;
    // a juggle-cancel step (Phil's uppercut line) may start in the air too: the uppercut's juggle has the fighter off the floor
    const treeChain = !!treeStep && (f.onGround || !!treeStep.juggleCancel) && f.pressLanded && (f.pressT ?? 0) > 0 && !!f.pressSeq && (!f.juggleOn || !!treeStep.juggleCancel);
    if (f.carrying) {
      // while holding someone, the button picks the toss:
      //   A = quick shove, B = power slam, X = punt (kick them away), Y = toss behind you
      const zachSlams = f.id === "Zach";
      const pickBtn = input.lightPressed ? "light" : input.heavyPressed ? "heavy" : input.kickPressed ? "kick" : GRAB_EDGES.some((k) => input[k]) ? "grab" : null;
      const philSlams = f.id === "Phil";
      // J.E.D.: B = guitar slam, Y = back suplex (a suplex drops the foe behind him, the behind toss's place); A and X are unchanged
      const jedSlams = f.id === "J.E.D.";
      // Sam and Trent: B = forward slam, Y = slam behind them (their own slamForward and slamBack sheets)
      const slamsWithSheets = f.id === "Sam" || f.id === "Trent" || f.id === "Don Yeti";
      const ronnySlams = f.id === "Ronny";
      const pick = pickBtn === null ? null : { light: zachSlams ? "slamBearHug" : "shove", heavy: philSlams ? "slamPhil" : jedSlams ? "slamGuitar" : f.id === "Don Yeti" ? "slamHurricanrana" : ronnySlams ? "slamBelly" : slamsWithSheets ? "slamForward" : "slam", kick: zachSlams ? "slamBackdrop" : philSlams ? "slamPowerbomb" : "punt", grab: jedSlams ? "slamSupplex" : slamsWithSheets ? "slamBack" : ronnySlams ? "slamSuplex" : "behind" }[pickBtn];
      if (pick && f.carrying.carryTimer > 1) {
        // armed: the victim has COUNTER_WINDOW frames to press the same button and block the toss (carriedEscape)
        f.carrying.tossKind = pick;
        f.carrying.tossBtn = pickBtn;
        f.carrying.carryTimer = Math.min(f.carrying.carryTimer, COUNTER_WINDOW);
      }
    } else if (free || canCancel || lateGrab || treeChain) {
      // Grabs: Y or forward + Y = grab and carry, back + Y = over-the-shoulder throw (Y+B / Y+X still work too)
      const holdingBack = f.facing === 1 && input.left || f.facing === -1 && input.right;
      const grabKind = input.grabCarryPressed ? "carry" : input.grabThrowPressed ? "throw" : input.grabPressed ? holdingBack ? "throw" : "carry" : null;
      // Satellite Hijack: once the laser is armed, Q fires a shot instead (no meter needed); otherwise Q needs a full meter
      const laserArmed = (f.laser?.charges ?? 0) > 0;
      const ult = ultTap && (f.meterFull || laserArmed);
      const btn = grabKind ? "grab" : ult || input.heavyPressed ? "heavy" : input.kickPressed && !trentBackDash && (!(f.facing === 1 && input.left || f.facing === -1 && input.right) || BACK_SPECIALS[f.id]?.kick) ? "kick" : input.lightPressed || input.attackPressed ? "light" : null;
      // a juggle-cancel tree step (treeChain above) starts from the stand table even in the air, so it is the tree's step, not a jump attack
      const pos = f.onGround ? f.crouching ? "crouch" : "stand" : treeChain && treeStep?.juggleCancel ? "stand" : "air";
      // while digital, no attack, grab or special starts (walking and jumping still do)
      if (btn && !isDigital(f) && !(f.volleyT > 0) && !(btn === "grab" && pos === "air")) {
        let m = getMove(f.id, pos, btn);
        // Phil's dash kick: forward + X on the ground dashes and sweeps low (PHIL_DASH_KICK). The dash starts with the move (below).
        if (f.id === "Phil" && btn === "kick" && pos === "stand" && f.dashTimer === 0 && (f.facing === 1 && input.right || f.facing === -1 && input.left)) {
          m = PHIL_DASH_KICK;
        }
        // Round 13: Phil's dash smash: forward + heavy on the ground dashes and smashes the guitar down (PHIL_DASH_SMASH)
        if (f.id === "Phil" && btn === "heavy" && pos === "stand" && !ult && f.dashTimer === 0 && (f.facing === 1 && input.right || f.facing === -1 && input.left)) {
          m = PHIL_DASH_SMASH;
        }
        const special = SPECIALS[f.id]?.[btn];
        let rank = btn === "heavy" ? 3 : btn === "kick" ? 2 : btn === "light" ? 1 : 0;
        // Up + A / Up + X / Up + B: pressed together, or within the first few frames of the jump while still rising.
        // A jump-in can set its own riseWindow (in frames); Zach's bicycle kick has a longer one so it's easier to land.
        const riseWin = JUMPINS[f.id]?.[btn]?.riseWindow ?? 8;
        const risingJump = pos === "air" && f.jumpAge <= riseWin && f.vy < 0;
        const jumpIn = (f.jumpBuf > 0 && pos === "stand" || risingJump) && (btn === "light" || btn === "kick" || (btn === "heavy" && !ult)) ? JUMPINS[f.id]?.[btn] : undefined;
        if (jumpIn) {
          m = jumpIn;
          rank = 3;
          f.jumpBuf = 0;
        } else if (btn === "grab") {
          m = grabKind === "carry" ? GRAB_CARRY : GRAB_THROW;
        } else if (ult && f.id === "JT") {
          const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
          const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
          f.aimDx = ax === 0 && ay === 0 ? f.facing : ax;
          f.aimDy = ax === 0 && ay === 0 ? 0 : ay;
          m = JT_BEAM;
          rank = 5;
        } else {
          if (ult) {
            m = laserArmed ? BUDDY_LASER_SHOT : ULTIMATE_BY_FIGHTER[f.id] ?? ULTIMATE;
            rank = 5;
          } else if (BACK_SPECIALS[f.id]?.[btn] && pos !== "air" && hasQcf(f, 4) && !(BACK_SPECIALS[f.id][btn].digital && (f.digitalCool ?? 0) > 0) && !(BACK_SPECIALS[f.id][btn].slowFoe && (f.slowCool ?? 0) > 0)) {
            // (Format C is locked during its cooldown: the press falls through to the ordinary move)
            m = BACK_SPECIALS[f.id][btn];
            f.dirHist = [];
            rank = 4;
          } else if (special && pos !== "air" && !(special.proj && (f.projCool?.[special.proj.anim] ?? 0) > 0) && (special.motion === "rhythm" ? hasRhythm(f) : hasQcf(f))) {
            // (a projectile special on its cooldown falls through to the ordinary move, as the back specials do)
            m = special;
            f.dirHist = [];
            rank = 4;
            if (m.proj) {
              f.projCool ??= {};
              f.projCool[m.proj.anim] = PROJ_COOLDOWN;
            }
          } else if (FORWARD_SPECIALS[f.id]?.[btn] && pos === "stand" && hasDoubleForward(f)) {
            // → → + K: Feedback (J.E.D., moves.js JED_FORWARD_SPECIALS)
            m = FORWARD_SPECIALS[f.id][btn];
            f.dirHist = [];
            rank = 4;
          }
        }
        // combo trees (COMBO_TREES, J.E.D.): a press that lands lets the next press continue the chain with any button. The chain is the
        // press string so far (pressSeq), so PK then K is the knee and PK then H is the windmill. A press with no next step starts a new
        // chain (P or K; a heavy starts none)
        const comboTree = m?.comboTree && pos === "stand" ? COMBO_TREES[f.id] : null;
        const pressLetter = btn === "light" ? "P" : btn === "kick" ? "K" : "H";
        const seqOpen = !!f.pressLanded && (f.pressT ?? 0) > 0 && !!f.pressSeq;
        const extendSeq = !!comboTree && seqOpen && !!comboTree[(f.pressSeq ?? "") + pressLetter];
        const treeNode = comboTree ? (extendSeq ? comboTree[f.pressSeq + pressLetter] : comboTree[pressLetter] ?? null) : null;
        // inside the window after a landed step, any press with a step plays (it extends the chain, or starts it over, which is the wrap after the third step)
        const chainOpen = !!treeNode && seqOpen;
        if (treeNode) {
          m = treeNode;
        }
        // press combos (a move with pressChain, a stand light, heavy or kick): once a step lands, the next press of the same button plays
        // the next step, and the press after the last step plays the first again. A step that does not land starts the chain over
        const pressBase = !comboTree && m?.pressChain && (btn === "light" || btn === "heavy" || btn === "kick") && pos === "stand" ? m : null;
        const pressFollow = treeNode ? chainOpen : !!pressBase && f.pressBtn === btn && !!f.pressLanded && (f.pressT ?? 0) > 0;
        const pressIdx = pressBase ? (pressFollow ? ((f.pressIdx ?? 0) + 1) % (pressBase.pressChain.length + 1) : 0) : -1;
        if (pressBase) {
          m = pressIdx === 0 ? pressBase : pressBase.pressChain[pressIdx - 1];
        }
        // a tree step inside the window after a landed step may start in the middle of the last step's recovery, whatever its button's rank
        if (free || lateGrab && btn === "grab" || chainOpen || rank > 0 && f.lastRank > 0 && (rank > f.lastRank || rank === f.lastRank && (m?.press ? pressFollow : rank === 1 && f.lightChain < 3))) {
          if (ult) {
            // the name shows on every press, so Satellite Hijack's name is up from the first press, not only on a hit
            f.ultBanner = { name: ULTIMATE_NAMES[f.id] ?? "ULTIMATE", t: 0 };
            if (laserArmed) {
              // a laser shot: the meter is not spent, and the shot locks on where the opponent is at this press
              f.laser.charges--;
              f.laserX = f.foe ? f.foe.x + f.foe.w / 2 : f.x + f.w / 2;
              if (f.laser.charges === 0) {
                f.laser = null;
              }
            } else {
              f.meterFull = false;
              f.meter = 0;
              emitUltimate(f.id);
            }
          }
          f.attackKind = btn;
          // what this attack sounds like: a swing as it starts, then the impact when it lands (sfx.js)
          f.hitFx = rank === 4 ? "special" : rank === 5 ? "ult" : btn;
          if (m.digital || m.watch) {
            emitSwing("special"); // Format C: the electric charge, not a punch swing (and the watch press before a laser shot)
          } else if (f.hitFx === "light" || f.hitFx === "heavy" || f.hitFx === "kick") {
            emitSwing(f.hitFx);
          }
          f.move = m;
          f.moveAnim = m.anim;
          if (m === PHIL_DASH_KICK || m === PHIL_DASH_SMASH) {
            // the dash that goes with the dash kick: the same dash as a forward dash below
            f.dashTimer = 14;
            f.vx += f.facing * 4;
          }
          f.attackStartup = m.startup;
          f.attackActive = m.active;
          f.attackCooldown = m.startup + m.active + m.recovery;
          f.moveTotal = f.attackCooldown;
          f.chain = m.chain ? m.chain.slice() : null;
          f.moveHit = false;
          f.juggleOn = false;
          f.juggleQueued = false;
          moveStarted(f, ult);
          if (m.chain) {
            f.rampSide = f.foe && f.x + f.w / 2 < f.foe.x + f.foe.w / 2 ? -1 : 1;
          }
          if (m.digital) {
            f.digitalT = m.digital;
          }
          if (m.slowFoe) {
            // Binary Time locks on every use, whether it hits or not (a hit extends the lock, see applyHit)
            f.slowCool = SLOW_COOLDOWN;
          }
          if (m.at) {
            placeRampage(f, m);
          }
          f.lastRank = rank;
          if (COMBO_TREES[f.id]) {
            // the step starts: the press string grows by this press (or restarts at it), and the next press follows only once this step lands.
            // Any attack that is not a tree step (a special, a jump-in, a heavy) clears the string
            // a step that cancels the juggle (Phil's PPK, PPKH, PPH: moves.js juggleCancel) ends the uppercut's juggle when it starts
            if (f.juggleOn && treeNode?.juggleCancel) {
              f.juggleOn = false;
              f.juggleQueued = false;
            }
            f.pressSeq = treeNode ? (extendSeq ? f.pressSeq + pressLetter : pressLetter) : "";
            // a juggle-cancel step continues from the uppercut, which already landed (the juggle is that hit), so the tree window stays open for its next press
            f.pressLanded = !!treeNode?.juggleCancel;
          } else if (pressIdx >= 0) {
            // the step starts: the next press of this button follows only once it lands
            f.pressIdx = pressIdx;
            f.pressBtn = btn;
            f.pressLanded = false;
          }
          f.cancelWindow = 0;
          if (btn === "light" && pos === "stand") {
            f.lightChain = f.lightChain % 3 + 1;
            f.lightChainTimer = 30;
          }
          if (pos !== "air") {
            f.vx = 0;
          }
          if (m.vx !== undefined) {
            f.vx = f.facing * m.vx;
            if (m.vy !== undefined) {
              f.vy = m.vy;
              f.onGround = false;
              f.crouching = false;
            }
          }
        }
      }
    }
    // forward + X also starts the dash: the kick that came out this frame is still the attack, the dash is the run boost and lunge
    if (input.kickPressed && f.onGround && f.dashTimer === 0 && (f.facing === 1 && input.right || f.facing === -1 && input.left)) {
      f.dashTimer = 14;
      f.vx += f.facing * 4;
    }
    // Trent's back dash: kick with the back held (his backDash sheet, 6 frames x 4 ticks = 24)
    if (f.id === "Trent" && input.kickPressed && f.onGround && f.dashTimer === 0 && f.backDashTimer === 0 && (f.facing === 1 && input.left || f.facing === -1 && input.right) && f.attackKind !== "kick") {
      f.backDashTimer = 24;
      f.vx -= f.facing * 4;
    }
  }
  if (f.onGround) {
    if (!input || !input.left && !input.right || !canAct || f.blocking || f.crouching || f.attackCooldown > 0 || f.backDashTimer > 0) {
      f.vx *= FRICTION;
    }
  } else if (f.hitstun > 0) {
    f.vx *= AIR_FRICTION;
  }
  if (Math.abs(f.vx) < 0.05) {
    f.vx = 0;
  }
  f.vy += profileFor(f.id).gravity;
  if (f.vy > MAX_FALL) {
    f.vy = MAX_FALL;
  }
  // a hang move (Peggy Sue's leap): once he reaches the top, he stays there for move.hang frames before the smash
  if (f.move?.hang && f.attackCooldown > 0 && !f.onGround && f.vy >= 0) {
    const elapsed = f.moveTotal - f.attackCooldown;
    if (elapsed >= f.move.startup - f.move.hang && elapsed < f.move.startup) {
      f.vy = 0;
      f.vx = 0;
    }
  }
  // a fall through a gap between cars is steered by its bounces (see bounceOffGround), not by friction
  if (f.fallBounce) {
    f.vx = f.fallBounce.vx;
  }
  f.x += f.vx;
  // walking stops at the world edges; a fighter knocked back on a stage with edgeDrop can go over the edge and fall
  const finaleFree = !!f.move?.finale && f.attackCooldown > 0;
  const edgeOpen = (WORLD.edgeDrop && f.hitstun > 0) || finaleFree;
  if (f.x < WORLD.wallL && !edgeOpen) {
    f.x = WORLD.wallL;
    f.vx = 0;
  }
  if (f.x + f.w > WORLD.wallR && !edgeOpen) {
    f.x = WORLD.wallR - f.w;
    f.vx = 0;
  }
  const prevY = f.y;
  f.y += f.vy;
  let landed = false;
  let groundHit = null;
  for (const p of PLATFORMS) {
    if (p.passThrough && (f.dropThrough > 0 || f.vy < 0) || !(f.x + f.w > p.x + 2 && f.x < p.x + p.w - 2)) {
      continue;
    }
    const wasAbove = prevY + f.h <= p.y + 0.5;
    const nowBelow = f.y + f.h >= p.y;
    if (wasAbove && nowBelow && f.vy >= 0) {
      f.y = p.y - f.h;
      f.vy = 0;
      landed = true;
      if (p.ground) {
        groundHit = p;
      }
    }
  }
  if (landed) {
    if (!f.onGround) {
      f.jumpsLeft = 1;
      f.landTimer = 12;
      emitLand();
    }
    f.onGround = true;
  } else {
    f.onGround = false;
  }
  if (groundHit) {
    bounceOffGround(f, groundHit);
  } else if (landed && f.fallBounce) {
    endFallBounce(f);
  }
  if (f.y > STAGE_H + 200) {
    if (WORLD.respawn) {
      // the stage picks where they come back (the train: the roof of the nearest car)
      const spot = WORLD.respawn(f);
      f.x = spot.x;
      f.y = spot.feet - f.h;
    } else {
      const floorTop = floorLineY();
      f.x = WORLD.w / 2 - f.w / 2;
      f.y = floorTop - f.h;
    }
    f.vx = 0;
    f.vy = 0;
    f.onGround = true;
    f.jumpsLeft = 1;
  }
}

// A fall through a gap between cars (the train): the track bed is a ground platform under the gap. The first landing hurts the
// fighter and bounces them straight up. The next landing bounces them toward the nearest car roof; when they land on it they
// lie a moment (the knockdown timer) and get up.
// Format C (digital invulnerability): 10 seconds at 60 fps before it can be used again, counted from when he is vulnerable again
const DIGITAL_COOLDOWN = 600;
// Binary Time's cooldown on the attacker (same length as Format C's): it starts on every use, and after a hit it runs
// until 10 seconds after the opponent's slow wears off
const SLOW_COOLDOWN = 600;
// a projectile special (moves.js, the move has proj) can't be thrown again for 3 seconds at 60 fps. The timer is kept per projectile
// (f.projCool, keyed by proj.anim), so throwing a different projectile starts its own timer and doesn't wait on the first one
const PROJ_COOLDOWN = 180;
// the share of frames a slowed fighter acts on: 0.5 looked choppy (every other frame), so 0.7 is the smoother try
const SLOW_RATE = 0.7;
const FALL_DAMAGE = 10;
// how high the first bounce goes, and how far above a roof the second bounce's apex reaches (px)
const FALL_UP = 60;
const FALL_CLEAR = 60;
const FALL_MAX_BOUNCES = 5;

function bounceOffGround(f, ground) {
  const g = profileFor(f.id).gravity;
  if (!f.fallBounce) {
    // first landing: the hurt, and straight back up
    f.hp = Math.max(1, f.hp - FALL_DAMAGE);
    f.damage += FALL_DAMAGE;
    f.flashTimer = 6;
    f.flashStage = "white";
    f.damageOverlay = Math.min(1, f.damageOverlay + 0.1);
    f.fallBounce = { bounces: 1, vx: 0 };
    f.vy = -Math.sqrt(2 * g * FALL_UP);
  } else {
    f.fallBounce.bounces++;
    const roof = nearestRoof(f);
    if (f.fallBounce.bounces > FALL_MAX_BOUNCES || !roof) {
      // they have not made it back: put them on the nearest car roof
      const spot = WORLD.respawn ? WORLD.respawn(f) : null;
      if (spot) {
        f.x = spot.x;
        f.y = spot.feet - f.h;
      }
      endFallBounce(f);
      return;
    }
    // the bounce carries them over to the roof: far enough to overlap it when they come down through its level
    const centre = f.x + f.w / 2;
    const dir = roof.x + roof.w / 2 > centre ? 1 : -1;
    const dist = dir > 0 ? roof.x + 2 - (f.x + f.w) : f.x - (roof.x + roof.w - 2);
    const h = ground.y - roof.y + FALL_CLEAR;
    const up = Math.sqrt(2 * g * h);
    const flight = up / g + Math.sqrt((2 * FALL_CLEAR) / g);
    f.fallBounce.vx = dir * Math.max(1.2, (Math.max(0, dist) + 8) / flight);
    f.vy = -up;
  }
  f.onGround = false;
  f.hitstun = Math.max(f.hitstun, 60);
  f.invuln = Math.max(f.invuln, 8);
}

// the car roof nearest to the fighter (any platform that is not the ground)
function nearestRoof(f) {
  const centre = f.x + f.w / 2;
  let best = null;
  let bestDist = Infinity;
  for (const p of PLATFORMS) {
    if (p.ground) {
      continue;
    }
    const d = centre < p.x ? p.x - centre : centre > p.x + p.w ? centre - (p.x + p.w) : 0;
    if (d < bestDist) {
      best = p;
      bestDist = d;
    }
  }
  return best;
}

// the fighter is back on a roof: they lie for a moment and then get up (the knockdown timer, which ends by itself)
function endFallBounce(f) {
  f.fallBounce = null;
  f.floorTimer = GET_UP_FRAMES;
  f.hitstun = Math.min(f.hitstun, 2);
}

// Johnny's Rampage: a step puts him around the opponent, on the side he started (rampSide) or the other side, facing them
function placeRampage(f, m) {
  const foe = f.foe;
  if (!m.at || !foe) {
    return;
  }
  const side = f.rampSide ?? -1;
  smokePoof(f.x + f.w / 2, f.y + f.h / 2, 5, 0.8);
  if (m.at === "above") {
    f.x = foe.x + foe.w / 2 - f.w / 2;
    f.y = foe.y - 60;
    f.facing = side < 0 ? 1 : -1;
  } else {
    const front = m.at === "front";
    const onLeft = front === (side < 0);
    f.x = onLeft ? foe.x - f.w - 4 : foe.x + foe.w + 4;
    f.facing = onLeft ? 1 : -1;
    f.y = foe.y + foe.h - f.h;
  }
  f.x = Math.max(WORLD.wallL, Math.min(WORLD.wallR - f.w, f.x));
  f.vx = 0;
  f.vy = 0;
  smokePoof(f.x + f.w / 2, f.y + f.h / 2, 8, 1.1);
}

// Satellite Hijack's reappear spot: the wall farthest from the opponent if no hazard covers it (hazards.js footprints, and any
// live danger zone), otherwise the first clear spot walking in from that wall toward the opponent. Every spot is clamped to the
// stage walls (WORLD.wallL / wallR), the same bounds the wall rule in the physics step uses.
function reappearX(f) {
  const lo = WORLD.wallL;
  const hi = WORLD.wallR - f.w;
  const mid = (WORLD.wallL + WORLD.wallR) / 2;
  const foeMid = f.foe ? f.foe.x + f.foe.w / 2 : mid;
  const far = foeMid < mid ? hi : lo;
  const near = far === lo ? hi : lo;
  const step = far === lo ? 4 : -4;
  const clear = (x) => {
    for (const fp of currentFootprints()) {
      if (x < fp.x1 && fp.x0 < x + f.w) {
        return false;
      }
    }
    for (const z of currentZones().ground) {
      if (x < z.x + z.w && z.x < x + f.w && z.y < f.y + f.h && f.y < z.y + z.h) {
        return false;
      }
    }
    return true;
  };
  for (let x = far; ; x += step) {
    const spot = Math.max(lo, Math.min(hi, x));
    if (clear(spot)) {
      return spot;
    }
    if (spot === near) {
      break;
    }
  }
  return far;
}

// Buddy's Satellite Hijack (moves.js): "gone" hides him and moves him to the far side of the stage, away from the opponent;
// "reappear" brings him back at a clear spot (reappearX) and arms the satellite (LASER READY, two shots). A laser step fires one
// shot (satellite.js), at the spot the opponent was in when Q was pressed (f.laserX, set at the press in the dispatch above).
function placeHack(f, step) {
  if (step.laser) {
    spawnSatellite(f, f.laserX ?? f.x + f.w / 2);
    return;
  }
  if (step.smokeVanish) {
    // Ninja's smoke bomb: the cloud stays where he goes out of view, and he is untouchable for the whole vanish
    spawnSmokeCloud(f.x + f.w / 2, f.y + f.h, f);
    smokePoof(f.x + f.w / 2, f.y + f.h / 2, 8, 1.1);
    f.invuln = Math.max(f.invuln, f.attackCooldown);
    return;
  }
  if (step.hack === "gone") {
    const mid = (WORLD.wallL + WORLD.wallR) / 2;
    const foeMid = f.foe ? f.foe.x + f.foe.w / 2 : mid;
    const foeOnLeft = foeMid < mid;
    smokePoof(f.x + f.w / 2, f.y + f.h / 2, 8, 1.1);
    f.x = foeOnLeft ? WORLD.wallR - f.w : WORLD.wallL;
    f.facing = foeOnLeft ? -1 : 1;
    f.vx = 0;
    f.vy = 0;
  } else if (step.hack === "reappear") {
    // back in view on a clear spot: he is hidden, so the move to it is not seen
    f.x = reappearX(f);
    const foeMid = f.foe ? f.foe.x + f.foe.w / 2 : f.x;
    f.facing = foeMid < f.x + f.w / 2 ? -1 : 1;
    f.laser = { charges: 2 };
    f.ultBanner = { name: "LASER READY", t: 0 };
    smokePoof(f.x + f.w / 2, f.y + f.h / 2, 8, 1.1);
  }
}

// Hew's finale after the toss (moves.js): he runs off the nearer edge and leaves the opponent flat on the floor; the bike
// (projectiles.js) comes in from the far side and runs them over, riding off the same edge he left by; then he runs back
// on from that edge with the tag-in run. While the finale plays he is off the stage (camera ignores him) and his y is pinned.
function placeFinale(f, step) {
  const kind = step.finale;
  if (!kind) {
    return;
  }
  const foe = f.foe;
  if (kind === "exit") {
    if (!foe || foe.ko) {
      // nothing to finish: the finale ends here
      f.chain = null;
      f.finaleDir = 0;
      return;
    }
    f.finaleDir = f.x + f.w / 2 < STAGE_W / 2 ? -1 : 1;
    f.facing = f.finaleDir;
    f.moveTotal = 0;
    f.attackCooldown = 999;
    foe.floorTimer = Math.max(foe.floorTimer || 0, 400);
  } else if (kind === "bike") {
    spawnBike(f, step.bike, f.finaleDir);
    f.offstage = true;
    f.moveTotal = 0;
    f.attackCooldown = step.bike.life + 4;
  } else if (kind === "back") {
    f.x = f.finaleDir < 0 ? -f.w - 40 : STAGE_W + 40;
    f.y = floorLineY() - f.h;
    f.facing = -f.finaleDir;
    f.vx = 0;
    f.vy = 0;
    f.tagRush = 999;
    f.trail = [];
    f.offstage = true;
    f.moveTotal = 0;
    f.attackCooldown = 999;
  }
}

function tickFinale(f) {
  if (!f.finaleDir) {
    return;
  }
  const floorY = floorLineY() - f.h;
  const kind = f.move.finale;
  f.vx = 0;
  f.vy = 0;
  if (kind === "exit") {
    // runs off the edge he's on, dropping to the floor on the way
    f.x += f.finaleDir * FINALE_RUN;
    f.y = Math.abs(floorY - f.y) < 1 ? floorY : f.y + (floorY - f.y) * 0.3;
    f.facing = f.finaleDir;
    if (f.finaleDir < 0 ? f.x + f.w < 0 : f.x > STAGE_W) {
      f.offstage = true;
      f.attackCooldown = 1;
    }
  } else if (kind === "bike") {
    // he's riding the bike off-screen: keep him parked at floor level so the fall reset can't drop him back in view
    f.y = floorY;
    f.offstage = true;
  } else if (kind === "back") {
    // on foot from the edge he left by, into the stage
    const target = f.finaleDir < 0 ? 70 : STAGE_W - f.w - 70;
    const d = target - f.x;
    f.x += Math.sign(d) * Math.min(Math.abs(d), FINALE_BACK_RUN);
    f.y = floorY;
    if (f.offstage && (f.finaleDir < 0 ? f.x >= 0 : f.x + f.w <= STAGE_W)) {
      // back in view: the camera frames him again
      f.offstage = false;
    }
    if (Math.abs(d) <= FINALE_BACK_RUN) {
      f.x = target;
      f.offstage = false;
      f.tagRush = 0;
      f.trail = [];
      f.attackCooldown = 1;
      if (f.foe && !f.foe.ko) {
        // the opponent gets up a moment after he's back
        f.foe.floorTimer = Math.min(f.foe.floorTimer || 0, 50);
      }
    }
  }
}

export function getActiveHitbox(f) {
  // a ranged move has no melee box, except an ultimate: its own box starts the cinematic, the projectile is only the show
  if (f.attackActive === 0 || f.attackStartup > 0 || (f.move?.proj && !f.move?.ultimate)) {
    return null;
  }
  const m = f.move ?? getMove(f.id, "stand", f.attackKind === "none" ? "light" : f.attackKind);
  const reach = m.reach;
  const h = m.h;
  const yOff = m.yOff;
  const dmg = m.damage;
  const kb = m.knockback;
  let angle = f.facing === 1 ? -m.lift : Math.PI + m.lift;
  if (f.attackKind === "grab") {
    angle = f.facing === 1 ? Math.PI : 0;
  }
  if (m.throwKind === "throw") {
    angle = f.facing === 1 ? Math.PI + 1 : -1;
  }
  const hx = m.center ? f.x + f.w / 2 - reach / 2 : f.facing === 1 ? f.x + f.w - 6 : f.x - reach + 6;
  return { x: hx, y: f.y + yOff, w: reach, h, damage: dmg, share: m.share, knockback: kb, angle, owner: f, launch: m.launch };
}

export function getHurtbox(f) {
  if (f.ko || f.invuln > 0 || isDigital(f)) {
    return null;
  }
  const inset = 4;
  return f.crouching ? { x: f.x + inset, y: f.y + f.h * 0.4, w: f.w - inset * 2, h: f.h * 0.6 - 2 } : { x: f.x + inset, y: f.y + 6, w: f.w - inset * 2, h: f.h - 8 };
}

export function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// What the hit did: "none" (nothing landed: invulnerable, KO'd, digital, iced by someone else, an uninterruptible ultimate, or a grab
// that was teched), "blocked", or "hit". The game counts combo and meter only for the last two.
export function applyHit(target, hb) {
  if (target.invuln > 0 || target.ko || isDigital(target)) {
    return "none";
  }
  // Rubik's ice: while frozen, only Buddy can hurt them. His hit breaks the ice and then lands like any other hit.
  // A cube that lands on a free fighter freezes them (it still does its damage); a cube on a frozen one just breaks the ice.
  const wasIced = target.iceT > 0;
  if (wasIced) {
    if (hb.owner.id !== "Buddy Harley") {
      return "none";
    }
    target.iceT = 0;
    target.iceBy = null;
  }
  if (hb.spec?.ice && !wasIced) {
    target.iceT = ICE_FRAMES;
    target.iceBy = hb.owner;
    target.attackStartup = 0;
    target.attackActive = 0;
    target.chain = [];
  }
  // Southern Draw is cancelled by a hit on J.E.D. before its scream connects (moveHit is set once the scream lands). After that it plays out
  if (target.move?.southernDraw && !target.moveHit && target.attackKind !== "none") {
    target.move = null;
    target.moveAnim = "";
    target.attackKind = "none";
    target.attackStartup = 0;
    target.attackActive = 0;
    target.attackCooldown = 0;
  }
  // an ultimate can't be interrupted: its frames play out start to finish
  if (target.attackKind !== "none" && target.attackCooldown > 0 && (target.move?.ultimate || target.move?.beam || target.move?.rampage)) {
    return "none";
  }
  const dmg = classDamage(hb, target);
  const kb = hb.knockback * classStats(target.id).kbIn;
  const facingAttacker = hb.owner.x + hb.owner.w / 2 < target.x + target.w / 2 && target.facing === -1 || hb.owner.x + hb.owner.w / 2 > target.x + target.w / 2 && target.facing === 1;
  const isGrab = hb.owner.attackKind === "grab";
  if (isGrab && target.techAge <= 10) {
    const dir = hb.owner.x < target.x ? -1 : 1;
    hb.owner.vx = dir * 4;
    target.vx = -dir * 4;
    hb.owner.attackActive = 0;
    return "none";
  }
  if (!isGrab) {
    hb.owner.cancelWindow = 18;
  }
  if (isGrab && hb.owner.move?.throwKind === "carry") {
    target.carriedBy = hb.owner;
    hb.owner.carrying = target;
    target.carryTimer = 120; // up to 2 s to pick a toss before he auto-throws
    target.mashN = 0;
    target.mashBtn = null;
    target.carryFrame = 0;
    target.tossBtn = null;
    hb.owner.attackActive = 0;
    hb.owner.attackCooldown = Math.min(hb.owner.attackCooldown, 8);
    return "hit";
  }
  // an ultimate can't be blocked: it hits for full damage and plays out (its cinematic still runs)
  if (target.blocking && facingAttacker && !isGrab && !hb.owner.move?.ultimate && !hb.sky && !hb.spec?.unblockable) {
    const chip = hb.owner.move?.ultimate ? target.maxHp * 0.05 * ultimateScale(hb.owner.id) : dmg * 0.12;
    target.damage += chip;
    target.hp = Math.max(0, target.hp - chip);
    // chip can finish a blocker: the blocked hit that takes the last of their health is a knockout, the same as any hit
    if (target.hp <= 0) {
      target.ko = true;
      target.digitalT = 0;
    }
    const push = hb.owner.x < target.x ? 1 : -1;
    target.blockstun = 10 + Math.round(kb);
    target.vx = push * (2 + kb * 0.5);
    target.vy = 0;
    target.invuln = Math.max(target.invuln, 4);
    hb.owner.vx = -push * 1.2;
    if (TRAINING.on && target.isDummy) {
      TRAINING.lastDmg = chip;
      TRAINING.hitAge = 0;
    }
    return "blocked";
  }
  // a Southern Draw bolt (noCine) hits like any projectile: it doesn't start a cinematic again
  if (hb.owner.move?.ultimate && !hb.spec?.noCine) {
    hb.owner.moveHit = true;
    target.cineBy = hb.owner;
    // an ultimate's melee box just starts the cinematic; Zach's ring (a projectile) also hits for damage
    if (!hb.spec) {
      hb.owner.attackActive = 0;
      return "hit";
    }
  }
  if (TRAINING.on && target.isDummy) {
    TRAINING.combo = target.hitstun > 0 ? TRAINING.combo + 1 : 1;
    TRAINING.comboDmg = target.hitstun > 0 ? TRAINING.comboDmg + dmg : dmg;
    TRAINING.lastDmg = dmg;
    TRAINING.hitAge = 0;
  }
  if (TRAINING.lesson && target.isDummy) {
    noteLessonHit(TRAINING.lesson, hb);
  }
  target.damage += dmg;
  target.hp = Math.max(0, target.hp - dmg);
  if (target.hp <= 0) {
    target.ko = true;
    target.digitalT = 0;
  }
  if (isGrab) {
    target.floorTimer = 30;
  }
  const scale = 1 + target.damage / 40;
  const power = kb * scale;
  target.vx = Math.cos(hb.angle) * power;
  target.vy = Math.sin(hb.angle) * power - 2.2;
  // airOnly moves (Buddy's high kick) launch and juggle only a foe who is already in the air; on the floor they are an ordinary hit
  const launchable = !hb.owner.move?.airOnly || !target.onGround;
  if (hb.launch && launchable) {
    // a launch lifts them straight up at the move's rise speed instead of by knockback (Greg's juggle), but never past
    // the ceiling: the rise is capped at what it takes to get there from where they are
    const room = target.y - JUGGLE_CEILING;
    target.vx = Math.cos(hb.angle) * 2.5;
    target.vy = -Math.min(hb.launch, Math.sqrt(Math.max(0, 2 * profileFor(target.id).gravity * room)));
  }
  if (hb.owner.move?.juggleStart && launchable) {
    // the strike lands: the juggle starts, with juggleAuto swings on their own (two for Greg, three for Buddy's kick); the recovery is cut short
    hb.owner.juggleOn = true;
    hb.owner.juggleAuto = hb.owner.move.juggleAuto ?? 2;
    hb.owner.juggleFixed = !!hb.owner.move.juggleFixed;
    hb.owner.juggleStep = hb.owner.move.juggleStep ?? JUGGLE_HIT;
    hb.owner.attackCooldown = Math.min(hb.owner.attackCooldown, 2);
  }
  if ((hb.owner.move?.juggleStart || hb.owner.move?.juggle) && launchable) {
    hb.owner.moveHit = true;
  }
  target.hitstun = Math.min(40, 10 + Math.floor(target.damage / 6));
  if (hb.owner.move?.slowFoe) {
    // Binary Time: a clean hit slows them (updateFighter), and the attacker's cooldown then runs to 10 seconds after that slow
    target.slowT = Math.max(target.slowT ?? 0, hb.owner.move.slowFoe);
    hb.owner.slowCool = Math.max(hb.owner.slowCool ?? 0, target.slowT + SLOW_COOLDOWN);
  }
  // a press step that lands lets the next press of its button follow (pressFollow in updateFighter), for 36 ticks
  if (hb.owner.move?.press) {
    hb.owner.pressLanded = true;
    hb.owner.pressT = 36;
  }
  // a knockdown step (the third hit of a press chain) knocks the foe flat: they lie on the floor until a press gets them up
  // (waitingToGetUp: a floor timer between GET_UP_FRAMES and 300)
  if (hb.owner.move?.knockdown) {
    target.floorTimer = Math.max(target.floorTimer || 0, 200);
  }
  // a move with a stun (J.E.D.'s Profane Humor) stuns the foe for that many frames when it lands, longer than the usual hitstun
  if (hb.owner.move?.stun) {
    target.hitstun = Math.max(target.hitstun, hb.owner.move.stun);
  }
  // a special (or an ultimate) that lands can break the studio door (breakout.js)
  target.breakHit = hb.owner.hitFx === "special" || hb.owner.hitFx === "ult";
  target.onGround = false;
  // A fixed juggle (Buddy's kick, Hew's punch) keeps the victim open while its follow-ups are still coming, so they can
  // come as fast as a button press. The post-hit invulnerability starts after the third follow-up (juggleAuto is 0 by then),
  // or as soon as the juggle breaks. The juggle's hitbox stops after one hit (attackActive), so nothing hits twice.
  const juggleOpen = hb.owner.juggleOn && hb.owner.juggleFixed && hb.owner.juggleAuto > 0;
  target.invuln = Math.max(target.invuln, juggleOpen ? 0 : 8);
  if (hb.spec?.bike) {
    // the bike runs them over: they stay flat on the floor under it
    target.y = floorLineY() - target.h;
    target.vx = 0;
    target.vy = 0;
    target.onGround = true;
    target.floorTimer = Math.max(target.floorTimer || 0, 400);
  }
  const wear = hb.owner.attackKind === "heavy" ? 0.14 : hb.owner.attackKind === "kick" ? 0.1 : hb.owner.attackKind === "grab" ? 0.05 : 0.07;
  target.damageOverlay = Math.min(1, target.damageOverlay + wear);
  target.flashTimer = 6;
  target.flashStage = "white";
  return "hit";
}

let tintCanvas = null;

function getTintCanvas() {
  return tintCanvas ??= document.createElement("canvas");
}

function drawWireframe(ctx, f) {
  const hb = getHurtbox(f);
  if (!hb) {
    return;
  }
  ctx.save();
  ctx.strokeStyle = "hsl(150, 100%, 60%)";
  ctx.fillStyle = "hsla(150,100%,60%,0.10)";
  ctx.lineWidth = 2;
  ctx.fillRect(hb.x, hb.y, hb.w, hb.h);
  ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
  const cx = hb.x + hb.w / 2;
  ctx.beginPath();
  ctx.arc(cx, hb.y + 12, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, hb.y + 21);
  ctx.lineTo(cx, hb.y + hb.h * 0.62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 16, hb.y + 30);
  ctx.lineTo(cx + 16, hb.y + 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, hb.y + hb.h * 0.62);
  ctx.lineTo(cx - 10, hb.y + hb.h);
  ctx.moveTo(cx, hb.y + hb.h * 0.62);
  ctx.lineTo(cx + 10, hb.y + hb.h);
  ctx.stroke();
  if (f.flashStage !== "none" || f.hitstun > 0) {
    ctx.strokeStyle = "hsl(0,100%,65%)";
    ctx.strokeRect(hb.x - 2, hb.y - 2, hb.w + 4, hb.h + 4);
  }
  ctx.fillStyle = "hsl(150,100%,70%)";
  ctx.font = "bold 13px monospace";
  ctx.textAlign = "center";
  ctx.fillText("DUMMY", cx, hb.y - 28);
  ctx.fillText(`HIT ${TRAINING.lastDmg.toFixed(0)}  COMBO ${TRAINING.combo}  (${TRAINING.comboDmg.toFixed(0)})`, cx, hb.y - 12);
  ctx.restore();
}

// Donny's Rock It Fuel: a little flame on the lit zippo. The wick sits at these sprite pixels in rockItFuel frames 2 to 4
// (frame 4 is the spit pose, where the lighter is still up). Drawn on the sprite's tint canvas, so it flips with him.
const ZIPPO_WICK = { 2: [100.5, 109.5], 3: [86, 109.5], 4: [111, 102] };
function drawZippoFlame(ctx, W, H, frame, facing) {
  const wick = ZIPPO_WICK[frame.idx];
  if (!wick) {
    return;
  }
  const kx = W / frame.sw;
  const ky = H / frame.sh;
  const bx = facing === -1 ? W - wick[0] * kx : wick[0] * kx;
  const by = wick[1] * ky;
  const h = 8 * ky;
  const half = 1.7 * kx;
  const t = performance.now() / 60;
  const tipX = bx + Math.sin(t) * 0.5 * kx;
  const tipY = by - h * (0.88 + 0.12 * Math.sin(t * 1.9));
  ctx.save();
  // outer red-orange, then a yellow body, then a pale core
  for (const [col, k] of [["hsl(14,100%,50%)", 1], ["hsl(38,100%,60%)", 0.6], ["hsl(56,100%,86%)", 0.28]]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(bx - half * k, by);
    ctx.quadraticCurveTo(bx - half * k, by - h * 0.5 * k, tipX, tipY + h * (1 - k) * 0.25);
    ctx.quadraticCurveTo(bx + half * k, by - h * 0.5 * k, bx + half * k, by);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawFighter(ctx, f) {
  // Satellite Hijack: he is gone while the "gone" step runs (moves.js)
  if (f.move?.hidden && f.attackCooldown > 0) {
    return;
  }
  // KO'd fighters vanish, except while the KO slow-mo / replay is showing them fall
  if (f.ko && !f.koShow) {
    return;
  }
  if ((f.shrink ?? 1) <= 0.01) {
    // Ego Drain: drained away to nothing (egoDrain.js)
    return;
  }
  if (f.ballT > 0) {
    // Rolling Ruin: the bouncing ball is drawn in projectiles.js, not Stan
    return;
  }
  if (f.isDummy && TRAINING.on && TRAINING.wire) {
    if (!f.slowSkip) tickAnimator(f);
    drawWireframe(ctx, f);
    return;
  }
  if (!f.slowSkip) tickAnimator(f);
  ctx.save();
  for (const seg of f.trail) {
    const k = seg.life / 12;
    ctx.globalAlpha = k * 0.55;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(seg.x, seg.y, 14 * k + 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (!f.pose) {
    ctx.fillStyle = "hsla(0,0%,0%,0.35)";
    ctx.beginPath();
    ctx.ellipse(f.x + f.w / 2, f.y + f.h + 4, f.w / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // no hit flicker while held in a grab or lying on the floor
  const hitFlash = f.hitstun > 0 && f.hitstun % 4 < 2 && !f.pose && !f.floorTimer;
  const invulnFlash = f.invuln > 0 && f.invuln % 6 < 3;
  ctx.globalAlpha = f.invuln > 0 && !f.pose && !f.floorTimer ? 0.7 : 1;
  if (f.flashTimer > 0) {
    f.flashTimer--;
    if (f.flashTimer > 3) {
      f.flashStage = "white";
    } else if (f.flashTimer > 0) {
      f.flashStage = "red";
    } else {
      f.flashStage = "none";
    }
  }
  if (f.grooveActive > 0) {
    const pulse = f.grooveActive % 12 / 12;
    ctx.save();
    ctx.globalAlpha = 0.55 * (f.grooveActive / 90);
    ctx.strokeStyle = "hsl(320, 100%, 65%)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 38 + pulse * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (f.blocking) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "hsl(200, 95%, 70%)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const frame = getSpriteFrame(f);
  let dy = f.y;
  if (frame) {
    // the stage can draw every fighter bigger (the riverboat's are a little bigger); the hit boxes do not change
    const drawH = (f.h + 28) * 1.22 * Math.max(1, frame.sh / 128) * (BODY_SCALE[f.id] ?? 1) * frame.scale * (f.shrink ?? 1) * (WORLD.spriteScale ?? 1);
    f.drawnH = drawH; // the height this frame was drawn at (tests check the size holds through a special)
    const drawW = drawH * (frame.sw / frame.sh);
    const drawX = f.x + f.w / 2 - drawW / 2;
    dy = f.y + f.h - drawH + WORLD.spriteDrop;
    let sx = frame.sx;
    let spinScale = 1;
    let bob = 0;
    // the spin only runs on a real spinKick strip (or Don Yeti's recordPlayer, Ronny's Tornado Eviction): a fighter with no such art shows its fallback frame whole
    if ((f.moveAnim === "spinKick" || f.moveAnim === "recordPlayer" || f.moveAnim === "ronnyTornado") && frame.key === f.moveAnim && f.attackKind !== "none" && f.moveTotal > 0) {
      // which strip frames show, as [wind-up, turn, landing, end]. Donny's default turns on frame 4 (1, 3, 6, 7); Buddy's turns on frame 6 (sheets.js)
      const [wind, turn, land, end] = frame.spinFrames ?? [1, 3, 6, 7];
      const prog = 1 - f.attackCooldown / f.moveTotal;
      if (prog < 0.12) {
        sx = frame.sw * wind;
      } else if (prog < 0.78) {
        sx = frame.sw * turn;
        const phase = (prog - 0.12) / 0.66 * Math.PI * 5;
        const wave = Math.cos(phase);
        spinScale = (wave < 0 ? -1 : 1) * Math.max(0.16, Math.abs(wave));
      } else {
        sx = frame.sw * (prog < 0.9 ? land : end);
      }
    } else {
      if (frame.key === "walk" || frame.key === "run") {
        bob = Math.abs(Math.sin((frame.idx + (frame.blend ?? 0)) / frame.frames * Math.PI * 2)) * 3;
      }
    }
    const tint = getTintCanvas();
    tint.width = Math.max(1, Math.ceil(drawW));
    tint.height = Math.max(1, Math.ceil(drawH));
    const tctx = tint.getContext("2d");
    tctx.save();
    // a turn is mirrored only when he turns to the right: the turn art starts facing right (J.E.D.'s profile turn and Phil's turn)
    if (frame.key === "turn" ? f.facing === 1 : f.facing === -1) {
      tctx.translate(tint.width, 0);
      tctx.scale(-1, 1);
    }
    tctx.drawImage(frame.img, sx, frame.sy, frame.sw, frame.sh, 0, 0, tint.width, tint.height);
    // (no crossfade into the next frame: blending two poses read as a ghost image)
    tctx.restore();
    if (frame.key === "rockItFuel") {
      drawZippoFlame(tctx, tint.width, tint.height, frame, f.facing);
    }
    // Format C: one texture painted over every frame he draws while digital (digitalEffect.js)
    if (isDigital(f)) {
      paintDigital(tctx, tint.width, tint.height, f.digitalT);
    }
    if (hitFlash) {
      tctx.globalCompositeOperation = "source-atop";
      tctx.fillStyle = "hsla(0,0%,100%,0.6)";
      tctx.fillRect(0, 0, tint.width, tint.height);
      tctx.globalCompositeOperation = "source-over";
    }
    const hpFrac = Math.max(0, Math.min(1, f.hp / Math.max(1, f.maxHp)));
    const overlayAlpha = Math.min(0.85, f.damageOverlay + (1 - hpFrac) * 0.35);
    if (overlayAlpha > 0.02) {
      drawDamageOverlay(tctx, 0, 0, tint.width, tint.height, overlayAlpha, f);
    }
    if (f.flashStage !== "none") {
      tctx.globalCompositeOperation = "source-atop";
      tctx.fillStyle = f.flashStage === "white" ? "hsla(0,0%,100%,0.85)" : "hsla(0,90%,55%,0.7)";
      tctx.fillRect(0, 0, tint.width, tint.height);
      tctx.globalCompositeOperation = "source-over";
    }
    if (f.inkTimer > 0) {
      // fresh print-shop ink, fading off over a few seconds
      tctx.globalCompositeOperation = "source-atop";
      tctx.fillStyle = `rgba(150,8,16,${Math.min(0.45, f.inkTimer / 200 * 0.6)})`;
      tctx.fillRect(0, tint.height * 0.15, tint.width, tint.height * 0.7);
      tctx.globalCompositeOperation = "source-over";
    }
    if (f.stitched > 0) {
      // Amber's pink thread wrapped round their ankles
      tctx.save();
      tctx.globalCompositeOperation = "source-atop";
      tctx.strokeStyle = `rgba(255,90,170,${Math.min(0.95, f.stitched / 40)})`;
      tctx.lineWidth = Math.max(2, tint.width * 0.025);
      for (let i = 0; i < 5; i++) {
        const yy = tint.height * (0.8 + i * 0.035);
        tctx.beginPath();
        tctx.moveTo(0, yy);
        tctx.lineTo(tint.width, yy + (i % 2 ? -1 : 1) * tint.height * 0.03);
        tctx.stroke();
      }
      tctx.restore();
    }
    if (f.gregInk > 0) {
      // Greg's black plastisol, wearing off
      tctx.globalCompositeOperation = "source-atop";
      tctx.fillStyle = `rgba(8,8,12,${Math.min(0.55, f.gregInk / 150 * 0.6)})`;
      tctx.fillRect(0, tint.height * 0.2, tint.width, tint.height * 0.6);
      tctx.globalCompositeOperation = "source-over";
    }
    if (f.id === "Bird" && !f.omOn) {
      drawMicCable(ctx, f, drawX, dy, drawW, drawH);
    }
    if (f.omCord) {
      // Open Mic: Bird's cord from his hand to the hanging victim's feet (openMic.js); the feet turn with the pose
      const th = (f.pose?.rot ?? 0) * Math.PI / 180;
      drawOpenMicCord(ctx, f.omCord.x, f.omCord.y, drawX + drawW / 2 - f.h * 0.6 * Math.sin(th), dy + drawH + f.h * 0.6 * (Math.cos(th) - 1));
    }
    if (f.snaredBy) {
      const o = f.snaredBy;
      const toward = o.x > f.x ? 1 : -1;
      drawThread(ctx, o.x + o.w / 2 + o.facing * o.w * 0.55, o.y + o.h * 0.62, f.x + f.w / 2 + toward * f.w * 0.9, f.y + f.h - 6);
    }
    // Don Yeti's Circle of Fifths: the glowing wheel behind him
    drawCircleOfFifths(ctx, f, drawH, dy);
    drawLevitateFx(ctx, f, drawH, dy);
    ctx.save();
    // idle breathing stretches the figure ±1.4%; a digital fighter holds still so his size never pulses
    const breathe = frame.key === "idle" && !isDigital(f) ? Math.sin(performance.now() / 380) * 0.014 : 0;
    ctx.translate(drawX + drawW / 2, dy + drawH - bob);
    if (f.pose && f.pose.rot) {
      // held by a grab: turn the hit pose about the middle of the body
      ctx.translate(0, -f.h * 0.6);
      ctx.rotate(f.pose.rot * Math.PI / 180);
      ctx.translate(0, f.h * 0.6);
    }
    if (frame.tilt) {
      // stand-in for missing lying-down art: tip the pose over backward onto the floor
      const t = frame.tilt / 90;
      ctx.translate(f.facing * drawH * 0.42 * t, -drawW * frame.tiltLift * t);
      ctx.rotate(-f.facing * frame.tilt * Math.PI / 180);
    }
    if (f.spinTurn) {
      // Zach's Ego Drain uppercut turns horizontally about the feet, like Ryu's or Ken's
      const turn = Math.cos(f.spinTurn);
      spinScale = (turn < 0 ? -1 : 1) * Math.max(0.16, Math.abs(turn));
    }
    ctx.scale(spinScale, 1 + breathe);
    if (f.meterFull) {
      const now = performance.now();
      ctx.shadowColor = Math.floor(now / 90) % 2 ? "hsl(26,100%,55%)" : "hsl(48,100%,60%)";
      ctx.shadowBlur = 16 + 6 * Math.sin(now / 110);
      ctx.drawImage(tint, -drawW / 2, -drawH);
      ctx.drawImage(tint, -drawW / 2, -drawH);
      ctx.shadowBlur = 0;
    }
    ctx.drawImage(tint, -drawW / 2, -drawH);
    ctx.restore();
    if (f.omWrap != null) {
      // Open Mic: the cord wrapped round their feet as Bird passed (openMic.js)
      drawOpenMicWrap(ctx, f, drawX, drawW, drawH, dy);
    }
    if (frame.key === "supermanPunch") {
      // the fist sits at ~82% across / 50% down the sprite cell; flip with facing
      const fistX = drawX + drawW * (f.facing === 1 ? 0.83 : 0.17);
      const fistY = dy + drawH * 0.6;
      // longer flame so it reads as his whole arm, plus a jet over the back foot (cut off in the art)
      drawFistFlame(ctx, fistX, fistY, drawH * 0.07, f.facing, 2.3);
      const footX = drawX + drawW * (f.facing === 1 ? 0.34 : 0.66);
      const footY = dy + drawH * 0.88;
      drawFistFlame(ctx, footX, footY, drawH * 0.06, f.facing, 1.5);
    }
    if (f.healCharge > 0 || f.healFlash > 0) {
      drawHealAura(ctx, drawX + drawW / 2, dy + drawH * 0.6, drawH, f);
    }
    if (f.hypnoT > 0) {
      drawHypnoHearts(ctx, f, drawX, dy, drawW, drawH);
    }
    if (f.iceT > 0) {
      // Rubik's ice covers the frozen figure; its green-cut window lets the figure show through
      drawIceBlock(ctx, f, drawX, dy, drawW, drawH);
    }
  } else {
    ctx.fillStyle = hitFlash ? "hsl(0, 0%, 100%)" : invulnFlash ? "hsl(200, 90%, 75%)" : f.color;
    roundedRect(ctx, f.x, f.y, f.w, f.h, 14);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "hsl(0, 0%, 8%)";
    roundedRect(ctx, f.x, f.y, f.w, f.h, 14);
    ctx.stroke();
    const faceY = f.y + 14;
    ctx.fillStyle = "hsl(45, 25%, 94%)";
    ctx.fillRect(f.x + 8, faceY, f.w - 16, 18);
    ctx.strokeRect(f.x + 8, faceY, f.w - 16, 18);
    ctx.fillStyle = "hsl(0, 0%, 8%)";
    const eyeOffset = f.facing === 1 ? 4 : -4;
    ctx.fillRect(f.x + 14 + eyeOffset, faceY + 6, 4, 4);
    ctx.fillRect(f.x + 24 + eyeOffset, faceY + 6, 4, 4);
    if (f.attackActive > 0) {
      const armX = f.facing === 1 ? f.x + f.w : f.x - 30;
      ctx.fillStyle = "hsl(52, 100%, 55%)";
      ctx.fillRect(armX, f.y + 28, 30, 14);
      ctx.strokeRect(armX, f.y + 28, 30, 14);
    }
  }
  ctx.restore();
  drawArrowUltHud(ctx, f);
  if (f.noLabel) {
    return; // victory screen: the speech bubble replaces the name tag
  }
  // labels sit a fixed distance above the feet, so every fighter's tag lines up
  // now that all bodies are the same height (sprite cells have uneven headroom)
  const spriteTop = frame ? f.y + f.h - 120 : f.y;
  const labelBottom = Math.max(30, spriteTop - 6);
  const nameRowY = labelBottom - 22;
  const dmgRowY = labelBottom;
  ctx.save();
  ctx.font = "bold 14px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "hsl(0, 0%, 8%)";
  ctx.fillRect(f.x + f.w / 2 - 38, nameRowY, 76, 22);
  ctx.fillStyle = f.color;
  ctx.fillText((f.displayName ?? f.id).toUpperCase(), f.x + f.w / 2, nameRowY + 16);
  ctx.fillStyle = "hsl(0, 0%, 8%)";
  ctx.fillRect(f.x + f.w / 2 - 28, dmgRowY, 56, 14);
  ctx.fillStyle = damageColor(f.damage);
  ctx.font = "bold 13px Bangers, Impact, sans-serif";
  ctx.fillText(`${Math.floor(f.damage)}%`, f.x + f.w / 2, dmgRowY + 11);
  ctx.restore();
}

function damageColor(d) {
  return d < 30 ? "hsl(90, 80%, 65%)" : d < 70 ? "hsl(52, 100%, 60%)" : d < 120 ? "hsl(20, 100%, 60%)" : "hsl(0, 95%, 60%)";
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawDamageOverlay(ctx, dx, dy, dw, dh, alpha, f) {
  let seed = 0;
  for (const c of f.id) {
    seed = seed * 31 + c.charCodeAt(0) >>> 0;
  }
  const rand = () => {
    seed = seed * 1664525 + 1013904223 >>> 0;
    return (seed & 16777215) / 16777215;
  };
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const smudges = Math.floor(3 + alpha * 6);
  ctx.fillStyle = `hsla(25, 30%, 18%, ${0.35 * alpha})`;
  for (let i = 0; i < smudges; i++) {
    const x = dx + rand() * dw;
    const y = dy + rand() * dh;
    const w = 6 + rand() * 14;
    const h = 4 + rand() * 10;
    ctx.fillRect(x, y, w, h);
  }
  ctx.strokeStyle = `hsla(0, 0%, 10%, ${0.55 * alpha})`;
  ctx.lineWidth = 1.2;
  const scratches = Math.floor(2 + alpha * 8);
  for (let i = 0; i < scratches; i++) {
    const x = dx + rand() * dw;
    const y = dy + dh * 0.2 + rand() * dh * 0.7;
    const len = 6 + rand() * 18;
    const ang = (rand() - 0.5) * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  if (alpha > 0.35) {
    const drops = Math.floor((alpha - 0.35) * 14);
    ctx.fillStyle = `hsla(0, 80%, 40%, ${0.85 * alpha})`;
    for (let i = 0; i < drops; i++) {
      const x = dx + rand() * dw;
      const y = dy + dh * 0.15 + rand() * dh * 0.55;
      const r = 1 + rand() * 1.8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// → → (two forward presses, a rising edge each, within the last 16 ticks): a forward tap, a release, and a forward again.
// A forward held straight through counts once, so walking forward is not a double.
function hasDoubleForward(f, bit = 2) {
  const hist = f.dirHist;
  let presses = 0;
  for (let i = Math.max(1, hist.length - 16); i < hist.length; i++) {
    if ((hist[i] & bit) && !(hist[i - 1] & bit)) {
      presses++;
    }
  }
  return presses >= 2;
}

// Rhythm Breaker's motion (↓ ↓ → ↘ ↓ ↙ ←): down, forward, down, then back, in order within the last 24 frames of direction history
function hasRhythm(f) {
  const steps = [1, 2, 1, 4];
  let k = 0;
  for (const h of f.dirHist) {
    if (k < steps.length && (h & steps[k])) {
      k++;
    }
  }
  return k === steps.length;
}

function hasQcf(f, bit = 2) {
  const hist = f.dirHist;
  let downAt = -1;
  for (let i = 0; i < hist.length; i++) {
    if (hist[i] & 1) {
      downAt = i;
      break;
    }
  }
  if (downAt < 0) {
    return false;
  }
  for (let i = hist.length - 1; i > downAt && i >= hist.length - 8; i--) {
    if (hist[i] & bit) {
      return true;
    }
  }
  return false;
}

// Flaming, crackling energy fist (Hew's Superman punch). size ~ fist radius in stage pixels.
// Bird's mic cable: from behind his hip down to the floor and off the edge of the stage he started on
function drawMicCable(ctx, f, drawX, dy, drawW, drawH) {
  if (f.onGround) {
    f.cableFloor = f.y + f.h;
  }
  const floorY = f.cableFloor ?? f.y + f.h;
  f.cableSide = f.cableSide ?? (f.facing === 1 ? -1 : 1);
  const cx = drawX + drawW / 2;
  const sx = cx - f.facing * drawW * 0.16;
  const sy = dy + drawH * 0.8;
  const back = f.cableSide;
  const touch = cx + back * Math.max(40, drawW * 0.45);
  const edge = back < 0 ? -600 : WORLD.w + 600;
  const t = performance.now() / 1000;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [w, col] of [[4.5, "hsl(0,0%,4%)"], [1.5, "hsla(0,0%,45%,0.7)"]]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + back * 18, floorY - 2, touch, floorY - 2);
    // a little slack lying on the floor
    const mid = (touch + edge) / 2;
    ctx.bezierCurveTo(touch + back * 60, floorY - 2 + Math.sin(t * 1.3) * 1.5, mid, floorY - 1, edge, floorY - 1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHealAura(ctx, cx, cy, h, f) {
  const t = performance.now() / 1000;
  ctx.save();
  if (f.healCharge > 0) {
    const p = Math.min(1, f.healCharge);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 12; i++) {
      const rise = (t * 0.9 + i / 12) % 1;
      const ax = Math.sin(i * 2.4 + t) * h * 0.2;
      ctx.fillStyle = `hsla(130,100%,60%,${(0.15 + 0.6 * p) * (1 - rise)})`;
      ctx.beginPath();
      ctx.arc(cx + ax, cy + h * 0.3 - rise * h * 0.75, 2.5 + 3 * p, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    const ry = cy - h * 0.62;
    ctx.lineWidth = 6;
    ctx.strokeStyle = "hsla(0,0%,0%,0.6)";
    ctx.beginPath();
    ctx.arc(cx, ry, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "hsl(130,100%,55%)";
    ctx.beginPath();
    ctx.arc(cx, ry, 13, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
    ctx.stroke();
  }
  if (f.healFlash > 0) {
    const k = f.healFlash / 30;
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `hsla(130,100%,60%,${0.4 * k})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, h * 0.3 * (1.5 - 0.5 * k), h * 0.5 * (1.5 - 0.5 * k), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFistFlame(ctx, x, y, size, facing, stretch = 1) {
  const t = performance.now() / 1000;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  // trailing flame tongues streaming back behind the fist
  for (let i = 0; i < 7; i++) {
    const phase = t * 9 + i * 1.7;
    const len = size * (1.4 + 0.6 * Math.sin(phase) + i * 0.12) * stretch;
    const wob = Math.sin(phase * 1.3) * size * 0.25;
    const bx = x - facing * len;
    const by = y + (i - 3) * size * 0.12 + wob;
    const g = ctx.createLinearGradient(x, y, bx, by);
    g.addColorStop(0, "hsla(50,100%,70%,0.85)");
    g.addColorStop(0.45, "hsla(28,100%,55%,0.55)");
    g.addColorStop(1, "hsla(85,100%,55%,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - size * 0.45);
    ctx.quadraticCurveTo(x - facing * len * 0.5, by - size * 0.4, bx, by);
    ctx.quadraticCurveTo(x - facing * len * 0.5, by + size * 0.4, x, y + size * 0.45);
    ctx.closePath();
    ctx.fill();
  }
  // energy halo in Hew's acid green
  const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 1.7);
  halo.addColorStop(0, "hsla(85,100%,75%,0.6)");
  halo.addColorStop(0.5, "hsla(85,100%,55%,0.3)");
  halo.addColorStop(1, "hsla(85,100%,50%,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, size * 1.7, 0, Math.PI * 2);
  ctx.fill();
  // white-hot core covers the hand
  const flick = 1 + 0.12 * Math.sin(t * 31);
  const core = ctx.createRadialGradient(x, y, 0, x, y, size * flick);
  core.addColorStop(0, "hsla(60,100%,97%,1)");
  core.addColorStop(0.55, "hsla(48,100%,65%,0.95)");
  core.addColorStop(1, "hsla(25,100%,55%,0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, size * flick, 0, Math.PI * 2);
  ctx.fill();
  // a few sparks
  for (let i = 0; i < 5; i++) {
    const a = t * 7 + i * 1.26;
    const r = size * (1.2 + (i % 3) * 0.4);
    ctx.fillStyle = "hsla(55,100%,80%,0.9)";
    ctx.fillRect(x + Math.cos(a) * r - facing * size * 0.4, y + Math.sin(a) * r, 2.5, 2.5);
  }
  ctx.restore();
}
