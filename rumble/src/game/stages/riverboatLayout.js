// The riverboat's fixed positions, in one place, so the stage (Stage_18_Riverboat.js) and the hazards (riverboatHazards.js) can
// both read them without importing each other.

// the planks' top edge, where fighters' feet stand
export const FLOOR_TOP = 496;

// the paddle wheel's hub: on the deck's top edge, bolted to the boat's side. The wheel is 340 px across.
export const WHEEL_X = 856;
export const WHEEL_Y = FLOOR_TOP;

// the splash's baseline, under the planks (solid from y 516): the boat covers the bottom of the splash
export const WATER_Y = 516;

// the fighters' art is drawn this far below their hit boxes (the stage's spriteDrop), so the lane they stand on is LANE_Y. The
// splash, the spilled tray and the waiter stand on that lane too. The hit boxes, the wheel and the door stay on FLOOR_TOP.
export const FIGHTER_DROP = 56;
export const LANE_Y = FLOOR_TOP + FIGHTER_DROP;

// the cabin doorway the waiter comes out of, and the kitchen door that covers it. The opening spans x 129 to 192, from y 373
// down to the floor. DOOR_X is its middle, where the waiter starts.
export const DOOR_X = 160;
export const DOOR_LEFT = 129;
export const DOOR_RIGHT = 192;
export const DOOR_TOP = 373;
