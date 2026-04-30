// Lightweight pub/sub for game events so fx, sfx, shake, hitstop can subscribe.

export type HitWeight = "jab" | "heavy" | "special" | "super" | "ko";

export interface HitEvent {
  x: number;
  y: number;
  weight: HitWeight;
}

type Handlers = {
  hit: ((e: HitEvent) => void)[];
  jump: (() => void)[];
  land: (() => void)[];
  tag: (() => void)[];
  meterFull: (() => void)[];
};

const handlers: Handlers = { hit: [], jump: [], land: [], tag: [], meterFull: [] };

export function onHit(fn: (e: HitEvent) => void) { handlers.hit.push(fn); }
export function onJump(fn: () => void) { handlers.jump.push(fn); }
export function onLand(fn: () => void) { handlers.land.push(fn); }
export function onTag(fn: () => void) { handlers.tag.push(fn); }
export function onMeterFull(fn: () => void) { handlers.meterFull.push(fn); }

export function emitHit(e: HitEvent) { for (const h of handlers.hit) h(e); }
export function emitJump() { for (const h of handlers.jump) h(); }
export function emitLand() { for (const h of handlers.land) h(); }
export function emitTag() { for (const h of handlers.tag) h(); }
export function emitMeterFull() { for (const h of handlers.meterFull) h(); }

export function clearAllHandlers() {
  handlers.hit.length = 0;
  handlers.jump.length = 0;
  handlers.land.length = 0;
  handlers.tag.length = 0;
  handlers.meterFull.length = 0;
}