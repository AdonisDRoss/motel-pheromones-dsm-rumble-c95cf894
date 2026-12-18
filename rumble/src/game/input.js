

export const P1_KEYS = { left: "KeyA", right: "KeyD", up: "KeyW", down: "KeyS", attack: "KeyF", light: "KeyF", heavy: "KeyG", kick: "KeyR", grab: "KeyT", tag: "KeyH", superMove: "KeyG", special: "KeyQ" };

export const P2_KEYS = { left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown", attack: "KeyJ", light: "KeyJ", heavy: "KeyK", kick: "KeyU", grab: "KeyI", tag: "KeyL", superMove: "KeyK", special: "KeyO" };

export function makeInputState() {
  return { left: false, right: false, up: false, down: false, attack: false, upPressed: false, attackPressed: false, tagPressed: false, superPressed: false, lightPressed: false, heavyPressed: false, kickPressed: false, grabPressed: false, grabHeld: false, kickHeld: false, grabCarryPressed: false, grabThrowPressed: false, specialPressed: false, groovePressed: false };
}

export const InputManager = class {
  held = /* @__PURE__ */ new Set();
  justPressed = /* @__PURE__ */ new Set();
  constructor() {
    this.onDown = this.onDown.bind(this);
    this.onUp = this.onUp.bind(this);
    this.onBlur = this.onBlur.bind(this);
  }
  attach() {
    window.addEventListener("keydown", this.onDown);
    window.addEventListener("keyup", this.onUp);
    window.addEventListener("blur", this.onBlur);
  }
  detach() {
    window.removeEventListener("keydown", this.onDown);
    window.removeEventListener("keyup", this.onUp);
    window.removeEventListener("blur", this.onBlur);
  }
  // the window lost focus (alt-tab, another app, a dialog): the keyup for a key still held never reaches the game,
  // so nothing may stay held. Keys pressed again after focus returns register as new presses.
  onBlur() {
    this.held.clear();
    this.justPressed.clear();
  }
  onDown(e) {
    if (e.code === "ArrowUp" || e.code === "ArrowDown" || e.code === "ArrowLeft" || e.code === "ArrowRight" || e.code === "Space") {
      e.preventDefault();
    }
    if (!this.held.has(e.code)) {
      this.justPressed.add(e.code);
    }
    this.held.add(e.code);
  }
  onUp(e) {
    this.held.delete(e.code);
  }
  press(code) {
    if (!this.held.has(code)) {
      this.justPressed.add(code);
    }
    this.held.add(code);
  }
  release(code) {
    this.held.delete(code);
  }
  read(keys, into) {
    into.left = this.held.has(keys.left) || this.justPressed.has(keys.left); // a quick tap still counts this frame
    into.right = this.held.has(keys.right) || this.justPressed.has(keys.right);
    into.up = this.held.has(keys.up);
    into.down = this.held.has(keys.down);
    into.attack = this.held.has(keys.attack);
    into.upPressed = this.justPressed.has(keys.up);
    into.attackPressed = this.justPressed.has(keys.attack);
    into.tagPressed = this.justPressed.has(keys.tag);
    into.superPressed = this.justPressed.has(keys.superMove);
    into.lightPressed = this.justPressed.has(keys.light);
    into.heavyPressed = this.justPressed.has(keys.heavy);
    into.kickPressed = this.justPressed.has(keys.kick);
    into.grabPressed = this.justPressed.has(keys.grab);
    into.grabHeld = this.held.has(keys.grab);
    into.kickHeld = this.held.has(keys.kick);
    into.grabCarryPressed = this.justPressed.has(keys.grab) && this.held.has(keys.heavy) || this.justPressed.has(keys.heavy) && this.held.has(keys.grab);
    into.grabThrowPressed = this.justPressed.has(keys.grab) && this.held.has(keys.kick) || this.justPressed.has(keys.kick) && this.held.has(keys.grab);
    into.specialPressed = this.justPressed.has(keys.special);
    into.specialHeld = this.held.has(keys.special);
    // pressed and let go within one frame: still a tap
    into.specialTap = this.justPressed.has(keys.special) && !this.held.has(keys.special);
    const allFour = this.held.has(keys.light) && this.held.has(keys.heavy) && this.held.has(keys.kick) && this.held.has(keys.grab);
    const anyNew = this.justPressed.has(keys.light) || this.justPressed.has(keys.heavy) || this.justPressed.has(keys.kick) || this.justPressed.has(keys.grab);
    into.groovePressed = allFour && anyNew;
  }
  endFrame() {
    this.justPressed.clear();
  }
};
