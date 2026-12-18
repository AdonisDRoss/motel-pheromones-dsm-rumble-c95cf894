// How the grabbed fighter is held and moved during each carrier's carry and slam.
// Written for a carrier facing right with the victim in front of him; mirrored for the
// other direction. The victim is drawn with their own hit-reaction sprite, rotated:
//   x, y  victim body centre from the carrier's feet (x forward, y up is negative), world px
//   rot   degrees, clockwise; positive leans the victim back (away), negative folds them
//         toward the carrier, -90 lies them across with the head behind the carrier, 180 is upside down
//   anim / frame  which of the victim's own sheets to hold (default hitHeavy, frame 1)

const SHOULDER = { rot: -90, x: -2, y: -64 };

export const CARRY_POSE = {
  Hew: SHOULDER, // slung over the shoulder
  Greg: SHOULDER, // like a box of shirts
  Jackson: { rot: -90, x: 0, y: -86 }, // held up overhead
  Donny: { rot: -75, x: 20, y: -30 }, // side headlock, bent over at his hip
  JT: { anim: "hitLight", frame: 0, rot: 6, x: 16, y: -40 }, // front bear hug, feet off the floor
  // Zach: held upright high in his arms, at chest height, so they sit above him
  Zach: { anim: "hurt", frame: 0, rot: 0, x: 12, y: -78 },
  // Stan Lee: bear hug, held upright in his arms (the shoulder pose left them upside down)
  "Stan Lee": { anim: "hurt", frame: 0, rot: 0, x: 16, y: -40 },
};

