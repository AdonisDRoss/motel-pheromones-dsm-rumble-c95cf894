export interface RowDef {
  key: string;
  fps: number;
  loop: boolean;
  powerMove?: boolean;
  moveType:
    | "movement"
    | "basic"
    | "special"
    | "ultimate"
    | "hurt"
    | "victory"
    | "taunt"
    | "ko";
}

export const DEFAULT_ROWS: RowDef[] = [
  { key: "idle", fps: 6, loop: true, moveType: "movement" },
  { key: "walk", fps: 10, loop: true, moveType: "movement" },
  { key: "run", fps: 12, loop: true, moveType: "movement" },
  { key: "jump", fps: 8, loop: false, moveType: "movement" },
  { key: "crouch", fps: 8, loop: false, moveType: "movement" },
  { key: "crouch_enter", fps: 8, loop: false, moveType: "movement" },
  { key: "crouch_idle", fps: 8, loop: true, moveType: "movement" },
  { key: "crouch_exit", fps: 8, loop: false, moveType: "movement" },
  { key: "light_attack", fps: 12, loop: false, moveType: "basic" },
  { key: "heavy_attack", fps: 10, loop: false, moveType: "basic" },
  { key: "kick", fps: 12, loop: false, moveType: "basic" },
  { key: "power_move_1", fps: 14, loop: false, powerMove: true, moveType: "special" },
  { key: "power_move_2", fps: 14, loop: false, powerMove: true, moveType: "special" },
  { key: "power_move_3", fps: 14, loop: false, powerMove: true, moveType: "special" },
  { key: "ultimate_dash", fps: 16, loop: false, powerMove: true, moveType: "ultimate" },
  { key: "ultimate_follow_up", fps: 16, loop: false, powerMove: true, moveType: "ultimate" },
  { key: "hurt", fps: 8, loop: false, moveType: "hurt" },
  { key: "down", fps: 4, loop: false, moveType: "hurt" },
  { key: "taunt", fps: 6, loop: false, moveType: "taunt" },
  { key: "victory", fps: 6, loop: true, moveType: "victory" },
  { key: "ko", fps: 4, loop: false, moveType: "ko" },
  { key: "extra", fps: 8, loop: false, moveType: "basic" },
];