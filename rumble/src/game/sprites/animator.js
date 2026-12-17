import { ANIM_FALLBACK } from "../moves";
import { getKeyedSprite, loadKeyedSprite } from "./loader";
import { FIGHTER_ANIMS } from "./manifest";
import { WALK_MAX } from "../types";
import { hasProjectile } from "../projectiles";
import { arrowUltAnim } from "../arrowUlt";

const states = /* @__PURE__ */ new WeakMap();

// KO replay support: copy / restore a fighter's animation playhead
export const getAnimState = (f) => {
  const s = states.get(f);
  return s ? { ...s } : null;
};

export const setAnimState = (f, s) => {
  if (s) {
    states.set(f, { ...s });
  }
};

// fighters with an extra taunt pose: it plays in the second half of their versus-intro taunt (VersusIntro sets tauntLen), after the usual taunt
const TAUNT_EXTRA = { Zach: "dingDingTaunt", Halvorsen: "hatOffTaunt", Ronny: "ronnyTaunt" };

function pickAnim(f) {
  if (f.ko) {
    return f.onGround ? "down" : "knockdown";
  }
  // held in a grab: the carrier's pose table picks the sheet
  if (f.pose) {
    return f.pose.anim;
  }
  // knocked to their knees by Southern Draw's scream (southernDraw.js): they stay kneeling through the solo, until the last bolt launches them
  if (f.kneelT > 0) {
    return "crouchIdle";
  }
  // knocked flat by a slam or throw: falling, lying there, then getting up
  if (f.floorTimer > 0) {
    return f.onGround ? f.floorTimer < 16 ? "getUp" : "down" : "knockdown";
  }
  if (f.victoryPose) {
    return "victory";
  }
  if (f.tagOutTimer > 0) {
    return "tagOut";
  }
  if (f.tagRush > 0) {
    return "tagIn";
  }
  if (f.hitstun > 0) {
    return f.hitstun > 14 ? "hitHeavy" : "hitLight";
  }
  // Phil's Arrow Retreat (arrowUlt.js): back dash, bow lock-in, aim and fire
  if (f.arrowUlt) {
    return arrowUltAnim(f);
  }
  if (f.tauntTimer > 0) {
    const extra = TAUNT_EXTRA[f.id];
    if (extra && f.tauntLen && f.tauntTimer <= f.tauntLen / 2) {
      return extra;
    }
    return f.grooveActive > 0 ? "tauntB" : "taunt";
  }
  // holding someone after a carry grab (Y / forward + Y)
  if (f.carrying) {
    return "carry";
  }
  if (f.attackKind !== "none" && f.moveAnim) {
    // Hew lets go of his guitar on release: empty hands for the follow-through
    if (f.moveAnim === "bassToss" && f.attackStartup <= 0) {
      return "tossEmpty";
    }
    if (f.attackKind === "light" && f.onGround && !f.crouching && !f.move?.press) {
      if (f.lightChain >= 3) {
        return "lightAttack3";
      }
      if (f.lightChain === 2) {
        return "lightAttack2";
      }
    }
    return f.moveAnim;
  }
  if (f.onGround && f.crouching && f.landTimer === 0) {
    return "crouchIdle";
  }
  if (!f.onGround && (f.moveAnim === "supermanPunch" || f.moveAnim === "risingKnee")) {
    return f.moveAnim;
  }
  if (!f.onGround) {
    return f.attackKind === "kick" ? "jumpKick" : f.attackKind === "light" && f.moveAnim === "jumpLight" ? "jumpLight" : f.attackKind === "light" || f.attackKind === "heavy" ? "jumpAttack" : f.vy < -2 ? "jumpStart" : "jumpAir";
  }
  if (f.landTimer > 0) {
    return "jumpLand";
  }
  if (f.blocking) {
    return "block";
  }
  if (f.attackKind === "heavy") {
    return "heavyAttack";
  }
  if (f.attackKind === "kick") {
    return f.dashTimer > 0 ? "sweep" : "kick";
  }
  if (f.attackKind === "light") {
    return f.lightChain >= 3 ? "lightAttack3" : f.lightChain === 2 ? "lightAttack2" : "lightAttack";
  }
  // a back dash (fighter.js backDashTimer) shows the fighter's backDash sheet, for a fighter who has one
  if (f.backDashTimer > 0 && FIGHTER_ANIMS[f.id]?.backDash) {
    return "backDash";
  }
  if (f.dashTimer > 0) {
    return "dash";
  }
  // a turn (fighter.js: turnTimer) shows his turn sheet, for a fighter who has one
  if (f.turnTimer > 0 && FIGHTER_ANIMS[f.id]?.turn) {
    return "turn";
  }
  const speed = Math.abs(f.vx);
  // normal forward walking (up to ~1.05x WALK_MAX) uses the walk cycle; run is for faster movement (tag rushes etc.)
  const still = speed > WALK_MAX * 1.15 ? "run" : speed > 0.6 ? "walk" : "idle";
  // standing around while his guitar is still flying: no guitar in his hands
  if (still === "idle" && f.id === "Hew" && hasProjectile(f, "bassToss")) {
    return "tossEmpty";
  }
  return still;
}

