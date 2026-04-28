let remainingMs = 0;

export function freeze(ms: number) {
  if (ms > remainingMs) remainingMs = ms;
}

/** Consume up to dtMs from the freeze budget. Returns true if sim should be skipped this tick. */
export function consumeHitstop(dtMs: number): boolean {
  if (remainingMs <= 0) return false;
  remainingMs = Math.max(0, remainingMs - dtMs);
  return true;
}

export function isFrozen(): boolean {
  return remainingMs > 0;
}

export function resetHitstop() {
  remainingMs = 0;
}