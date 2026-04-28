/**
 * Global runtime debug flag for the game.
 *
 * Off by default everywhere. Toggled by:
 *   - pressing F3 while focused on the page
 *   - setting `window.__GAME_DEBUG = true` in DevTools (read on next frame)
 *
 * When ON, the canvas overlays hit/hurtboxes and AI state, and the touch
 * gamepad reveals its diagnostic readout. When OFF, gameplay renders clean.
 */
let _debug = false;

const subs = new Set<(v: boolean) => void>();

export function isDebug(): boolean {
  if (typeof window !== "undefined" && (window as any).__GAME_DEBUG === true) return true;
  return _debug;
}

export function setDebug(v: boolean) {
  if (_debug === v) return;
  _debug = v;
  if (typeof window !== "undefined") (window as any).__GAME_DEBUG = v;
  for (const s of subs) s(v);
}

export function toggleDebug() {
  setDebug(!isDebug());
}

export function onDebugChange(cb: (v: boolean) => void): () => void {
  subs.add(cb);
  return () => subs.delete(cb);
}

/** Install the F3 keyboard toggle. Returns a teardown fn. */
export function attachDebugHotkey(): () => void {
  if (typeof window === "undefined") return () => {};
  const onKey = (e: KeyboardEvent) => {
    if (e.code === "F3") {
      e.preventDefault();
      toggleDebug();
    }
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}