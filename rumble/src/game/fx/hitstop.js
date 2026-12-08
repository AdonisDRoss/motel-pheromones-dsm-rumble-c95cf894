

let remainingMs = 0;

export function freeze(ms) {
  if (ms > remainingMs) {
    remainingMs = ms;
  }
}

export function consumeHitstop(dtMs) {
  return remainingMs <= 0 ? false : (remainingMs = Math.max(0, remainingMs - dtMs), true);
}

export function resetHitstop() {
  remainingMs = 0;
}
