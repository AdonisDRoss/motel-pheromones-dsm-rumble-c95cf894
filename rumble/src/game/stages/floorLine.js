// The floor line the fighters stand on, for the stage now on. The pawn level (the shop and the apartment above it) stands
// lower than the other stages (roomPaint.js). Anything that puts a fighter or a puddle on the floor asks here.
import { STAGE_H } from "../types";
import { WORLD } from "./current";
import { APARTMENT_FLOOR_Y, PAWN_FLOOR_Y } from "./roomPaint";
import { STADIUM_FLOOR_Y } from "./Stage_21_Stadium";

export const STANDARD_FLOOR_Y = STAGE_H - 80;

export function floorLineY() {
  if (WORLD.id === "apartment") return APARTMENT_FLOOR_Y;
  if (WORLD.id === "stadium") return STADIUM_FLOOR_Y;
  return WORLD.id === "pawn-shop" ? PAWN_FLOOR_Y : STANDARD_FLOOR_Y;
}
