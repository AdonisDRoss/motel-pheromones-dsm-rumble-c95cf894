import { Fighter } from "../types";
import { AnimKey, FIGHTER_ANIMS, AnimDef } from "./manifest";
import { getImage, loadImage } from "./loader";

// Per-fighter animation runtime state, keyed by fighter object identity.
interface AnimState {
  key: AnimKey;
  frame: number;     // current frame index
  ticks: number;     // ticks spent on this frame
  done: boolean;
}

const states = new WeakMap<Fighter, AnimState>();

function pickAnim(f: Fighter): AnimKey {
  if (f.hitstun > 0) return "hurt";
  if (!f.onGround) return "jump";
  if (Math.abs(f.vx) > 0.6) return "walk";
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
    // Lazy-load strip on first request.
    if (!getImage(def.url)) loadImage(def.url).catch(() => {});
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
  img: HTMLImageElement;
  sx: number; sy: number; sw: number; sh: number;
}

export function getSpriteFrame(f: Fighter): SpriteFrame | null {
  const s = states.get(f);
  if (!s) return null;
  const def = getDef(f, s.key);
  if (!def) return null;
  const img = getImage(def.url);
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  const sw = Math.floor(img.naturalWidth / def.frames);
  const sh = img.naturalHeight;
  return { img, sx: sw * s.frame, sy: 0, sw, sh };
}

export function preloadFighter(id: Fighter["id"]): Promise<void> {
  const set = FIGHTER_ANIMS[id];
  if (!set) return Promise.resolve();
  return Promise.all(
    Object.values(set).map((d) => (d ? loadImage(d.url).catch(() => null) : null)),
  ).then(() => {});
}