// keys: one pose per slam-sheet frame until `impact`; then the victim is dropped at `land`
export const SLAM_SEQ = {
  // Ronny: belly body slam (B). Hoisted overhead as he jumps (frame 1), released after frame 1, then his belly lands in front (frames 2-3)
  "Ronny:slamBelly": {
    impact: 2, land: 22, keys: [
      { rot: -90, x: 0, y: -90 },
      { rot: -90, x: 4, y: -88 },
    ],
  },
  // Ronny: back suplex (Y while carrying). Hooked at the waist, lifted overhead, then released as he arches back; the foe lands behind him
  "Ronny:slamSuplex": {
    impact: 4, land: -38, keys: [
      { rot: 0, x: 14, y: -40 },
      { rot: -60, x: 4, y: -72 },
      { rot: -100, x: -3, y: -80 },
      { rot: -140, x: -20, y: -62 },
    ],
  },
  // Zach: the overhead driver. Scooped at the waist, hoisted overhead, held high, then driven down in front
  Zach: {
    impact: 3, land: 24, keys: [
      { anim: "crouch", frame: 0, rot: -25, x: 14, y: -30 },
      { anim: "down", frame: 0, rot: -90, x: 0, y: -84 },
      { anim: "down", frame: 0, rot: -90, x: 0, y: -94 },
    ],
  },
  // Zach: bear hug body slam (A). Hugged at the chest, lifted, thrown forward
  "Zach:slamBearHug": {
    impact: 2, land: 22, keys: [
      { anim: "hurt", frame: 0, rot: 0, x: 16, y: -40 },
      { anim: "hurt", frame: 0, rot: 0, x: 14, y: -54 },
    ],
  },
  // Zach: waist lift backdrop (X). Hooked at the waist, arched up, dropped behind him
  "Zach:slamBackdrop": {
    impact: 2, land: -30, keys: [
      { anim: "crouch", frame: 0, rot: -25, x: 14, y: -30 },
      { anim: "hurt", frame: 0, rot: -70, x: 0, y: -80 },
    ],
  },
  // Jumping Pile Driver: upside down against his chest, up into the jump, head first into the floor
  Hew: {
    impact: 4, land: 24, keys: [
      { rot: 180, x: 14, y: -44 },
      { rot: 180, x: 14, y: -38 },
      { rot: 180, x: 14, y: -76 },
      { rot: 180, x: 14, y: -86 },
    ],
  },
  // Showstopper DDT: headlock, hop back, head driven into the floor
  Donny: {
    impact: 3, land: 26, keys: [
      { rot: -80, x: 20, y: -30 },
      { rot: -85, x: 17, y: -40 },
      { rot: -125, x: 20, y: -30 },
    ],
  },
  // Psycho Spinout Powerbomb: overhead, a full spin, driven down in front
  Jackson: {
    impact: 4, land: 34, keys: [
      { rot: -90, x: 0, y: -82 },
      { rot: -90, x: 0, y: -92 },
      { rot: -90, x: -4, y: -90 },
      { rot: 90, x: 4, y: -90, flip: true },
    ],
  },
  // Back Suplex: lifted from the waist, arched over his head, dropped behind him
  JT: {
    impact: 4, land: -38, keys: [
      { anim: "hitLight", frame: 0, rot: 0, x: 15, y: -32 },
      { anim: "hitLight", frame: 0, rot: -25, x: 11, y: -46 },
      { rot: -100, x: -3, y: -80 },
      { rot: -160, x: -28, y: -46 },
    ],
  },
  // Heat Press: hoisted overhead, slammed flat in front, then pressed
  Greg: {
    impact: 2, land: 34, keys: [
      { rot: -90, x: 0, y: -82 },
      { rot: -90, x: 0, y: -94 },
    ],
  },
  // Phil, driver slam (B): hoisted flat over his guitar head, then driven down in front (the slamDriver sheet)
  "Phil:slamDriver": {
    impact: 3, land: 26, keys: [
      { rot: -90, x: 0, y: -84 },
      { rot: -90, x: 0, y: -96 },
      { rot: -90, x: 4, y: -78 },
    ],
  },
  // Phil, powerbomb (X): hooked at the waist, lifted, held upside down overhead, dropped flat in front (the bonfire sheet)
  "Phil:bonfire": {
    impact: 3, land: 30, keys: [
      { rot: 0, x: 14, y: -40 },
      { rot: -60, x: 6, y: -72 },
      { rot: -90, x: 0, y: -92 },
    ],
  },
  // J.E.D., guitar slam (B): hoisted up over his shoulder, held overhead, then driven down in front (the jedSlam sheet)
  "J.E.D.:jedSlam": {
    impact: 3, land: 26, keys: [
      { rot: -90, x: -2, y: -64 },
      { rot: -90, x: 0, y: -88 },
      { rot: -80, x: 6, y: -70 },
    ],
  },
  // J.E.D., back suplex (Y): lifted from the waist, arched over his head, dropped behind him (the jedSupplex sheet)
  // Don Yeti: hurricanrana. He springs onto their shoulders, flips them over and drives them down in front
  "Don Yeti:slamHurricanrana": {
    impact: 4, land: 52, keys: [
      { rot: 0, x: 34, y: -58 },
      { rot: -70, x: 26, y: -90 },
      { rot: -150, x: 34, y: -84 },
      { rot: -180, x: 44, y: -52 },
    ],
  },
  "J.E.D.:jedSupplex": {
    impact: 4, land: -38, keys: [
      { rot: 0, x: 14, y: -40 },
      { rot: -60, x: 4, y: -72 },
      { rot: -100, x: -3, y: -80 },
      { rot: -160, x: -28, y: -46 },
    ],
  },
  // Halvorsen, jumping slam: held flat over the tablet at head height as he jumps up, then driven down in front
  Halvorsen: {
    impact: 3, land: 26, keys: [
      { rot: -90, x: 0, y: -90 },
      { rot: -90, x: 4, y: -88 },
      { rot: -90, x: 6, y: -70 },
    ],
  },
};

export const carryPoseFor = (id) => CARRY_POSE[id] ?? SHOULDER;
export const slamSeqFor = (id, anim = "slam") => SLAM_SEQ[anim === "slam" ? id : `${id}:${anim}`] ?? SLAM_SEQ[id] ?? SLAM_SEQ.Hew;
