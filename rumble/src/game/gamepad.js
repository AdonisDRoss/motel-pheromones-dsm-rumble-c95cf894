// Game controller support. Each connected pad is turned into the same key presses the
// keyboard makes, so fights, menus and the pause screen all work without separate code.
//   pad 1 -> P1 keys (WASD, F G R T, Q, H)   pad 2 -> P2 keys (arrows, J K U I, O, L)
// Standard layout (Xbox / PlayStation / Switch Pro in "standard" mapping):
//   bottom face = A (jab)   right face = B (special)   left face = X (kick)   top face = Y (grab)
//   LB / LT = L (ultimate)  RB / RT = R (tag)          Start = pause (Enter in menus)
//   d-pad or left stick = move

const LAYOUTS = [
  { up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD", a: "KeyF", b: "KeyG", x: "KeyR", y: "KeyT", l: "KeyQ", r: "KeyH" },
  { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", a: "KeyJ", b: "KeyK", x: "KeyU", y: "KeyI", l: "KeyO", r: "KeyL" },
];
const DEAD = 0.5;

const held = [new Set(), new Set()];
const listeners = new Set();
let connected = false;
let running = false;

function send(type, code) {
  window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));
}

function inFight() {
  const ph = window.__mpr?.phase;
  return ph === "play" || ph === "intro" || ph === "ko";
}

function setConnected(v) {
  if (v !== connected) {
    connected = v;
    listeners.forEach((fn) => fn(v));
  }
}

function readPad(gp, map) {
  const b = (i) => !!gp.buttons[i]?.pressed;
  const ax = gp.axes[0] ?? 0;
  const ay = gp.axes[1] ?? 0;
  const want = new Set();
  if (b(12) || ay < -DEAD) want.add(map.up);
  if (b(13) || ay > DEAD) want.add(map.down);
  if (b(14) || ax < -DEAD) want.add(map.left);
  if (b(15) || ax > DEAD) want.add(map.right);
  if (b(0)) want.add(map.a);
  if (b(1)) want.add(map.b);
  if (b(2)) want.add(map.x);
  if (b(3)) want.add(map.y);
  if (b(4) || b(6)) want.add(map.l);
  if (b(5) || b(7)) want.add(map.r);
  // Start pauses during a fight and confirms everywhere else (skips replays too)
  if (b(9)) want.add(inFight() ? "Escape" : "Enter");
  // Back / Select backs out of menus
  if (b(8) && !inFight()) want.add("Escape");
  return want;
}

function poll() {
  const pads = (navigator.getGamepads?.() ?? []).filter((p) => p && p.connected);
  setConnected(pads.length > 0);
  for (let i = 0; i < 2; i++) {
    const gp = pads[i];
    const want = gp ? readPad(gp, LAYOUTS[i]) : new Set();
    for (const code of held[i]) {
      if (!want.has(code)) {
        send("keyup", code);
      }
    }
    for (const code of want) {
      if (!held[i].has(code)) {
        send("keydown", code);
      }
    }
    held[i] = want;
  }
  requestAnimationFrame(poll);
}

export function startGamepads() {
  if (running || typeof window === "undefined" || !navigator.getGamepads) {
    return;
  }
  running = true;
  window.addEventListener("gamepadconnected", () => setConnected(true));
  window.addEventListener("gamepaddisconnected", () => {
    const any = (navigator.getGamepads?.() ?? []).some((p) => p && p.connected);
    setConnected(any);
  });
  requestAnimationFrame(poll);
}

export const isGamepadConnected = () => connected;

export function onGamepadChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