function getDef(f, key) {
  const set = FIGHTER_ANIMS[f.id];
  if (!set) {
    return null;
  }
  let k = key;
  for (; k && !set[k];) {
    k = ANIM_FALLBACK[k];
  }
  return (k ? set[k] : null) ?? set.idle ?? null;
}

// stand-to-crouch and crouch-to-stand: crouchEnter plays once as he drops, crouchExit once as he rises.
// Only a fighter who has the sheet gets it (getDef would fall back to idle, a standing pose);
// everyone else goes straight to crouchIdle as before. Holds are tracked by the playing sheet.
const lastDesired = new WeakMap();
const STANDING_ANIMS = ["idle", "walk", "run"];

function crouchTransition(f, desired) {
  if (f.pose) {
    return desired;
  }
  const set = FIGHTER_ANIMS[f.id];
  const cur = states.get(f);
  const prev = lastDesired.get(f);
  lastDesired.set(f, desired);
  if (desired === "crouchIdle") {
    // dropping from standing into the crouch (not after a crouch attack, which ends in crouch)
    const dropping = STANDING_ANIMS.includes(prev) || cur?.key === "crouchEnter" && !cur.done;
    return dropping && set?.crouchEnter ? "crouchEnter" : desired;
  }
  // rising out of the crouch into a standing pose; a hit or attack during the crouch keeps its own sheet
  const rising = prev === "crouchIdle" || cur?.key === "crouchExit" && !cur.done;
  if (rising && STANDING_ANIMS.includes(desired) && set?.crouchExit) {
    return "crouchExit";
  }
  return desired;
}

export function tickAnimator(f) {
  const desired = crouchTransition(f, pickAnim(f));
  let s = states.get(f);
  const def = getDef(f, desired) ?? getDef(f, "idle");
  if (!def) {
    return;
  }
  if (f.pose) {
    // a held pose shows one fixed frame of the victim's sheet
    s = { key: desired, frame: Math.min(f.pose.frame ?? 0, def.frames - 1), ticks: 0, done: false };
    states.set(f, s);
    if (!getKeyedSprite(def.url)) {
      loadKeyedSprite(def.url).catch(() => {
      });
    }
    return;
  }
  if (!s || s.key !== desired) {
    s = { key: desired, frame: 0, ticks: 0, done: false };
    states.set(f, s);
    if (!getKeyedSprite(def.url)) {
      loadKeyedSprite(def.url).catch(() => {
      });
    }
    return;
  }
  s.ticks++;
  // the carry walk only steps while the carrier is actually moving
  if (desired === "carry" && Math.abs(f.vx) < 0.3) {
    s.ticks = 0;
    return;
  }
  const ticksPer = f.attackKind !== "none" && f.moveTotal > 0 ? Math.max(2, Math.round(f.moveTotal / def.frames)) : def.dur;
  if (s.ticks >= ticksPer) {
    s.ticks = 0;
    if (s.frame + 1 >= def.frames) {
      if (def.loop) {
        s.frame = 0;
      } else {
        s.done = true;
      }
    } else {
      s.frame++;
    }
  }
}

export function getSpriteFrame(f) {
  const s = states.get(f);
  if (!s) {
    return null;
  }
  let def = getDef(f, s.key);
  if (!def) {
    return null;
  }
  let img = getKeyedSprite(def.url);
  let frame = s.frame;
  let key = s.key;
  // the aim sheet shows the frame the player is aiming with (0 low, 1 mid, 2 high), not the playhead
  if (f.arrowUlt?.phase === "aim" && key === "ultAim") {
    frame = f.arrowUlt.aim;
  }
  if (!img || img.width === 0) {
    const idleDef = getDef(f, "idle");
    if (!idleDef) {
      return null;
    }
    const idleImg = getKeyedSprite(idleDef.url);
    if (!idleImg || idleImg.width === 0) {
      return null;
    }
    def = idleDef;
    img = idleImg;
    frame = 0;
    key = "idle";
    loadKeyedSprite(getDef(f, s.key).url).catch(() => {
    });
  }
  const sw = Math.floor(img.width / def.frames);
  const sh = img.height;
  // scale: per-strip size correction so every animation draws the fighter at the same body size.
  // frameScale (optional, per frame) trims single frames that were cut taller than the rest of their strip (Hew's getUp, Donny's sweep)
  const out = { img, sx: sw * frame, sy: 0, sw, sh, idx: frame, frames: def.frames, key, scale: (def.scale ?? 1) * (def.frameScale?.[frame] ?? 1), tilt: def.tilt ?? 0, tiltLift: def.tiltLift ?? 0.15, spinFrames: def.spinFrames };
  if ((key === "walk" || key === "run") && def.loop && def.frames > 1) {
    out.nsx = sw * ((frame + 1) % def.frames);
    out.blend = Math.min(1, s.ticks / Math.max(1, def.dur));
  }
  return out;
}

export function preloadFighter(id) {
  const set = FIGHTER_ANIMS[id];
  return set ? Promise.all(Object.values(set).map((d) => d ? loadKeyedSprite(d.url).catch(() => null) : null)).then(() => {
  }) : Promise.resolve();
}
