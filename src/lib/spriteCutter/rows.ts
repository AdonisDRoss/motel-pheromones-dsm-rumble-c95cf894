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

/**
 * 32-block layout matching JT v3 and similar design sheets, in the same
 * order the user lays them out (4 cols × 8 rows = 32 blocks, row-major).
 */
export const LABEL_BLOCK_ROWS_32: RowDef[] = [
  { key: "idle",              fps: 6,  loop: true,  moveType: "movement" },
  { key: "walk",              fps: 10, loop: true,  moveType: "movement" },
  { key: "run",               fps: 12, loop: true,  moveType: "movement" },
  { key: "jumpStart",         fps: 12, loop: false, moveType: "movement" },
  { key: "jumpAir",           fps: 8,  loop: true,  moveType: "movement" },
  { key: "jumpLand",          fps: 12, loop: false, moveType: "movement" },
  { key: "jumpKick",          fps: 12, loop: false, moveType: "basic" },
  { key: "jumpAttack",        fps: 12, loop: false, moveType: "basic" },
  { key: "lightAttack1",      fps: 12, loop: false, moveType: "basic" },
  { key: "lightAttack2",      fps: 12, loop: false, moveType: "basic" },
  { key: "lightAttack3",      fps: 12, loop: false, moveType: "basic" },
  { key: "heavyAttack",       fps: 10, loop: false, moveType: "basic" },
  { key: "kick",              fps: 12, loop: false, moveType: "basic" },
  { key: "sweep",             fps: 12, loop: false, moveType: "basic" },
  { key: "block",             fps: 8,  loop: false, moveType: "basic" },
  { key: "hitLight",          fps: 10, loop: false, moveType: "hurt" },
  { key: "hitHeavy",          fps: 10, loop: false, moveType: "hurt" },
  { key: "knockdown",         fps: 8,  loop: false, moveType: "hurt" },
  { key: "getUp",             fps: 10, loop: false, moveType: "hurt" },
  { key: "dash",              fps: 14, loop: false, moveType: "movement" },
  { key: "tagOut",            fps: 12, loop: false, moveType: "movement" },
  { key: "tagIn",             fps: 12, loop: false, moveType: "movement" },
  { key: "tauntA",            fps: 6,  loop: false, moveType: "taunt" },
  { key: "tauntB",            fps: 6,  loop: false, moveType: "taunt" },
  { key: "grab",              fps: 12, loop: false, moveType: "basic" },
  { key: "grabThrow",         fps: 12, loop: false, moveType: "basic" },
  { key: "grooveActivation",  fps: 14, loop: false, powerMove: true, moveType: "special" },
  { key: "specialAttack1",    fps: 14, loop: false, powerMove: true, moveType: "special" },
  { key: "specialAttack2",    fps: 14, loop: false, powerMove: true, moveType: "special" },
  { key: "specialAttack3",    fps: 14, loop: false, powerMove: true, moveType: "special" },
  { key: "specialAttack4",    fps: 14, loop: false, powerMove: true, moveType: "special" },
  { key: "allFourButtons",    fps: 16, loop: false, powerMove: true, moveType: "ultimate" },
];