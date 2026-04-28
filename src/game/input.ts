import { InputState } from "./types";

export interface PlayerKeyMap {
  left: string;
  right: string;
  up: string;
  down: string;
  attack: string;
  tag: string;
  superMove: string;
}

export const P1_KEYS: PlayerKeyMap = {
  left: "KeyA",
  right: "KeyD",
  up: "KeyW",
  down: "KeyS",
  attack: "KeyF",
  tag: "KeyH",
  superMove: "KeyG",
};

export const P2_KEYS: PlayerKeyMap = {
  left: "ArrowLeft",
  right: "ArrowRight",
  up: "ArrowUp",
  down: "ArrowDown",
  attack: "KeyJ",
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
  }

  // Call once per tick AFTER all players have read inputs
  endFrame() {
    this.justPressed.clear();
  }
}