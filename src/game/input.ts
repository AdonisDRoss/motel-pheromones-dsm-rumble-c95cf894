import { InputState } from "./types";

export interface PlayerKeyMap {
  left: string;
  right: string;
  up: string;
  down: string;
  attack: string;       // legacy alias for "light" — kept so existing AI/hint code works
  light: string;        // A
  heavy: string;        // B
  kick: string;         // X
  grab: string;         // Y
  tag: string;
  superMove: string;
}

export const P1_KEYS: PlayerKeyMap = {
  left: "KeyA",
  right: "KeyD",
  up: "KeyW",
  down: "KeyS",
  attack: "KeyF",
  light: "KeyF",
  heavy: "KeyG",
  kick: "KeyR",
  grab: "KeyT",
  tag: "KeyH",
  superMove: "KeyG",
};

export const P2_KEYS: PlayerKeyMap = {
  left: "ArrowLeft",
  right: "ArrowRight",
  up: "ArrowUp",
  down: "ArrowDown",
  attack: "KeyJ",
  light: "KeyJ",
  heavy: "KeyK",
  kick: "KeyU",
  grab: "KeyI",
  tag: "KeyL",
  superMove: "KeyK",
};

export function makeInputState(): InputState {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    attack: false,
    upPressed: false,
    attackPressed: false,
    tagPressed: false,
    superPressed: false,
    lightPressed: false,
    heavyPressed: false,
    kickPressed: false,
    grabPressed: false,
    grabHeld: false,
    specialPressed: false,
    groovePressed: false,
  };
}

export class InputManager {
  private held = new Set<string>();
  private justPressed = new Set<string>();

  constructor() {
    this.onDown = this.onDown.bind(this);
    this.onUp = this.onUp.bind(this);
  }

  attach() {
    window.addEventListener("keydown", this.onDown);
    window.addEventListener("keyup", this.onUp);
  }
  detach() {
    window.removeEventListener("keydown", this.onDown);
    window.removeEventListener("keyup", this.onUp);
  }

  private onDown(e: KeyboardEvent) {
    // Prevent browser scroll on arrows / space
    if (
      e.code === "ArrowUp" || e.code === "ArrowDown" ||
      e.code === "ArrowLeft" || e.code === "ArrowRight" ||
      e.code === "Space"
    ) {
      e.preventDefault();
    }
    if (!this.held.has(e.code)) this.justPressed.add(e.code);
    this.held.add(e.code);
  }
  private onUp(e: KeyboardEvent) {
    this.held.delete(e.code);
  }

  /** Virtual button press from on-screen gamepad. */
  public press(code: string) {
    if (!this.held.has(code)) this.justPressed.add(code);
    this.held.add(code);
  }
  /** Virtual button release from on-screen gamepad. */
  public release(code: string) {
    this.held.delete(code);
  }

  read(map: PlayerKeyMap, into: InputState) {
    into.left = this.held.has(map.left);
    into.right = this.held.has(map.right);
    into.up = this.held.has(map.up);
    into.down = this.held.has(map.down);
    into.attack = this.held.has(map.attack);
    into.upPressed = this.justPressed.has(map.up);
    into.attackPressed = this.justPressed.has(map.attack);
    into.tagPressed = this.justPressed.has(map.tag);
    into.superPressed = this.justPressed.has(map.superMove);
    into.lightPressed = this.justPressed.has(map.light);
    into.heavyPressed = this.justPressed.has(map.heavy);
    into.kickPressed = this.justPressed.has(map.kick);
    into.grabPressed = this.justPressed.has(map.grab);
    into.grabHeld = this.held.has(map.grab);
    // Y+B together = SPECIAL
    into.specialPressed =
      (this.justPressed.has(map.grab) && this.held.has(map.heavy)) ||
      (this.justPressed.has(map.heavy) && this.held.has(map.grab));
    // A+B+X+Y all held = GROOVE activation (edge-triggered: only fire on
    // the frame when the *last* of the four is just-pressed)
    const allHeld =
      this.held.has(map.light) &&
      this.held.has(map.heavy) &&
      this.held.has(map.kick) &&
      this.held.has(map.grab);
    const anyJust =
      this.justPressed.has(map.light) ||
      this.justPressed.has(map.heavy) ||
      this.justPressed.has(map.kick) ||
      this.justPressed.has(map.grab);
    into.groovePressed = allHeld && anyJust;
  }

  // Call once per tick AFTER all players have read inputs
  endFrame() {
    this.justPressed.clear();
  }
}