// The riverboat's fixed positions, in one place, so the stage (Stage_18_Riverboat.js) and the hazards (riverboatHazards.js) can
// both read them without importing each other.

// the planks' top edge, where fighters' feet stand
export const FLOOR_TOP = 496;

// the paddle wheel's hub: on the deck's top edge, bolted to the boat's side. The wheel is 340 px across.
export const WHEEL_X = 856;
export const WHEEL_Y = FLOOR_TOP;

// the splash's baseline, under the planks (solid from y 516): the boat covers the bottom of the splash
export const WATER_Y = 516;

// the cabin door the waiter comes out of, at the left of the deck
export const DOOR_X = 150;
