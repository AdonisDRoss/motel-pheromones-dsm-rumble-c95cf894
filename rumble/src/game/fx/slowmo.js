// Real-time slow motion for Phil's Arrow Retreat aim (arrowUlt.js). GameCanvas scales the time it feeds the fixed-step
// loop by slowmoScale() while slowmoLeft() is above zero, and counts that real time down with slowmoTick().
// It is separate from the KO slow motion (timeScale in GameCanvas) and multiplies with it. The pause screen stops the
// loop before slowmoTick runs, so the clock holds still while paused.
let leftMs = 0;
let scale = 1;

export function slowmoStart(ms, factor) {
  leftMs = ms;
  scale = factor;
}

export function slowmoStop() {
  leftMs = 0;
  scale = 1;
}

export function slowmoLeft() {
  return leftMs;
}

export function slowmoScale() {
  return leftMs > 0 ? scale : 1;
}

export function slowmoTick(realMs) {
  if (leftMs > 0) {
    leftMs = Math.max(0, leftMs - realMs);
  }
}
