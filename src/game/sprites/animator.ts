import { Fighter, WALK_MAX } from "../types";
import { AnimKey, FIGHTER_ANIMS, AnimDef } from "./manifest";
import { getKeyedSprite, loadKeyedSprite } from "./loader";

// Per-fighter animation runtime state, keyed by fighter object identity.
interface AnimState {
  key: AnimKey;
  frame: number;     // current frame index
  ticks: number;     // ticks spent on this frame
  done: boolean;
}

const states = new WeakMap<Fighter, AnimState>();

/**
 * Decide which animation slot a fighter should be playing this tick.
 *
 * Priority is roughly: KO/knockdown → tag-in/out → reactions (hit/hurt) →
 * special poses (taunt/block) → airborne (kick / attack / rise / fall /
 * land) → grounded actions (heavy / kick / sweep / light-combo / dash) →
 * locomotion (run/walk/idle).
 *
 * Every new key is OPTIONAL — `getDef` falls back to `idle` if the fighter
 * doesn't have a strip for that key, so older fighters (Bird/Amber/Donny/
 * Stan Lee) keep working unchanged.
 */
function pickAnim(f: Fighter): AnimKey {
  // KO: dedicated knockdown pose if available.
  if (f.ko) return "knockdown";

  // Tag-out: outgoing fighter during a swap. Highest priority over jump
  // because the swap launches them into the air.
  if (f.tagOutTimer > 0) return "tagOut";
  // Tag-in: incoming fighter rushing onto the stage.
  if (f.tagRush > 0) return "tagIn";

  // Hit reactions: pick light vs heavy by stun length (heavy attacks deal
  // longer hitstun in fighter.ts: heavy ~22f, kick ~16f, light ~10f).
  if (f.hitstun > 0) {
    return f.hitstun > 14 ? "hitHeavy" : "hitLight";
  }

  // Taunt: alternate strip if the groove FX flag is hot when taunt began.
  if (f.tauntTimer > 0) {
    return f.grooveActive > 0 ? "tauntB" : "taunt";
  }

  // Airborne states: order = explicit attack → rise → fall.
  if (!f.onGround) {
    if (f.attackKind === "kick") return "jumpKick";
    if (f.attackKind === "light" || f.attackKind === "heavy") return "jumpAttack";
    if (f.vy < -2) return "jumpStart";
    return "jumpAir";
  }

  // Just landed — play the recovery pose for a few frames.
  if (f.landTimer > 0) return "jumpLand";

  // Grounded reactions / poses.
  if (f.blocking) return "block";

  // Active attacks on the ground.
  if (f.attackKind === "heavy") return "heavyAttack";
  if (f.attackKind === "kick") {
    // A kick during an active dash reads as a slide / sweep visually.
    return f.dashTimer > 0 ? "sweep" : "kick";
  }
  if (f.attackKind === "light") {
    if (f.lightChain >= 3) return "lightAttack3";
    if (f.lightChain === 2) return "lightAttack2";
    return "lightAttack";
  }

  // Movement: dash > run > walk > idle.
  if (f.dashTimer > 0) return "dash";
  const speed = Math.abs(f.vx);
  if (speed > WALK_MAX * 0.85) return "run";
  if (speed > 0.6) return "walk";
  return "idle";
}

function getDef(f: Fighter, key: AnimKey): AnimDef | null {
  const set = FIGHTER_ANIMS[f.id];
  if (!set) return null;
  return set[key] ?? set.idle ?? null;
}

export function tickAnimator(f: Fighter) {
  const desired = pickAnim(f);
  let s = states.get(f);
  const def = getDef(f, desired) ?? getDef(f, "idle");
  if (!def) return;
  if (!s || s.key !== desired) {
    s = { key: desired, frame: 0, ticks: 0, done: false };
    states.set(f, s);
    // Lazy-load + key out the white background on first request.
    if (!getKeyedSprite(def.url)) loadKeyedSprite(def.url).catch(() => {});
    return;
  }
  s.ticks++;
  if (s.ticks >= def.dur) {
    s.ticks = 0;
    if (s.frame + 1 >= def.frames) {
      if (def.loop) s.frame = 0;
      else s.done = true;
    } else {
      s.frame++;
    }
  }
}

export interface SpriteFrame {
  img: CanvasImageSource;
  sx: number; sy: number; sw: number; sh: number;
}

export function getSpriteFrame(f: Fighter): SpriteFrame | null {
  const s = states.get(f);
  if (!s) return null;
  const def = getDef(f, s.key);
  if (!def) return null;
  const c = getKeyedSprite(def.url);
  if (!c || c.width === 0) return null;
  const sw = Math.floor(c.width / def.frames);
  const sh = c.height;
  const img: CanvasImageSource = c;
  return { img, sx: sw * s.frame, sy: 0, sw, sh };
}

export function preloadFighter(id: Fighter["id"]): Promise<void> {
  const set = FIGHTER_ANIMS[id];
  if (!set) return Promise.resolve();
  return Promise.all(
    Object.values(set).map((d) => (d ? loadKeyedSprite(d.url).catch(() => null) : null)),
  ).then(() => {});
}