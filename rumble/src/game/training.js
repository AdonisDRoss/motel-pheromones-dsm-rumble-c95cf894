

export const TRAINING = { on: false, wire: false, behavior: "stand", mode: "teach", infinite: true, dummyOn: true, lastDmg: 0, combo: 0, comboDmg: 0, hitAge: 999, lesson: null };

// the training dummy is hidden and untouchable while it is switched off in the pause menu
export const dummyHidden = (f) => !!f.isDummy && TRAINING.on && !TRAINING.dummyOn;
