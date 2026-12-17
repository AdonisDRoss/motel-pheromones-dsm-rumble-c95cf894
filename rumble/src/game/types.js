

export const METER_MAX = 100;

export const RAGE_DECAY_PER_FRAME = 0.18;

export const RAGE_IDLE_FRAMES = 90;

export const COMBO_WINDOW_FRAMES = 90;

export const METER_KIND_BY_FIGHTER = { JT: "groove", Hew: "groove", Donny: "groove", Jackson: "groove", Greg: "groove", Johnny: "groove", Amber: "groove", "Stan Lee": "groove", Bird: "groove" }; // Bird was "rage" (drains when idle); switch back here if wanted

export const DEFAULT_HP = 120;

// health is drawn in layers: everyone has three (red, yellow, green). Halvorsen, the final boss, has a fourth, a blue top layer,
// so his max health is four thirds of the rest. Each layer is the same size, and the top layer drains first.
export const HP_LAYERS = { Halvorsen: 4, "White Ninja": 5 };
export const hpLayersFor = (id) => HP_LAYERS[id] ?? 3;
export const maxHpFor = (id) => Math.round((DEFAULT_HP * hpLayersFor(id)) / 3);

export const TAG_COOLDOWN_FRAMES = 12;

export const TAG_INVULN_FRAMES = 30;

export const HEAL_PER_FRAME = 0.08;

// the groove heal: frames of holding the ultimate button, with a full groove, before half the lost health comes back (1.5 s)
export const HEAL_HOLD = 90;

export const STAGE_W = 1024;

export const STAGE_H = 576;

// a knocked-down fighter gets up on a press (A, B, X) or jumps up on Up. GET_UP_FRAMES is the getUp animation's length:
// once the press lands the floor timer drops to it (the animator plays getUp for the last 16 frames of the timer)
export const GET_UP_FRAMES = 15;

export const MAX_FALL = 14;

export const WALK_MAX = 5.2;

export const FRICTION = 0.78;

export const AIR_FRICTION = 0.96;
