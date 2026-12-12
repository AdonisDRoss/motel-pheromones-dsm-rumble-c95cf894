// one shared slow-down for every stage's hazards: the rest time between hazards is multiplied by this
// (warnings and active moments keep their length, so hazards just come up less often)
export const HAZARD_PACE = 3;

export const pace = (frames) => Math.round(frames * HAZARD_PACE);
