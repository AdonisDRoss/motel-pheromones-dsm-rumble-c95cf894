import { DIGITAL_FRAMES } from "./digitalEffect";
import { ULT_SHARE } from "./classes";
import { NINJA_STAR_SPEC } from "./shuriken";

const DEFAULT_PROFILE = { walk: 1, back: 0.85, jumpVy: -12.5, gravity: 0.6, drift: 1 };

const makeMove = (anim, startup, active, recovery, damage, knockback, reach, h, yOff, lift) => ({ anim, startup, active, recovery, damage, knockback, reach, h, yOff, lift });

const GRAB = makeMove("grab", 6, 3, 24, 4, 1.5, 32, 56, 8, 0);

// Press combos: each step after the first plays on the next press of the same button, once the step before it has landed
// (fighter.js pressFollow). The press after the last step plays the first again. Every step is marked press.
const pressCombo = (base, steps) => ({ ...base, press: true, pressChain: steps.map((s) => ({ ...s, press: true })) });
// Default steps for a light press chain: steps 2 and 3 are the same move with more startup, damage and reach (placeholder numbers
// to tune). The third step knocks the foe down.
const pressSteps = (base, anim2 = base.anim, anim3 = base.anim) => pressCombo(base, [
  { ...base, anim: anim2, startup: base.startup + 1, recovery: base.recovery + 2, damage: base.damage + 1, knockback: base.knockback + 0.5, reach: base.reach + 4 },
  { ...base, anim: anim3, startup: base.startup + 2, active: base.active + 1, recovery: base.recovery + 4, damage: base.damage + 2, knockback: base.knockback + 1.5, reach: base.reach + 8, knockdown: true },
]);

const DONNY_MOVES = { stand: { light: makeMove("lightAttack", 4, 3, 12, 6, 3.8, 46, 34, 18, 0.45), heavy: makeMove("heavyAttack", 10, 4, 22, 15, 8, 64, 48, 8, 0.55), kick: makeMove("kick", 6, 4, 14, 9, 5.4, 56, 28, 30, 0.15), grab: GRAB }, crouch: { light: makeMove("crouchLight", 4, 3, 10, 5, 3, 44, 26, 44, 0.3), heavy: makeMove("crouchHeavy", 9, 4, 20, 13, 7.5, 58, 30, 36, 0.9), kick: makeMove("sweep", 7, 3, 17, 9, 5, 60, 18, 54, 0.1), grab: GRAB }, air: { light: makeMove("jumpPunch", 3, 6, 6, 6, 3.8, 44, 40, 14, 0.3), heavy: makeMove("jumpAttack", 7, 6, 8, 13, 7, 60, 46, 10, 0.2), kick: makeMove("jumpKick", 5, 6, 6, 9, 5.4, 54, 30, 34, 0.1), grab: GRAB } };

function scaleMoves(table, adj) {
  const out = {};
  Object.keys(table).forEach((pos) => {
    out[pos] = {};
    Object.keys(table[pos]).forEach((btn) => {
      const m = table[pos][btn];
      out[pos][btn] = btn === "grab" ? m : { ...m, startup: Math.max(1, m.startup + adj.s), recovery: Math.max(2, m.recovery + adj.r), damage: Math.round(m.damage * adj.dmg), knockback: +(m.knockback * adj.kb).toFixed(2) };
    });
  });
  return out;
}

const HEW_MOVES = scaleMoves(DONNY_MOVES, { s: 3, r: 5, dmg: 1.3, kb: 1.2 });

HEW_MOVES.stand.heavy = makeMove("heavyAttack", 14, 5, 26, 20, 10.5, 72, 50, 8, 0.55);
// Hew's jab combo (A, stand), with the same juggle rules as Buddy's kick combo: a left jab, then a right cross that always follows.
// The jabCombo sheet runs through both: the left jab's hitbox is on frame 3 (ticks 6-8), the cross on frames 5-6 (ticks 12-14).
// The left jab is airOnly: it launches an airborne foe and starts a juggle, with three quick follow-up punches on their own
// (juggleAuto 3, juggleFixed). A grounded foe takes both punches. A juggle replaces the cross with the juggle punch.
const HEW_JUGGLE_PUNCH = { ...makeMove("jabCombo", 2, 3, 2, 4, 4.5, 50, 40, 14, 0), launch: 10, juggle: true, rampage: true };
const HEW_JAB_CROSS = makeMove("jabCombo", 1, 3, 6, 6, 6, 50, 40, 14, 0.15);
HEW_MOVES.stand.light = { ...makeMove("jabCombo", 6, 3, 3, 4, 5, 48, 40, 14, 0.15), launch: 9, airOnly: true, juggleStart: true, juggleAuto: 3, juggleFixed: true, juggleStep: HEW_JUGGLE_PUNCH, chain: [HEW_JAB_CROSS] };

HEW_MOVES.crouch.heavy = makeMove("crouchHeavy", 12, 5, 24, 17, 9.5, 64, 32, 36, 0.9);

const JT_MOVES = { stand: { light: makeMove("lightAttack", 3, 3, 10, 5, 3.4, 46, 34, 18, 0.4), heavy: makeMove("heavyAttack", 11, 4, 24, 17, 9, 66, 50, 6, 0.6), kick: makeMove("kick", 6, 4, 14, 9, 5.4, 56, 28, 30, 0.15), grab: GRAB }, crouch: { light: makeMove("crouchLight", 4, 3, 10, 5, 3, 44, 26, 44, 0.3), heavy: makeMove("crouchHeavy", 10, 4, 20, 13, 7.5, 58, 30, 36, 0.9), kick: makeMove("sweep", 7, 3, 17, 9, 5, 60, 18, 54, 0.1), grab: GRAB }, air: { light: makeMove("jumpPunch", 3, 6, 6, 6, 3.8, 44, 40, 14, 0.3), heavy: makeMove("jumpAttack", 7, 6, 8, 13, 7, 60, 46, 10, 0.2), kick: makeMove("jumpKick", 5, 6, 6, 9, 5.4, 54, 30, 34, 0.1), grab: GRAB } };

export const JT_BEAM = { ...makeMove("holyLight", 26, 1, 24, 0, 0, 0, 0, 0, 0), beam: true };

// Jackson: technical rhythm player, quick and exact (a touch faster than Donny, slightly less damage)
const JACKSON_MOVES = scaleMoves(DONNY_MOVES, { s: -1, r: -1, dmg: 0.95, kb: 1 });

// Greg: steady, heavy-handed print-shop bassist; a bit slower than Donny, hits a bit harder, longer reach
const GREG_MOVES = scaleMoves(DONNY_MOVES, { s: 1, r: 2, dmg: 1.08, kb: 1.08 });

// Johnny: fast, flashy shredder; quicker than Donny, a little lighter on damage
const JOHNNY_MOVES = scaleMoves(DONNY_MOVES, { s: -1, r: 1, dmg: 0.95, kb: 1 });

// Amber: the strategist; zones with needles and trophies, normal speed, a little lighter up close, longer reach
const AMBER_MOVES = scaleMoves(DONNY_MOVES, { s: -1, r: 0, dmg: 0.92, kb: 1 });

// Stan Lee: the Rolling Ruin. Sumo-style tank: slower, hits hard, reaches far with the sticks
const STAN_MOVES = scaleMoves(DONNY_MOVES, { s: 1, r: 2, dmg: 1.15, kb: 1.12 });
// Stan's air heavy: sticks overhead, then a forward sweep. Its own art (airSwing), not the old jump-attack frames
STAN_MOVES.air = { ...STAN_MOVES.air, heavy: { ...STAN_MOVES.air.heavy, anim: "airSwing" } };

// Bird: the Unhinged Frontman. Fast, hits hard, pressure; a bit quicker than Donny
const BIRD_MOVES = scaleMoves(DONNY_MOVES, { s: -2, r: -1, dmg: 1.08, kb: 1.05 });

// the Dummy: a crash-test tank. Slow, hits hard, shrugs off light hits (heavy class in classes.js)
const DUMMY_MOVES = scaleMoves(DONNY_MOVES, { s: 1, r: 2, dmg: 1.1, kb: 1.1 });
DUMMY_MOVES.stand.heavy = makeMove("heavyAttack", 13, 5, 25, 18, 10, 70, 50, 8, 0.55);
DUMMY_MOVES.stand.kick = makeMove("kick", 8, 4, 16, 11, 6.5, 60, 28, 30, 0.2);

// Zach: the Parabola frontman. Mid class, Donny's base speed and damage; the hair whip reaches across the screen
// (QCF + X), the stage dive is QCF + B, the back kick is jump + A, the rising knee is jump + B, and the bicycle kick is up + X
const ZACH_MOVES = scaleMoves(DONNY_MOVES, { s: 0, r: 0, dmg: 1, kb: 1 });
// Zach's standing X is the Axe Kick: the leg rises on startup, chops down on active, returns to stance on recovery. Long reach (96, was 56)
ZACH_MOVES.stand.kick = makeMove("axeKick", 7, 5, 15, 9, 5.4, 96, 34, 28, 0.15);
// standing heavy: the ground slam, guitar raised overhead and smashed down in front
ZACH_MOVES.stand.heavy = makeMove("groundSlam", 12, 5, 24, 16, 9, 70, 50, 8, 0.8);
// air heavy: the crescent kick, a wide arcing kick out of the jump
ZACH_MOVES.air.heavy = makeMove("crescentKick", 5, 8, 10, 12, 7, 58, 44, 10, 0.2);

// Halvorsen, the final boss: a suited man with a tablet. Every move uses a sprite of his (sprites/sheets.js). His damage is
// about Donny's, so the fight is won on reads and timing, not on hits he does not have.
const HALVORSEN_MOVES = {
  // a tablet jab, the crescent swing (a wide slash from the shoulder), and a high kick
  stand: { light: makeMove("lightAttack", 3, 3, 12, 6, 3.6, 46, 34, 18, 0.4), heavy: makeMove("crescentSlash", 10, 5, 24, 15, 8.5, 74, 52, 8, 0.6), kick: makeMove("kick", 6, 4, 14, 9, 5.4, 56, 28, 30, 0.15), grab: GRAB },
  // a low jab, a low swing, and a sweep along the floor
  crouch: { light: makeMove("crouchLight", 4, 3, 10, 5, 3, 44, 26, 44, 0.3), heavy: makeMove("crouchHeavy", 9, 4, 20, 13, 7.5, 58, 30, 36, 0.9), kick: makeMove("sweep", 7, 3, 17, 9, 5, 60, 18, 54, 0.1), grab: GRAB },
  // a punch, the tablet slam (driven down from overhead), and a jumping kick
  air: { light: makeMove("jumpPunch", 3, 6, 6, 6, 3.8, 44, 40, 14, 0.3), heavy: makeMove("tabletSlam", 7, 6, 8, 13, 8, 60, 46, 10, 0.5), kick: makeMove("jumpKick", 5, 6, 6, 9, 5.4, 54, 30, 34, 0.1), grab: GRAB },
};

// Buddy Harley: MID class (Donny's damage and knockback) with LIGHT's speed: every normal starts one frame sooner, on his own sheets.
const BUDDY_MOVES = scaleMoves(DONNY_MOVES, { s: -1, r: 0, dmg: 1, kb: 1 });
// Buddy's jab combo (A, stand): a quick left jab, then a right cross that always follows it. Both use the jabCombo sheet, which runs
// through the whole combo: the left jab's hitbox is on frames 2-3 (ticks 6-8), the cross on frames 5-6 (ticks 12-14).
const BUDDY_JAB = makeMove("jabCombo", 6, 3, 3, 4, 2, 46, 34, 18, 0.3);
const BUDDY_CROSS = makeMove("jabCombo", 1, 3, 6, 6, 4, 50, 34, 18, 0.45);
BUDDY_MOVES.stand.light = { ...BUDDY_JAB, chain: [BUDDY_CROSS] };
// Buddy's kick combo (X, stand): a left high kick, then a right high kick that always follows it, both aimed at head height.
// The kickCombo sheet runs through both kicks: the left kick's hitbox is on frame 3 (ticks 6-8), the right kick on frames 5-6 (ticks 12-14).
// The left kick is airOnly: if it lands on someone already airborne it launches them and starts a juggle, and three follow-up kicks come
// on their own (juggleAuto 3, juggleFixed: pressing buttons adds no more), each one rising level with them (fighter.js, juggleOn).
// The follow-up kicks are quick: 7 ticks (about 117 ms) each, about as fast as a button tap.
// A grounded foe just takes the two kicks. A juggle replaces the right kick with the juggle kick.
const BUDDY_JUGGLE_KICK = { ...makeMove("jumpKick", 2, 3, 2, 4, 4.5, 56, 48, 14, 0), launch: 10, juggle: true, rampage: true };
const BUDDY_KICK_RIGHT = makeMove("kickCombo", 1, 3, 6, 6, 6, 56, 44, 14, 0.15);
BUDDY_MOVES.stand.kick = { ...makeMove("kickCombo", 6, 3, 3, 4, 5, 56, 44, 14, 0.15), launch: 9, airOnly: true, juggleStart: true, juggleAuto: 3, juggleFixed: true, juggleStep: BUDDY_JUGGLE_KICK, chain: [BUDDY_KICK_RIGHT] };

// Don Yeti: LIGHT class (classes.js) with MID's damage. Donny's frame data, one frame quicker, on his own sheets.
const DON_MOVES = scaleMoves(DONNY_MOVES, { s: -1, r: 0, dmg: 1, kb: 1 });
DON_MOVES.crouch.kick = { ...DON_MOVES.crouch.kick, anim: "crouchKick" };
DON_MOVES.air.light = { ...DON_MOVES.air.light, anim: "jumpLight" };

// Phil (the guitar bruiser): his normals and specials, on his own sheets (sheets.js). Positions are stand, crouch and air.
// Jab (A, stand): a three-frame jab that always runs into the uppercut, the second hit of the combo (like Buddy's jab into cross).
// The juggle: the uppercut launches them up (launch, as Greg's juggle does), then two punches come on their own. It is a
// fixed juggle (juggleFixed, like Buddy's kick and Hew's punch): the foe stays open for the punches, so they land, and
// presses add no more. juggleStep is the punch it plays.
const PHIL_JUGGLE_PUNCH = { ...makeMove("lightAttack", 3, 4, 6, 5, 3, 52, 40, 12, 0.3), launch: 7, juggle: true };
const PHIL_UPPERCUT = { ...makeMove("uppercut", 4, 4, 8, 9, 6.5, 50, 70, -6, 1.1), launch: 10, juggleStart: true, juggleAuto: 2, juggleFixed: true, juggleStep: PHIL_JUGGLE_PUNCH, treeLetter: "P" }; // treeLetter: the jab's automatic follow-up joins the press string (PP), see PHIL_COMBO_TREE
const PHIL_JAB = { ...makeMove("lightAttack", 4, 4, 4, 5, 2.5, 46, 34, 18, 0.3), chain: [PHIL_UPPERCUT] };
// Phil's combo chain (PROMPTS.md Round 12): the back kicks and the three heavy enders, played through PHIL_COMBO_TREE
const PHIL_KICK = makeMove("kick", 6, 4, 13, 9, 5.4, 56, 28, 30, 0.15); // back kick, ground
const PHIL_KICK2 = makeMove("philKick2", 6, 4, 12, 7, 5.6, 58, 28, 30, 0.2); // combo K, K: the second back kick
const PHIL_KICK3 = makeMove("philKick3", 8, 4, 16, 9, 7, 60, 28, 30, 0.3); // combo K, K, K: the spinning back kick
const PHIL_SHOULDER = makeMove("philShoulder", 9, 4, 18, 11, 9, 62, 40, 16, 0.4); // combo P, K, H: the shoulder charge
const PHIL_HEADBUTT = makeMove("philHeadbutt", 8, 4, 16, 10, 8, 56, 52, 20, 0.2); // combo P, P, H: the headbutt
const PHIL_HEEL_STOMP = makeMove("philHeelStomp", 10, 4, 20, 13, 9, 60, 30, 10, 0.5); // combo K, K, H: the heel stomp
// Round 9: Phil's dash kick. Forward + X on the ground dashes and sweeps low on the sweep sheet (fighter.js dispatch).
// Startup 12 so the leg reaches out (frame 2 of the sheet) on the first active frame; the hitbox is low, at the legs.
export const PHIL_DASH_KICK = makeMove("sweep", 12, 4, 8, 8, 5, 62, 18, 52, 0.1);
// Round 13: forward + heavy on the ground dashes and smashes the guitar down (the guitarSmash sheet, 4 frames x 4 ticks = 16 ticks)
export const PHIL_DASH_SMASH = makeMove("guitarSmash", 6, 4, 6, 10, 6, 62, 56, 10, 0.3);
// Round 11: Phil's air light (the old crouch art, "jumpLight") fires a music note from the hit. sideProj: it spawns beside the melee box (proj would turn the melee off).
const PHIL_NOTE = { w: 26, h: 30, speed: 6.5, dmg: 3, kb: 2, life: 80, anim: "musicNote", yOff: 16, grav: 0 };
// Round 11: Unemployed (↓← X) throws a volley of coins across the screen (the coins branch of spawnProjectile). It is a projectile, so no melee box.
export const PHIL_COINS = { dmg: 3, kb: 2, coins: { n: 5, gap: 5, w: 14, speed: 9, lift: 1, grav: 0.03, life: 90 } };
const PHIL_MOVES = {
  // balance pass: Phil's heavy was the lightest heavy in the roster (10) and the fastest (15 frames). Now 15 damage over 29 frames,
  // and his kick is 9 over 23 frames, so his damage per frame sits near the mid class (the light jab is left alone, it chains into the uppercut)
  stand: { light: { ...PHIL_JAB, comboTree: true }, heavy: { ...makeMove("heavyAttack", 6, 4, 19, 15, 6, 60, 52, 12, 0.6), comboTree: true }, kick: { ...PHIL_KICK, comboTree: true }, grab: GRAB },
  // Crouch + X: a low sweep on the sweep sheet (the same art as the dash kick).
  // Crouch + B: the Phildo Crusher. He headstomps up out of the crouch and spins across at them like a missile (vx, vy at the start).
  crouch: { light: makeMove("crouchLight", 4, 3, 5, 5, 3, 44, 26, 44, 0.3), heavy: { ...makeMove("phildoCrusher", 8, 10, 6, 13, 8, 70, 60, -10, 0.9), vx: 7.5, vy: -10.5 }, kick: makeMove("sweep", 7, 4, 12, 8, 4.5, 52, 18, 50, 0.1), grab: GRAB },
  air: { light: { ...makeMove("jumpLight", 3, 6, 6, 6, 3.8, 44, 40, 14, 0.3), sideProj: PHIL_NOTE }, heavy: makeMove("jumpAttack", 7, 6, 8, 13, 7, 60, 46, 10, 0.2), kick: makeMove("jumpKick", 5, 6, 6, 9, 5.4, 54, 30, 34, 0.1), grab: GRAB },
};

// J.E.D. (heavy class): the guitar rocker. His light combo is the left hook, the right hook and the uppercut, and his normals also use the overhead chop,
// the crouch jab and the air swing. The kick, the crouch kick and the air kick use placeholder art until their sheets are cut.
// the light combo: left hook, then the right hook, then the uppercut. Press A after each hit that lands (fighter.js pressFollow);
// the uppercut knocks them down, and the press after it plays the left hook again.
const JED_LEFT_HOOK = makeMove("jedLeftHook", 4, 3, 10, 5, 3.5, 46, 34, 18, 0.45);
const JED_RIGHT_HOOK = makeMove("jedRightHook", 3, 4, 12, 7, 5.5, 52, 44, 14, 0.5);
const JED_UPPERCUT = makeMove("lightAttack3", 4, 4, 14, 9, 6, 50, 60, 10, 0.6);
// J.E.D.'s combo tree. The key is the press string so far: P light, K kick, H heavy. A press that lands lets the next press continue the
// chain with any button, so the chain is the string of landed presses (fighter.js, pressSeq). A press with no next step starts a new chain
// (P or K; a heavy never starts one). The third step of each chain knocks them down.
const JED_STANDING_KICK = makeMove("kick", 6, 4, 13, 9, 5.4, 56, 28, 30, 0.15);
const JED_KNEE = makeMove("jedKnee", 5, 4, 12, 8, 5, 52, 26, 34, 0.2);
const JED_BOOT_STOMP = makeMove("jedBootStomp", 8, 4, 16, 12, 6.5, 58, 30, 26, 0.3);
const JED_HEADSTOCK = makeMove("jedHeadstockBash", 10, 4, 22, 15, 8, 60, 50, 12, 0.5);
const JED_WINDMILL = makeMove("jedWindmill", 10, 6, 20, 14, 7.5, 62, 52, 12, 0.5);
const JED_LOW_SLAM = makeMove("jedLowSlam", 12, 5, 24, 16, 8.5, 60, 34, 24, 0.5);
const chainStep = (base, extra = {}) => ({ ...base, press: true, ...extra });
const JED_COMBO_TREE = {
  P: chainStep(JED_LEFT_HOOK),
  PP: chainStep(JED_RIGHT_HOOK),
  PPP: chainStep(JED_UPPERCUT, { knockdown: true }),
  PPK: chainStep(JED_STANDING_KICK, { knockdown: true }),
  PPH: chainStep(JED_HEADSTOCK, { knockdown: true }),
  PK: chainStep(JED_STANDING_KICK),
  PKK: chainStep(JED_KNEE, { knockdown: true }),
  PKH: chainStep(JED_WINDMILL, { knockdown: true }),
  K: chainStep(JED_STANDING_KICK),
  KK: chainStep(JED_KNEE),
  KKK: chainStep(JED_BOOT_STOMP, { knockdown: true }),
  KKP: chainStep(JED_UPPERCUT, { knockdown: true }),
  KKH: chainStep(JED_LOW_SLAM, { knockdown: true }),
};
const PHIL_COMBO_TREE = {
  P: chainStep(PHIL_JAB), // jab; the uppercut follows on its own (PP)
  PK: chainStep(PHIL_KICK), // jab, then kick (the follow-up uppercut is dropped)
  PKH: chainStep(PHIL_SHOULDER, { knockdown: true }), // jab, kick, heavy
  PPH: chainStep(PHIL_HEADBUTT, { knockdown: true, juggleCancel: true }), // jab, uppercut, heavy (also in the air: the headbutt ends the juggle)
  K: chainStep(PHIL_KICK),
  KK: chainStep(PHIL_KICK2),
  KKK: chainStep(PHIL_KICK3, { knockdown: true }),
  KKH: chainStep(PHIL_HEEL_STOMP, { knockdown: true }), // kick, kick, heavy
  PPK: chainStep(PHIL_KICK, { juggleCancel: true }), // jab, then kick while the uppercut is starting or in the air: the kick cancels the juggle
  PPKH: chainStep(PHIL_SHOULDER, { knockdown: true, juggleCancel: true }), // jab, kick (as the uppercut starts or lands), heavy: the shoulder charge
};
export const COMBO_TREES = { "J.E.D.": JED_COMBO_TREE, Phil: PHIL_COMBO_TREE };
const JED_MOVES = {
  // comboTree: a stand light, kick or heavy that fighter.js runs through COMBO_TREES (the tree wins over pressChain)
  stand: { light: { ...JED_LEFT_HOOK, comboTree: true }, heavy: { ...makeMove("heavyAttack", 8, 4, 20, 15, 7, 62, 52, 10, 0.55), comboTree: true }, kick: { ...JED_STANDING_KICK, comboTree: true }, grab: GRAB },
  crouch: { light: makeMove("crouchLight", 4, 3, 5, 5, 3, 44, 26, 44, 0.3), heavy: makeMove("crouchHeavy", 12, 5, 24, 15, 8, 64, 32, 36, 0.9), kick: makeMove("jedCrouchKick", 7, 4, 12, 8, 4.5, 52, 18, 50, 0.1), grab: GRAB },
  air: { light: makeMove("jumpAttack", 3, 6, 6, 6, 3.8, 44, 40, 14, 0.3), heavy: makeMove("jumpAttack", 7, 6, 8, 13, 7, 60, 46, 10, 0.2), kick: makeMove("jedAirKick", 5, 6, 6, 9, 5.4, 54, 30, 34, 0.1), grab: GRAB },
};

// Ninja is light: Donny's table, a frame quicker, with his sweep and air punch swapped for the sheets' crouch kick and jump light.
// The White Ninja (the final gauntlet boss) is Ninja a frame quicker again, with harder hits.
const NINJA_MOVES = scaleMoves(DONNY_MOVES, { s: -1, r: 0, dmg: 1, kb: 1 });
NINJA_MOVES.crouch = { ...NINJA_MOVES.crouch, kick: { ...NINJA_MOVES.crouch.kick, anim: "crouchKick" } };
NINJA_MOVES.air = { ...NINJA_MOVES.air, light: { ...NINJA_MOVES.air.light, anim: "jumpLight" } };
const WHITE_NINJA_MOVES = scaleMoves(NINJA_MOVES, { s: -1, r: -1, dmg: 1.2, kb: 1.1 });
// Ronny (Donny's evil twin): a heavy with a belly. Donny's table, slower to start and to recover.
const RONNY_MOVES = scaleMoves(DONNY_MOVES, { s: 2, r: 3, dmg: 1.1, kb: 1.1 });
const MOVES = { Ronny: RONNY_MOVES, Ninja: NINJA_MOVES, "White Ninja": WHITE_NINJA_MOVES, "J.E.D.": JED_MOVES, Phil: PHIL_MOVES,Halvorsen: HALVORSEN_MOVES, Zach: ZACH_MOVES, Bird: BIRD_MOVES, "Stan Lee": STAN_MOVES, Amber: AMBER_MOVES, Donny: DONNY_MOVES, Dummy: DUMMY_MOVES, Hew: HEW_MOVES, JT: JT_MOVES, Jackson: JACKSON_MOVES, Greg: GREG_MOVES, Johnny: JOHNNY_MOVES, "Buddy Harley": BUDDY_MOVES, "Don Yeti": DON_MOVES };

// Press light combos (A, stand) for the fighters with three light moves that use A alone (their lightAttack, lightAttack2 and
// lightAttack3 sheets). Jackson, Donny, JT and Hew mix B into their three-hit combos, Dummy has no A combo yet, and Phil and Buddy
// have two-step chains. J.E.D. is set above (JED_COMBO_TREE).
for (const id of ["Zach", "Halvorsen", "Bird", "Stan Lee", "Amber", "Johnny", "Greg", "Don Yeti"]) {
  MOVES[id].stand.light = pressSteps(MOVES[id].stand.light, "lightAttack2", "lightAttack3");
}

// Sam and J.E.D. are HEAVY class, so they move at Stan Lee's heavy speed (walk 0.86, jump -12.2), not the default mid profile
// Ronny is slow: a walk and a jump like Stan Lee's, with the short SPEED bar on his card
const PROFILES = { Ronny: { walk: 0.84, back: 0.68, jumpVy: -12.2, gravity: 0.66, drift: 0.85 }, Ninja: { walk: 1.12, back: 0.94, jumpVy: -13.2, gravity: 0.6, drift: 1.1 }, "White Ninja": { walk: 1.2, back: 1, jumpVy: -13.6, gravity: 0.6, drift: 1.15 }, "Don Yeti": { walk: 1.16, back: 0.96, jumpVy: -13.5, gravity: 0.62, drift: 1.1 }, Sam: { walk: 0.86, back: 0.72, jumpVy: -12.2, gravity: 0.66, drift: 0.88 }, "J.E.D.": { walk: 0.86, back: 0.72, jumpVy: -12.2, gravity: 0.66, drift: 0.88 }, Halvorsen: { walk: 0.9, back: 0.75, jumpVy: -12.2, gravity: 0.64, drift: 0.9 }, Bird: { walk: 1.16, back: 0.96, jumpVy: -13.5, gravity: 0.62, drift: 1.1 }, "Stan Lee": { walk: 0.86, back: 0.72, jumpVy: -12.2, gravity: 0.66, drift: 0.88 }, Amber: { walk: 1.16, back: 0.96, jumpVy: -13.5, gravity: 0.62, drift: 1.1 }, Donny: { walk: 1, back: 0.8, jumpVy: -13, gravity: 0.62, drift: 1 }, Hew: { walk: 0.82, back: 0.7, jumpVy: -12.2, gravity: 0.66, drift: 0.85 }, JT: { walk: 1, back: 0.8, jumpVy: -12.8, gravity: 0.62, drift: 1 }, Jackson: { walk: 1.02, back: 0.82, jumpVy: -12.8, gravity: 0.62, drift: 1 }, Greg: { walk: 0.86, back: 0.72, jumpVy: -12.3, gravity: 0.66, drift: 0.88 }, Johnny: { walk: 1.04, back: 0.85, jumpVy: -13, gravity: 0.62, drift: 1.02 }, "Buddy Harley": { walk: 1.16, back: 0.96, jumpVy: -13.5, gravity: 0.62, drift: 1.1 } }; // Buddy: LIGHT's speed (same as Bird and Amber)

export const profileFor = (id) => PROFILES[id] ?? DEFAULT_PROFILE;

const FALLBACK_MOVES = { light: makeMove("lightAttack", 0, 8, 14, 6, 4.2, 46, 36, 18, 0.45), heavy: makeMove("heavyAttack", 0, 12, 22, 14, 7.8, 64, 44, 14, 0.55), kick: makeMove("kick", 0, 10, 16, 9, 5.4, 56, 28, 30, 0.15), grab: makeMove("grab", 0, 8, 22, 4, 1.5, 32, 56, 8, 0) };

// balance pass: each basic move's damage is set here, so no fighter's damage per frame sits far from the mid-class average.
// Only the damage changes (frames, reach and knockback stay). FALLBACK_MOVES is the table for Sam and Trent.
const setDamage = (table, btn, dmg) => {
  table.stand = { ...table.stand, [btn]: { ...table.stand[btn], damage: dmg } };
};
setDamage(GREG_MOVES, "light", 7);
setDamage(BIRD_MOVES, "kick", 8.1);
setDamage(JACKSON_MOVES, "kick", 7.5);
setDamage(JED_MOVES, "light", 5.5);
setDamage(JED_MOVES, "heavy", 14);
setDamage(PHIL_MOVES, "light", 4.2);
setDamage(PHIL_MOVES, "heavy", 13);
setDamage(AMBER_MOVES, "heavy", 15);
setDamage(AMBER_MOVES, "kick", 9);
setDamage(JOHNNY_MOVES, "heavy", 15);
setDamage(DON_MOVES, "light", 7);
setDamage(DON_MOVES, "heavy", 16);
setDamage(DON_MOVES, "kick", 8);
FALLBACK_MOVES.light = { ...FALLBACK_MOVES.light, damage: 7 };

export function getMove(id, pos, btn) {
  const table = MOVES[id];
  if (!table) {
    const m = FALLBACK_MOVES[btn];
    return pos === "air" ? { ...m, anim: btn === "kick" ? "jumpKick" : "jumpAttack" } : m;
  }
  return table[pos][btn];
}

// J.E.D.'s moves whose sheets are not cut yet fall back to a similar pose; a sheet with the same key replaces the fallback (getDef checks the sheet first)
export const ANIM_FALLBACK = { jedSlam: "heavyAttack", jedSupplex: "heavyAttack", grasshopperShot: "lightAttack",jedCrouchKick: "crouchLight", jedAirKick: "jumpAttack", jedJumpKick: "jumpAttack", pinDrop: "jumpAttack",bicycleKick: "jumpKick", threadPull: "crouch", micWhip: "heavyAttack", cordSnag: "heavyAttack", stageDive: "dash", blastBeat: "lightAttack", rollingRuin: "dash", floorTom: "heavyAttack", tossEmpty: "idle", carry: "grab", slam: "heavyAttack", crouchLight: "lightAttack", crouchHeavy: "heavyAttack", crouchKick: "sweep", jumpPunch: "jumpKick", grab: "lightAttack", special: "heavyAttack", special2: "heavyAttack", crouchIdle: "idle", crouch: "idle", throw: "grab", bassToss: "heavyAttack", hatThrow: "heavyAttack", bassSpin: "heavyAttack", uppercut: "jumpAttack", supermanPunch: "jumpPunch", karateKick: "jumpKick", risingKnee: "jumpKick", thimbleUppercut: "jumpAttack", needleToss: "lightAttack", trophyWife: "heavyAttack", hemmedIn: "heavyAttack", scream: "heavyAttack", spinKick: "jumpKick", groundSlam: "heavyAttack", crashSlam: "heavyAttack", kickRush: "kick", cymbalLeap: "jumpAttack", holyLight: "heavyAttack", stickThrow: "lightAttack", pickShot: "lightAttack", slapbackEcho: "heavyAttack", duckWalk: "kick", upstroke: "jumpAttack", scissorKick: "jumpKick" };

// back specials (\u2193\u2190 + button)
// the Dummy's kit: crash-test moves on the airbag (heavy class: he shrugs off light hits and is hard to knock back).
// Defined above BACK_SPECIALS and SPECIALS, which read them as the tables are built.
const DUMMY_SPECIALS = {
  // Airbag Roll: tumbles forward on the airbag (down-forward + A)
  light: { ...makeMove("airbagRoll", 10, 14, 20, 9, 7, 60, 46, 18, 0.2), vx: 6.5 },
  // Knee Slam: drives the knee up into them (down-forward + B)
  heavy: makeMove("slam", 11, 5, 22, 19, 10, 62, 56, 8, 0.4),
  // Bumper Check: a lunging kick that shoves them back (down-forward + X)
  kick: { ...makeMove("kick", 9, 5, 20, 13, 13, 70, 36, 26, 0.3), vx: 3 },
};
// Ninja's rushes and smoke, read by FORWARD_SPECIALS and BACK_SPECIALS below
const NINJA_BLINK_CUT = { ...makeMove("ninjaBlinkCut", 9, 3, 20, 10, 5, 62, 60, 10, 0.2), rush: true };
const NINJA_SPIN_CUT = { ...makeMove("ninjaSpinCut", 8, 6, 22, 16, 8, 70, 60, 10, 0.3), vx: 3 };
const NINJA_FORWARD = { light: NINJA_BLINK_CUT, kick: NINJA_SPIN_CUT };
// Ninja's smoke bomb (down-back + A): he throws the bomb and it bursts into smoke (the ninjaSmoke sheet). He vanishes into it,
// the cloud stays where he went (smokeCloud.js, placed by fighter.js placeHack), and he reappears behind the foe with a strike.
// Every step is uninterruptible, like the other chains. The vanish is untouchable (invuln for its length).
const SMOKE_BOMB = { ...makeMove("ninjaSmoke", 6, 2, 10, 0, 0, 0, 0, 0, 0), rampage: true };
const SMOKE_VANISH = { ...makeMove("idle", 0, 0, 12, 0, 0, 0, 0, 0, 0), rampage: true, hidden: true, smokeVanish: true };
const SMOKE_STRIKE = { ...makeMove("heavyAttack", 4, 4, 16, 11, 6, 60, 50, 10, 0), rampage: true, at: "behind" };
const NINJA_BACK = { light: { ...SMOKE_BOMB, chain: [SMOKE_VANISH, SMOKE_STRIKE] } };
const DUMMY_BACK_SPECIALS = {
  // Crash Fall: falls back flat and slides out of reach, the airbag shoves them off (down-back + A)
  light: { ...makeMove("tagOut", 8, 10, 22, 6, 12, 40, 40, 18, 0.1), vx: -6 },
  // Backflip Kick: flips back off the floor and kicks them (down-back + B)
  heavy: { ...makeMove("jumpKick", 6, 12, 18, 12, 9, 50, 40, 20, 0.2), vx: -3.5, vy: -8.5 },
};
const DUMMY_JUMPINS = {
  // Crash Drop: a low hop that comes down onto them (Up + B). The hop is low on purpose: the hitbox has to overlap
  // the foe on the way up and the way down, and a high hop carries the box over their head
  heavy: { ...makeMove("jumpAttack", 7, 10, 20, 14, 10, 48, 70, -6, 1.0), vx: 3, vy: -5 },
};
// Crash Test (Q): a cinematic (crashTest.js). The airbag roll's hit starts it (ultimate: true), and the cinematic
// drives the knee snap, the shockwave launch and the landing blow. Its hits are the cinematic's, not the move's.
const DUMMY_ULTIMATE = { ...makeMove("crashTestRoll", 16, 4, 6, 0, 0, 60, 46, 18, 0), rush: true, ultimate: true, crashTest: true };

// Binary Time (↓← + A): a clean hit slows the opponent for this many frames (five seconds at 60 fps); see fighter.js
const BINARY_SLOW_FRAMES = 300;

// J.E.D.'s down-back specials. Grasshoppers (↓← + B): a volley of emery grasshoppers flies low across the screen (the grasshopper
// projectile, drawn from its own sheet). Muddy Rails (↓← + X): he spits low at their feet (a low hit: the spit is out on frames 3 and 4,
// which is the 12-tick active window; the puddle on frames 7 and 8 is baked into the sheet). Down-back + A is the bottle toss (its wind-up sheet is jedBottleThrow).
const JED_BACK_SPECIALS = {
  // Bottle toss (↓← + A): the bottle flies at the upper body. The hitbox (yOff -16, h 30) overlaps a standing foe's hurtbox, which starts at his top + 6.
  // The bottle sheet sits low in its cell, so artDy -68 lifts the art onto the hitbox centre; drawW 40 scales it to about 30 px tall.
  // The wind-up is jedBottleThrow (3 frames). The bottle leaves when startup ends, so startup 18 (frames 1 and 2 of the wind-up) puts the release on frame 3; the total stays 28 ticks
  light: { ...makeMove("jedBottleThrow", 18, 2, 8, 0, 0, 0, 0, 0, 0), proj: { anim: "bottleToss", speed: 8, dmg: 5, kb: 2, life: 90, w: 22, h: 30, yOff: -16, drawW: 40, artDy: -68 } },
  // Grasshoppers: the swarm flies at 4.5 px a tick (it was 7, too quick to follow), and life 186 keeps the same reach (about 840 px).
  // The swarm is drawn 90 px wide (the art brief's width). The sheet sits its feet on the cell's bottom edge, so artDy -81 lands that edge on the floor
  // line (the hitbox's feet, 17 px below its centre) instead of letting the swarm dip under the ground.
  heavy: { ...makeMove("grasshopperShot", 8, 2, 18, 0, 0, 0, 0, 0, 0), proj: { anim: "grasshopper", speed: 4.5, dmg: 6, kb: 3, life: 186, w: 56, h: 30, yOff: 40, drawW: 90, artDy: -81 } },
  // Muddy Rails: the spit lands on the active frames, and the beer puddle it leaves comes out at the same moment (sideProj, so the melee
  // box still hits). It lasts 240 ticks (four seconds), a second a frame, and does no damage: a foe who stands in it is slowed for six seconds.
  // The puddle is drawn 140 px wide; artDy -92 lifts its baseline from the cell's bottom to the floor line.
  kick: { ...makeMove("muddyRails", 12, 12, 24, 4, 3, 46, 30, 40, 0.1), sideProj: { anim: "beerPuddle", floor: true, speed: 0, life: 240, w: 140, h: 20, fx: true, puddle: true, frameTicks: 60, drawW: 140, artDy: -92 } },
};

// Halvorsen's Hat Off (↓← + A): tips his hat into the foe's face (the hatOff sheet). Numbers are a first-pass guess.
const HALVORSEN_HAT_OFF = makeMove("hatOff", 6, 4, 14, 7, 4.5, 52, 56, 20, 0.2);
// Ronny's down-back specials (BACK_SPECIALS)
const RONNY_BACK_SPECIALS = {
  // Coin Toss (↓← + A): a volley of green Republic pay-tokens across the screen. PHIL_COINS' numbers, drawn as his own tokens (drawRonnyCoin).
  light: { ...makeMove("ronnyCoinToss", 6, 3, 16, 6, 4, 56, 40, 14, 0.2), proj: { ...PHIL_COINS, coins: { ...PHIL_COINS.coins, anim: "ronnyCoin" } } },
  // Executive Levitation: he floats up over the foe (the rise and hover in fighter.js) in violet and neon (levitateFx.js)
  // and drops four invoices (drawn in code, his own: projectiles.js drawInvoice)
  heavy: { ...makeMove("ronnyLevitate", 12, 60, 14, 0, 0, 0, 0, 0, 0), rise: true, levitate: true, proj: { anim: "ronnyInvoice", noFlash: true, drop: true, count: 4, gap: 12, spread: 28, vy: 10, dmgFrac: 0.04, kb: 3, life: 34, w: 20, h: 26 } },
  // Dividend Drop: a belly splash from above
  kick: { ...makeMove("ronnyDividend", 12, 6, 22, 16, 11, 60, 60, 10, 0), vy: -10 },
};
export const BACK_SPECIALS = { Ronny: RONNY_BACK_SPECIALS, Ninja: NINJA_BACK, "White Ninja": NINJA_BACK,
  Halvorsen: { light: HALVORSEN_HAT_OFF },
  "J.E.D.": JED_BACK_SPECIALS,
  // Don Yeti: Capo Slide (↓← + A), a low slide with the leg out; Flip Kick (↓← + B), the hurricanrana flip into a kick (Donny's Backflip Kick numbers)
  "Don Yeti": {
    light: { ...makeMove("special2", 8, 10, 20, 9, 5.5, 66, 36, 10, 0.2), vx: 6 },
    heavy: { ...makeMove("flipKick", 6, 12, 22, 12, 8, 52, 58, 16, 0.6), vx: -2.5, vy: -9 },
  },
  // Trent: Slide Groove (→↘↓↙← + A; a tap here, the hold is not built) and Groove Pull (↓↙← + X)
  Trent: {
    light: { ...makeMove("bassSlide", 8, 10, 20, 6, 5, 70, 40, 12, 0.2), vx: 6 },
    kick: makeMove("groovePull", 8, 4, 18, 6, 4, 62, 40, 14, 0.2),
  },
  // Sam: Cool Down (↓← + A), a shrug and a stick flurry
  Sam: {
    light: makeMove("samCoolDown", 6, 6, 18, 8, 5, 56, 40, 16, 0.2),
    heavy: makeMove("samBackHeavy", 10, 6, 22, 13, 8, 62, 70, 6, 0.6),
  },
  // Phil: Unemployed (↓← + X): a volley of coins across the screen (PHIL_COINS), on the coin spray frames of the coinPunch sheet (coinThrow)
  Phil: { kick: { ...makeMove("coinThrow", 6, 3, 16, 6, 4, 56, 40, 14, 0.2), proj: PHIL_COINS } },
  Dummy: DUMMY_BACK_SPECIALS,
  // Zach: Backstrum Hop: hops back while swinging the guitar down (down-back + A)
  Zach: { light: { ...makeMove("backstrumHop", 6, 12, 22, 9, 6, 50, 60, 12, 0.5), vx: -2.8, vy: -9.5 } },
  // Amber: Thread the Needle: a needle on a thread snags their feet, knocks them flat and reels them in
  Amber: { light: { ...makeMove("threadPull", 8, 2, 34, 0, 0, 0, 0, 0, 0), proj: { anim: "needles", speed: 10, dmg: 5, kb: 0.5, life: 34, w: 44, h: 16, yOff: 58, snare: 28 } } },
  // Donny: Backflip Kick: flips backward off the ground and kicks them (down-back + B)
  Donny: { heavy: { ...makeMove("backflipKick", 6, 12, 22, 12, 8, 52, 58, 16, 0.6), vx: -2.5, vy: -9 } },
  // JT: Backbeat Hop: hops backward with the sticks out and lashes a kick (down-back + A)
  JT: { light: { ...makeMove("backbeatHop", 6, 12, 22, 11, 7, 50, 60, 12, 0.5), vx: -2.8, vy: -9.5 } },
  // Hew: Feedback Hop: a backward hop with the bass screaming feedback (down-back + B)
  Hew: { heavy: { ...makeMove("feedbackHop", 7, 12, 22, 14, 9, 52, 60, 14, 0.6), vx: -2.8, vy: -9.5 } },
  // Jackson: Fretboard Reach: a grounded lunge with the guitar neck out (down-back + A)
  Jackson: { light: makeMove("fretboardReach", 6, 6, 20, 9, 6, 56, 60, 6, 0.4) },
  // Johnny: Shred Kick: a quick kick out of the shred stance (down-back + A)
  Johnny: { light: makeMove("shredKick", 6, 6, 18, 9, 6, 50, 50, 20, 0.2) },
  // Bird: Crowd Surf: throws himself backward into the crowd (down-back + A)
  Bird: { light: { ...makeMove("crowdSurf", 7, 10, 22, 12, 7, 52, 60, 10, 0.5), vx: -2, vy: -7 } },
  // Greg: Roller Lunge: a wide roller swing out in front (down-back + B)
  Greg: { heavy: makeMove("rollerLunge", 9, 6, 22, 14, 9, 60, 50, 10, 0.5) },
  // Stan Lee: Drum Dive: dives low and sweeps the sticks (down-back + B)
  "Stan Lee": { heavy: makeMove("drumDive", 10, 6, 22, 14, 9, 56, 40, 0, 0.4) },
  // Buddy Harley: Format C: he breaks into ones and zeros (digitalEffect.js) and can't be hit, grabbed or attack for
  // DIGITAL_FRAMES (five seconds). Walking and jumping still work. The wind-up is this move; digital starts the effect.
  // No melee box (reach 0), so the wind-up can't hit anyone.
  // Binary Time (↓← + A): he kneels and slaps the floor, binary tiles light up along it. A low hit, so it catches a crouching opponent
  "Buddy Harley": {
    light: { ...makeMove("binaryTime", 10, 10, 22, 7, 4.5, 58, 40, 0, 0.2), slowFoe: BINARY_SLOW_FRAMES },
    heavy: { ...makeMove("digitalWindup", 18, 1, 12, 0, 0, 0, 0, 0, 0), digital: DIGITAL_FRAMES },
    // Rubik's Throw (↓← + X): he throws a cube. The throw is the wind-up (no melee box); the cube flies on release (proj).
    // A cube that hits freezes the fighter in an ice block (ice: true, see applyHit). Only Buddy's hits break the ice.
    kick: { ...makeMove("rubiksThrow", 12, 1, 16, 0, 0, 0, 0, 0, 0), proj: { anim: "rubiksCube", speed: 8, dmg: 6, kb: 3, life: 90, w: 60, h: 60, yOff: -20, ice: true } },
  },
};

// Halvorsen's specials (↓→ + button): a card flick that lunges in, a rising uppercut, and a lunging kick
const HALVORSEN_SPECIALS = {
  light: { ...makeMove("special1", 8, 4, 18, 8, 5, 60, 40, 20, 0.3), vx: 4 },
  heavy: makeMove("uppercut", 9, 5, 22, 14, 9, 50, 80, -10, 1.1),
  kick: { ...makeMove("kick", 6, 6, 16, 10, 6.5, 62, 30, 28, 0.15), vx: 5 },
};

// Buddy Harley's ↓→ specials are Donny's own moves, with Donny's frame data and art (the sheets are in sheets.js).
// Spin Kick (↓→ + X) is Donny's spin kick. Spinning Uppercut (↓→ + B) is Donny's rising spin uppercut (his ↑ + A jump-in),
// so it lifts Buddy the same way.
const BUDDY_SPECIALS = {
  kick: { ...makeMove("spinKick", 5, 24, 14, 14, 7, 54, 54, 6, 0.5), vx: 6.4, vy: -8.4, spin: true },
  heavy: { ...makeMove("uppercut", 4, 10, 22, 12, 7.5, 46, 74, -14, 1.25), vx: 2.2, vy: -11.5 },
  // Punk Rock 101 (↓→ + A): a range attack. The fist and chord come first, then a purple ring leaves the guitar and swells as it flies (proj.grow).
  // Anyone right beside him when it goes off is shoved back (proj.push: a burst of radius 80 around Buddy, no damage).
  light: { ...makeMove("punkRock101", 6, 1, 22, 0, 0, 0, 0, 0, 0), proj: { anim: "punkRing", speed: 6.5, dmg: 8, kb: 5.5, life: 70, w: 40, h: 40, yOff: 22, grow: 0.5, hue: 285, push: { r: 80, kb: 4.5, dmg: 0 } } },
};

// Don Yeti's down-forward specials. Note Shot (↓→ + A): a music note flies from the guitar, its letter picked from a pool. Record Player
// (↓→ + B): a flying guitar spin that turns flat at the foe like the spin kick (the spin runs on recordPlayer in fighter.js).
// Spin Kick (↓→ + X) is Donny's own, frame data and all.
const DON_SPECIALS = {
  // the note shot: one music note launched from the guitar, its letter name drawn from the pool (A to G); only one is in the air at a time
  light: { ...makeMove("donStrum", 8, 1, 22, 0, 0, 0, 0, 0, 0), proj: { anim: "donNote", pool: ["A", "B", "C", "D", "E", "F", "G"], solo: true, speed: 7.5, dmg: 9, kb: 5, life: 80, w: 40, h: 52, yOff: 10 } },
  heavy: { ...makeMove("recordPlayer", 5, 20, 14, 13, 7.5, 54, 54, 6, 0.5), vx: 6, vy: -8, spin: true },
  kick: { ...makeMove("spinKick", 5, 24, 14, 14, 7, 54, 54, 6, 0.5), vx: 6.4, vy: -8.4, spin: true },
};
// Fretboard Rush (→→ + A) closes the gap and strikes; Spinning Guitar Swing (→→ + X) is one full turn that launches
const DON_RUSH = { ...makeMove("donRush", 10, 3, 20, 10, 5, 62, 60, 10, 0.2), rush: true };
const DON_SPIN = { ...makeMove("donSpin", 9, 6, 22, 16, 8, 70, 60, 10, 0.3), vx: 3 };

// Phil's down-forward specials. Bonfire (↓→ + A): a burning log thrown forward (the flying log is the burningLog sheet, its fire the bonfire sheet).
// Phildozer (↓→ + B): a charge that bulldozes forward through the crowd.
const PHIL_SPECIALS = {
  light: { ...makeMove("bonfire", 6, 1, 9, 0, 0, 0, 0, 0, 0), proj: { anim: "burningLog", speed: 7, dmg: 9, kb: 5, life: 80, w: 84, h: 56, yOff: 18 } },
  heavy: { ...makeMove("phildozer", 6, 20, 10, 12, 8, 60, 60, 20, 0.2), vx: 6.5 },
  // Guitar Strike (↓→ + X): the guitar swung down in front (the guitarStrike sheet)
  kick: { ...makeMove("guitarStrike", 6, 3, 12, 10, 6, 60, 56, 10, 0.3) },
};

// J.E.D.'s down-forward specials. Profane Humor (↓→ + A): he jeers and points. A hit stuns the foe for 40 frames (stun, set in fighter.js);
// the stun stars are baked into sheet frames 5 and 6. Guitar Smash (↓→ + B): a lunge into the big smash on the guitarSmash sheet. Spinning
// Backhand (↓→ + X): a spinning backhand, its hit on the spin (spin, as Buddy's spin kick).
const JED_SPECIALS = {
  light: { ...makeMove("profaneHumor", 10, 4, 26, 3, 2, 48, 60, 14, 0.2), stun: 40 },
  heavy: { ...makeMove("guitarSmash", 9, 6, 22, 14, 8, 62, 56, 12, 0.5), vx: 4.5 },
  kick: { ...makeMove("spinningBackhand", 8, 8, 16, 12, 6.5, 58, 56, 10, 0.4), vx: 2, spin: true },
};

// J.E.D.'s forward-forward special (→ → + K, fighter.js hasDoubleForward): Feedback. He strums, and a wave of red and white sonic rings
// rolls out at chest height. The strum is the grasshopper sweep, timed so its hit frame (frame 3) lands on the release (startup 20 of
// 30 ticks). The rings are the feedback sheet at its own 132 px width; artDy -22 centres them on the hitbox. Speed, damage and
// reach are placeholders to tune by feel.
// → → + B: the Jedro Driver, a flying dive forward. Crouch + B is the low chop, so the driver takes the forward-forward slot instead.
// Phil's Psycho Crusher is a high hop (vy -10.5), and from the floor its box sits above a standing foe's head for most of the flight, so
// it misses. The Jedro is a flatter dive (vy -6, about 20 ticks in the air, ~180 px). Its box starts on frame 3 (tick 8), when he turns in
// toward the opponent, and runs through the dive. Placeholder numbers, tune by feel.
const JED_FORWARD_SPECIALS = {
  heavy: { ...makeMove("psychoDriver", 8, 8, 4, 13, 8, 70, 70, -4, 0.9), vx: 9, vy: -6 },
  kick: { ...makeMove("grasshopperShot", 20, 2, 8, 0, 0, 0, 0, 0, 0), proj: { anim: "feedback", speed: 7, dmg: 6, kb: 3, life: 100, w: 60, h: 60, yOff: -10, drawW: 132, artDy: -22 } },
};

// Sam's rush and spin, double-forward + button (fighter.js hasDoubleForward)
// Drum Rush (→→ + A): he rushes in and finishes with a crash (rush closes the gap; the strike stays on the foe)
const SAM_DRUM_RUSH = { ...makeMove("samDrumRush", 10, 3, 20, 10, 5, 62, 60, 10, 0.2), rush: true };
// Cymbal Spin (→→ + X): one full turn with the cymbal, sweeping the foe and launching them
const SAM_CYMBAL_SPIN = { ...makeMove("samCymbalSpin", 9, 6, 22, 16, 8, 70, 60, 10, 0.3), vx: 3 };

// Trent's rush and spin, double-forward + button, the same shape as Sam's
// Bass Rush (→→ + A): he lunges in and strikes with the bass (rush closes the gap; the strike stays on the foe)
const TRENT_BASS_RUSH = { ...makeMove("trentBassRush", 10, 3, 20, 10, 5, 62, 60, 10, 0.2), rush: true };
// Spinning Bass Swing (→→ + X): one full turn with the bass, sweeping the foe and launching them
const TRENT_BASS_SPIN = { ...makeMove("trentBassSpin", 9, 6, 22, 16, 8, 70, 60, 10, 0.3), vx: 3 };

// Donny's Encore Dash (→→ + X): a rush forward with the guitar trail (the encoreDash sheet). Numbers are a first-pass guess.
const DONNY_ENCORE_DASH = { ...makeMove("encoreDash", 5, 4, 14, 8, 6, 64, 50, 22, 0.2), vx: 6 };
// Zach's Ding Ding (→→ + A): a strum swung out in front (the dingDing sheet). Numbers are a first-pass guess.
const ZACH_DING_DING = makeMove("dingDing", 7, 4, 16, 9, 6, 58, 56, 14, 0.3);
export const FORWARD_SPECIALS = { Ninja: NINJA_FORWARD, "White Ninja": NINJA_FORWARD, "Don Yeti": { light: DON_RUSH, kick: DON_SPIN }, "J.E.D.": JED_FORWARD_SPECIALS, Sam: { light: SAM_DRUM_RUSH, kick: SAM_CYMBAL_SPIN }, Trent: { light: TRENT_BASS_RUSH, kick: TRENT_BASS_SPIN }, Donny: { kick: DONNY_ENCORE_DASH }, Zach: { light: ZACH_DING_DING } };

// Trent: two projectile specials, a rhythm-motion heavy, and the back specials above (BACK_SPECIALS)
const TRENT_SPECIALS = {
  // Bassline Pulse (↓↓→ + A): two sonic rings roll out along the floor
  light: { ...makeMove("bassPulse", 8, 1, 22, 0, 0, 0, 0, 0, 0), proj: { anim: "bassPulse", speed: 8, dmg: 9, kb: 4, life: 80, w: 80, h: 72, yOff: 16 } },
  // Bass Pop Shot (↓↘→ + X): a blue shockwave off the bass
  kick: { ...makeMove("bassPop", 8, 1, 20, 0, 0, 0, 0, 0, 0), proj: { anim: "bassPop", speed: 6, dmg: 11, kb: 6, life: 60, w: 96, h: 72, yOff: 14 } },
  // Rhythm Breaker (↓ ↓ → ↘ ↓ ↙ ← + B): one heavy strike that launches; the multi-hit string is not built yet
  heavy: { ...makeMove("rhythmBreaker", 4, 14, 24, 16, 9, 70, 60, 8, 0.2), motion: "rhythm" },
};
// Sam: Rimshot (↓→ + B), a stick slammed on the rim
const SAM_SPECIALS = {
  heavy: makeMove("special1", 9, 5, 22, 14, 9, 60, 80, -6, 0.8),
  // Cymbal Toss (↓→ + A): a spinning cymbal across the floor
  light: { ...makeMove("samCymbalThrow", 8, 1, 22, 0, 0, 0, 0, 0, 0), proj: { anim: "samCymbal", speed: 7, dmg: 9, kb: 4.5, life: 90, w: 88, h: 64, yOff: 14 } },
  // Stick Throw (↓→ + X): a drumstick spinning end over end
  kick: { ...makeMove("samStickThrow", 9, 1, 22, 0, 0, 0, 0, 0, 0), proj: { anim: "samStick", speed: 9, dmg: 8, kb: 4, life: 70, w: 64, h: 64, yOff: 14 } },
};

// Ninja's down-forward special (↓→ + A): the shuriken. The wind-up and release are the ninjaShuriken sheet; the star itself is drawn in code (shuriken.js)
const NINJA_SPECIALS = {
  light: { ...makeMove("ninjaShuriken", 6, 1, 0, 0, 0, 0, 0, 0, 0), proj: NINJA_STAR_SPEC },
};
// Ronny's down-forward specials (SPECIALS). The keytar and belly, with kung fu in the kick. Each has his own sheet (sheets.js).
const RONNY_SPECIALS = {
  // Keytar Staff Strike: the keytar swung like a bo staff, a long poke
  light: makeMove("ronnyNoise", 6, 4, 16, 8, 5.5, 74, 60, 14, 0.2),
  // Belly Bounce: a bouncing belly ram that carries him forward
  heavy: { ...makeMove("ronnyZoning", 10, 6, 20, 14, 9, 60, 70, 10, 0.1), vx: 4, vy: -4 },
  // Crane Kick: a high spinning kick
  kick: { ...makeMove("ronnyTornado", 5, 24, 14, 14, 7, 54, 54, 6, 0.5), vx: 6.4, vy: -8.4, spin: true },
};
export const SPECIALS = { Ronny: RONNY_SPECIALS, "Don Yeti": DON_SPECIALS, "White Ninja": NINJA_SPECIALS, Ninja: NINJA_SPECIALS, Trent: TRENT_SPECIALS, Sam: SAM_SPECIALS, "J.E.D.": JED_SPECIALS, Phil: PHIL_SPECIALS,Dummy: DUMMY_SPECIALS, Halvorsen: HALVORSEN_SPECIALS, "Buddy Harley": BUDDY_SPECIALS, Zach: { light: { ...makeMove("special", 6, 1, 20, 0, 0, 0, 0, 0, 0), proj: { anim: "flame", speed: 7, dmg: 8, kb: 4, life: 70, w: 52, h: 44, yOff: 14 } }, kick: { ...makeMove("hairWhip", 9, 8, 20, 9, 5, 130, 52, 20, 0.2) }, heavy: { ...makeMove("stageDive", 6, 20, 22, 14, 7.5, 60, 50, 20, 0.5), vx: 7.2, vy: -7.5 } }, Bird: { light: { ...makeMove("micWhip", 9, 6, 18, 10, 5.5, 130, 40, 14, 0.3) }, heavy: { ...makeMove("cordSnag", 10, 6, 20, 6, -7, 155, 40, 16, 0) }, kick: { ...makeMove("stageDive", 6, 20, 22, 14, 7.5, 60, 50, 20, 0.5), vx: 7.2, vy: -7.5 } }, "Stan Lee": { light: { ...makeMove("blastBeat", 5, 14, 14, 13, 3.5, 62, 44, 16, 0.1) }, // Rolling Ruin: Stan crouches, tucks into a ball and bounces around the screen (projectile.ball, see projectiles.js).
heavy: { ...makeMove("rollingRuin", 9, 20, 18, 14, 7.5, 58, 46, 26, 0.4), vx: 8.4 }, kick: { ...makeMove("floorTom", 15, 1, 20, 0, 0, 0, 0, 0, 0), proj: { anim: "tomRing", speed: 6, dmg: 12, kb: 6.5, life: 70, w: 70, h: 30, yOff: 44, floor: true } } }, Amber: { light: { ...makeMove("needleToss", 9, 1, 15, 0, 0, 0, 0, 0, 0), proj: { anim: "needles", speed: 9.5, dmg: 7, kb: 3.5, life: 80, w: 56, h: 20, yOff: 22 } }, heavy: { ...makeMove("trophyWife", 13, 1, 18, 0, 0, 0, 0, 0, 0), proj: { anim: "trophy", speed: 5.6, dmg: 11, kb: 6, life: 120, w: 34, h: 40, yOff: 8, vy: -4.6, grav: 0.32 } }, kick: { ...makeMove("hemmedIn", 13, 1, 20, 0, 0, 0, 0, 0, 0), proj: { anim: "hoop", speed: 5.6, dmg: 6, kb: 1.5, life: 110, w: 34, h: 32, floor: true, stitch: 75 } } }, Johnny: { light: { ...makeMove("riffWave", 12, 1, 18, 0, 0, 0, 0, 0, 0), proj: { anim: "riffWave", speed: 7.4, dmg: 9, kb: 5, life: 85, w: 62, h: 34, yOff: 20 } }, heavy: { ...makeMove("cigFlick", 14, 1, 16, 0, 0, 0, 0, 0, 0), proj: { anim: "cigarette", speed: 6.4, dmg: 8, kb: 4.5, life: 110, w: 30, h: 22, yOff: 14 } }, kick: { ...makeMove("whammySlide", 6, 18, 16, 12, 6.5, 60, 40, 26, 0.3), vx: 6.2 } }, Greg: { light: { ...makeMove("madeToOrder", 11, 1, 18, 0, 0, 0, 0, 0, 0), proj: { anim: "shirt", speed: 5.6, dmg: 9, kb: 5, life: 120, w: 46, h: 44, yOff: 18 } }, heavy: { ...makeMove("inkSplash", 12, 1, 20, 0, 0, 0, 0, 0, 0), proj: { anim: "inkGlob", speed: 7.5, dmg: 7, kb: 3.5, life: 80, w: 54, h: 24, yOff: 26, ink: true } }, kick: { ...makeMove("bassBlast", 13, 1, 22, 0, 0, 0, 0, 0, 0), proj: { anim: "shockwave", speed: 6.2, dmg: 10, kb: 5.5, life: 80, w: 56, h: 34, yOff: 40, hue: 275 } } }, Jackson: { light: { ...makeMove("pickShot", 7, 1, 14, 0, 0, 0, 0, 0, 0), proj: { anim: "pick", speed: 9, dmg: 6, kb: 3.5, life: 80, w: 26, h: 20, yOff: 26 } }, heavy: { ...makeMove("slapbackEcho", 13, 1, 20, 0, 0, 0, 0, 0, 0), proj: { anim: "echo", speed: 6, dmg: 10, kb: 5.5, life: 85, w: 50, h: 70, yOff: 4 } }, kick: { ...makeMove("duckWalk", 6, 18, 16, 12, 6.5, 56, 40, 20, 0.3), vx: 5.6 } }, Donny: { kick: { ...makeMove("spinKick", 5, 24, 14, 14, 7, 54, 54, 6, 0.5), vx: 6.4, vy: -8.4, spin: true }, light: { ...makeMove("hatThrow", 10, 1, 18, 0, 0, 0, 0, 0, 0), proj: { anim: "hat", speed: 4.4, dmg: 8, kb: 4.5, life: 150, w: 44, h: 38, yOff: 20 } }, heavy: { ...makeMove("scream", 12, 1, 18, 0, 0, 0, 0, 0, 0), proj: { anim: "wave", speed: 7.5, dmg: 9, kb: 5, life: 80, w: 56, h: 74, yOff: 6 } } }, JT: { light: { ...makeMove("stickThrow", 10, 1, 18, 0, 0, 0, 0, 0, 0), proj: { anim: "drumstick", speed: 7.2, dmg: 8, kb: 4.5, life: 90, w: 40, h: 14, yOff: 28 } }, heavy: { ...makeMove("crashSlam", 14, 1, 22, 0, 0, 0, 0, 0, 0), proj: { anim: "shockwave", speed: 6.5, dmg: 11, kb: 6, life: 75, w: 56, h: 34, yOff: 40 } }, kick: { ...makeMove("kickRush", 6, 14, 18, 13, 7.5, 58, 34, 22, 0.35), vx: 7.5 } }, Hew: { light: { ...makeMove("bassToss", 10, 1, 18, 0, 0, 0, 0, 0, 0), proj: { anim: "bassToss", speed: 6.2, dmg: 9, kb: 5, life: 140, w: 60, h: 40, yOff: 24 } }, heavy: makeMove("groundSlam", 12, 6, 24, 18, 9.5, 78, 36, 38, 1.42), kick: { ...makeMove("bassSpin", 9, 20, 18, 14, 7, 74, 56, 8, 0.6), vx: 3.4 } } };

export const GRAB_CARRY = { ...makeMove("grab", 6, 6, 12, 3, 0, 72, 60, 6, 0), throwKind: "carry" };

export const GRAB_THROW = { ...makeMove("throw", 6, 6, 16, 14, 9, 72, 60, 6, 0), throwKind: "throw" };

// every move's name, for the controls screen, the pause list and the training lessons
export const MOVE_NAMES = { ronnyNoise: "Noise Ordinance", ronnyCoinToss: "Coin Toss", ronnyZoning: "Zoning Violation", ronnyTornado: "Tornado Eviction", ronnyLevitate: "Executive Levitation", ronnyDividend: "Dividend Drop", ronnyClosure: "Venue Closure", ninjaBladeStorm: "Blade Storm", ninjaWhiteStorm: "White Storm", samCoolDown: "Cool Down", samBackHeavy: "Back Slam", jedLeftHook: "Left Hook", psychoDriver: "Jedro Driver",jedRightHook: "Right Hook", grasshopperShot: "Grasshoppers", jedCrouchKick: "Low Kick", jedAirKick: "Air Kick", jedJumpKick: "Jump Kick", profaneHumor: "Profane Humor",guitarSmash: "Guitar Smash", spinningBackhand: "Spinning Backhand", muddyRails: "Muddy Rails", southernDraw: "Southern Draw", grasshopper: "Grasshoppers", jabCombo: "Jab Combo",kickCombo: "Kick Combo", rubiksThrow: "Rubik's Throw", punkRock101: "Punk Rock 101",binaryTime: "Binary Time", crescentSlash: "Crescent Slash", tabletSlam: "Tablet Slam", special1: "Pink Slip", micStandSlam: "Mic Stand Slam", backflipKick: "Backflip Kick", axeKick: "Axe Kick", backstrumHop: "Backstrum Hop", fireSpit: "Rock It Fuel", airSwing: "Stick Swing", rimshotDrop: "Rimshot Drop", backbeatHop: "Backbeat Hop", bassDrop: "Bass Drop", feedbackHop: "Feedback Hop", headstockDrop: "Headstock Drop", shredKick: "Shred Kick", cableDrop: "Cable Drop", crowdSurf: "Crowd Surf", bassOverhead: "Overhead Bass Drop", rollerLunge: "Roller Lunge", airStrum: "Air Strum", fretboardReach: "Fretboard Reach", stickJump: "Stick Jump", drumDive: "Drum Dive", threadPull: "Thread the Needle",micWhip: "Mic Whip", cordSnag: "Cord Snag", stageDive: "Stage Dive", blastBeat: "Blast Beat", rollingRuin: "Rolling Ruin", floorTom: "Floor Tom", needleToss: "Needle Toss", trophyWife: "Trophy Wife", hemmedIn: "Hemmed In", thimbleUppercut: "Thimble Uppercut", lightAttack: "Jab", heavyAttack: "Instrument Swing", kick: "Kick", grab: "Grab", crouchLight: "Low Jab", crouchHeavy: "Low Swing", sweep: "Sweep", jumpPunch: "Air Punch", jumpAttack: "Air Swing", jumpKick: "Air Kick", spinKick: "Spin Kick", scream: "Scream Wave", groundSlam: "Ground Slam", hatThrow: "Hat Throw", bassSpin: "Bass Spin", uppercut: "Spinning Uppercut", karateKick: "Karate Kick", supermanPunch: "Superman Punch", risingKnee: "Rising Knee", stickThrow: "Stick Throw", crashSlam: "Crash Slam", kickRush: "Kick Drum Rush", cymbalLeap: "Cymbal Leap", bassToss: "Guitar Toss", holyLight: "Holy Light", pickShot: "Pick Shot", slapbackEcho: "Slapback Echo", duckWalk: "Duck Walk Rush", upstroke: "Upstroke Uppercut", riffWave: "Riff Wave", cigFlick: "Cigarette Flick", whammySlide: "Whammy Slide", scissorKick: "Scissor Kick", bicycleKick: "Bicycle Kick", pinDrop: "Pin Drop", backKick: "Back Kick", special: "Flame of '94", digitalWindup: "Format C:", peggySue: "Peggy Sue" };

// the moves a training lesson teaches: every normal (stand, crouch, air), special, back special and jump-in,
// but never the ultimate or the shared grab. Each entry keeps the move object itself, so a landed hit can be matched to it.
export function lessonMoveList(id) {
  const table = MOVES[id];
  if (!table) {
    return [];
  }
  const letter = { light: "A", heavy: "B", kick: "X" };
  const nameOf = (m) => MOVE_NAMES[m.anim] ?? m.anim.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
  const out = [];
  const add = (move, input) => {
    if (move) {
      out.push({ move, name: nameOf(move), input });
    }
  };
  for (const pos of ["stand", "crouch", "air"]) {
    for (const btn of ["light", "heavy", "kick"]) {
      const where = pos === "stand" ? letter[btn] : pos === "crouch" ? `↓ + ${letter[btn]}` : `${letter[btn]} in the air`;
      add(table[pos]?.[btn], where);
    }
  }
  for (const btn of ["light", "heavy", "kick"]) {
    add(SPECIALS[id]?.[btn], `↓→ + ${letter[btn]}`);
  }
  for (const btn of ["light", "heavy", "kick"]) {
    add(FORWARD_SPECIALS[id]?.[btn], `→→ + ${letter[btn]}`);
  }
  for (const btn of ["light", "heavy", "kick"]) {
    add(BACK_SPECIALS[id]?.[btn], `↓← + ${letter[btn]}`);
  }
  for (const btn of ["light", "heavy", "kick"]) {
    add(JUMPINS[id]?.[btn], `↑ + ${letter[btn]}`);
  }
  return out;
}

export const ULTIMATE = { ...makeMove("special2", 16, 8, 30, 0, 0, 110, 70, 2, 0.3), ultimate: true };
// Circle of Fifths (Don Yeti's ultimate): the strum flurry, then the rose finish. The wheel behind him is drawn by circleFifths.js.
// The attack is the note volley: he hypnotizes the opponent (a frozen hearts halo) and sends 26 gold music notes at them. Each note takes
// its share of ULT_SHARE (classes.js: an ultimate takes ULT_SHARE of the foe's health when all its hits connect). The notes are spaced past
// the post-hit invulnerability (9 frames), and they can't be blocked.
// It is written out, not spread from ULTIMATE (a spread of a const declared later reads undefined). It has no ultimate flag and no melee box
// (reach 0), so no cinematic runs: the cinematic would add its own chip damage on top of the share.
export const DON_ULTIMATE = { anim: "ultimate", startup: 35, active: 5, recovery: 20, reach: 0, h: 0, yOff: 0, proj: { notes: true, n: 26, gap: 9, dmgFrac: ULT_SHARE / 26, kb: 0.3, speed: 9, unblockable: true } };
// Ninja's Blade Storm: a short flurry of blades in front of him. The White Ninja's version hits harder.
export const NINJA_ULTIMATE = { ...ULTIMATE, anim: "ninjaBladeStorm", startup: 18, active: 14, recovery: 26, share: ULT_SHARE, knockback: 6, reach: 100, h: 70, yOff: 2 };
// White Ninja's own ultimate, White Storm: a blink-cut rush straight into the foe, then the flurry (its own sheet, not Blade Storm's spin)
export const WHITE_NINJA_ULTIMATE = { ...ULTIMATE, anim: "ninjaWhiteStorm", startup: 12, active: 14, recovery: 22, rush: true, share: 0.45, knockback: 7, reach: 110, h: 70, yOff: 2 };

// Zach's Ego Drain: the same ultimate, plus a sound ring rolling out in front of him (egoDrain.js runs the cinematic after it hits)
export const ZACH_ULTIMATE = { ...ULTIMATE, egoDrain: true, proj: { anim: "soundRing", speed: 6, dmgFrac: 0.15, kb: 7, life: 70, w: 96, h: 96, yOff: 6 } };

// Bird's Open Mic: the same ultimate hit; openMic.js runs the cinematic after it connects
export const BIRD_ULTIMATE = { ...ULTIMATE, openMic: true };
// J.E.D.'s ultimate: Southern Draw (southernDraw.js runs the rest). Frames 1 to 3 are the scream: its wide box (reach 200) connects at
// tick 18, which drops the foe to their knees. Until then a hit on J.E.D. cancels it (applyHit). After it connects the move can't be
// interrupted: three yellow bolts fire from the solo, a beer can is drunk and smashed on his head, then the foe is launched.
// startup 18 + active 6 + recovery 36 = 60 ticks, so the sheet's frames run 6 ticks each.
export const JED_ULTIMATE = { ...ULTIMATE, anim: "southernDraw", startup: 18, active: 6, recovery: 36, reach: 200, h: 90, southernDraw: true };
// Stan's ultimate: Rolling Ruin. He tucks into a ball and bounces around the stage; the left stick steers it.
// Hits 1-3 are bounces; the 4th is a stick hit that sends them flying. He keeps bouncing afterwards.
// No `ultimate` flag: the bounces are plain hits, so they don't start the ULTIMATE cinematic each time.
const ROLLING_BALL = { anim: "rollingBall", ball: true, speed: 9, hop: 11, life: 300, w: 64, h: 80, dmgFrac: 0.1, kb: 5, stickShare: 0.1, stickKb: 16, hitCd: 18, budget: ULT_SHARE, standUp: makeMove("rollingRuinUp", 14, 0, 0, 0, 0, 0, 0, 0, 0) };
export const STAN_ULTIMATE = { ...makeMove("rollingRuinWindup", 18, 0, 0, 0, 0, 0, 0, 0, 0), proj: ROLLING_BALL };
// Donny: Rock It Fuel. He drinks, lights the zippo and spits a stream of fire (drawn in code, see projectiles.js)
export const DONNY_ULTIMATE = { ...ULTIMATE, anim: "rockItFuel", startup: 40, active: 8, recovery: 4, spit: { from: 10, to: 1 }, proj: { anim: "fireSpit", speed: 9, dmgFrac: ULT_SHARE, kb: 6, life: 40, w: 150, h: 70, yOff: -40, pierce: true } };
// Johnny: Rampage. He rocks out in front of the opponent, reappears behind them, drops in from above, drags on his cigarette
// and uppercuts them. Each step is an ordinary hit (no cinematic), and he can't be interrupted until the last step ends.
// The engine chains the steps (fighter.js): "at" says where he appears, "center" centers the box under him.
const RAMPAGE_FRONT = { ...makeMove("rampHeavy", 10, 6, 6, 6, 3, 60, 60, 14, 0.2), at: "front", rampage: true, share: 0.069 };
const RAMPAGE_BEHIND = { ...makeMove("rampKick", 8, 6, 6, 6, 3, 60, 60, 14, 0.2), at: "behind", rampage: true, share: 0.069 };
const RAMPAGE_ABOVE = { ...makeMove("rampDrop", 10, 8, 6, 9, 4, 70, 60, 60, -0.6), at: "above", rampage: true, center: true, share: 0.103 };
const RAMPAGE_DRAG = { ...makeMove("rampCig", 22, 0, 0, 0, 0, 0, 0, 0, 0), at: "front", rampage: true };
const RAMPAGE_UPPERCUT = { ...makeMove("rampRise", 6, 8, 20, 14, 12, 54, 80, 0, 0.9), at: "front", rampage: true, share: 0.159 };
export const JOHNNY_ULTIMATE = { ...RAMPAGE_FRONT, chain: [RAMPAGE_BEHIND, RAMPAGE_ABOVE, RAMPAGE_DRAG, RAMPAGE_UPPERCUT] };

// Greg: Spray and Pray. He hoists a pressure washer and blasts the opponent (a water jet, drawn in code) into the wall,
// then rushes in and finishes with a massive bass strike. Each step is an ordinary hit; he can't be interrupted until the last one ends.
// The spray's long recovery covers the jet's flight and the slide to the wall. "rush" closes in, "snap" keeps him on the opponent.
const SPRAY_STEP = { ...makeMove("sprayWash", 16, 0, 44, 0, 0, 0, 0, 0, 0), proj: { anim: "sprayJet", speed: 14, dmgFrac: 0.086, kb: 20, life: 40, w: 200, h: 40, yOff: 26 }, rampage: true };
const RUSH_STEP = { ...makeMove("rushDrop", 16, 0, 6, 0, 0, 0, 0, 0, 0), rush: true, rampage: true };
// the strike launches them straight up (launch = their rise speed), then Greg juggles them: see JUGGLE_HIT and fighter.js
const STRIKE_STEP = { ...makeMove("bassStrike", 8, 10, 24, 22, 16, 90, 110, 10, 0.25), snap: true, rampage: true, launch: 14, juggleStart: true, share: 0.314 };
// a juggle swing: Greg rises beside them and swings in the air (his jumpAttack swing). Two come on their own;
// any more need a press on time (fighter.js, JUGGLE_WINDOW)
export const JUGGLE_HIT = { ...makeMove("jumpAttack", 6, 4, 8, 5, 4, 70, 56, 8, 0), rampage: true, launch: 11, juggle: true };
export const GREG_ULTIMATE = { ...SPRAY_STEP, chain: [RUSH_STEP, STRIKE_STEP] };

// Amber: Best in Show, then a finisher if it lands. She leaps up over them (jumpAir) and rains needles straight down.
// The volley is a projectile, so the needles hit with their own damage; the leap and the drop keep her art (blonde hair included).
const AMBER_LEAP = { ...makeMove("jumpAir", 10, 0, 6, 0, 0, 0, 0, 0, 0), rise: true, rampage: true };
const AMBER_NEEDLES = { ...makeMove("needleToss", 14, 0, 52, 0, 0, 0, 0, 0, 0), hover: true, rampage: true, proj: { anim: "needleRain", drop: true, count: 5, gap: 10, spread: 30, vy: 12, dmgFrac: ULT_SHARE / 5, kb: 2, life: 34, w: 26, h: 44 } };
export const AMBER_ULTIMATE = { ...ULTIMATE, followUp: true, chain: [AMBER_LEAP, AMBER_NEEDLES] };

// Jackson: Echo Pedal. He kneels, opens a suitcase on the floor and clicks the pedalboard with his foot. Ghost copies of him
// pop out of the case in slow motion, then burst off at full speed: they run and hop at the opponent and each one kicks them once.
// The windup is the suitcase sheet (startup); the ghosts are released when it ends (proj.echo, see projectiles.js).
export const JACKSON_ULTIMATE = {
  ...makeMove("echoWindup", 40, 0, 20, 0, 0, 0, 0, 0, 0),
  rampage: true,
  proj: { anim: "echoGhost", echo: true, count: 6, gap: 9, dmgFrac: ULT_SHARE / 6, kb: 3, life: 170, w: 40, h: 90, speed: 11, hop: 9, slow: 16 },
};

// Hew: Sold-Out Tour. A biker bassist who practices hard and sells the band's merch: he rides in at the opponent,
// drills a flurry of licks, then tosses a volley of band tees down on them from above. Each step is an ordinary hit;
// he can't be interrupted until the last one ends. "rush" closes in, "hover" keeps him above the opponent for the toss.
const HEW_RUSH = { ...makeMove("hewRush", 14, 0, 6, 0, 0, 0, 0, 0, 0), rush: true, rampage: true };
const HEW_DRILL = { ...makeMove("hewDrill", 8, 5, 10, 5, 3, 60, 60, 10, 0), rampage: true, share: 0.036 };
const HEW_MERCH = { ...makeMove("throw", 14, 0, 52, 0, 0, 0, 0, 0, 0), hover: true, rampage: true, proj: { anim: "hewMerchTee", drop: true, count: 6, gap: 10, spread: 44, vy: 11, dmgFrac: 0.0436, kb: 2, life: 34, w: 30, h: 30 } };
// the finale after the toss: he runs off the side he's on and leaves the opponent flat on the floor; a black bike rides in
// from the far side, runs them over and rides off the same side he left by; then he runs back on from that side on foot
// (fighter.js placeFinale / tickFinale drive these. The steps' own startup/active are unused: they run on their own timing)
const FINALE_EXIT = { ...makeMove("hewRush", 0, 0, 2, 0, 0, 0, 0, 0, 0), rampage: true, finale: "exit" };
const FINALE_BIKE = { ...makeMove("hewRush", 0, 0, 2, 0, 0, 0, 0, 0, 0), rampage: true, finale: "bike", bike: { speed: 13, w: 170, h: 105, dmgFrac: 0.102, kb: 4, life: 110 } };
const FINALE_BACK = { ...makeMove("tagIn", 0, 0, 2, 0, 0, 0, 0, 0, 0), rampage: true, finale: "back" };
export const HEW_ULTIMATE = { ...HEW_RUSH, chain: [HEW_DRILL, HEW_MERCH, FINALE_EXIT, FINALE_BIKE, FINALE_BACK] };

// Buddy: Satellite Hijack. The first Q: a glitch-out (hackVanish), he goes to the far side of the stage away from the opponent
// (the "gone" step, hidden), then reappears there (hackReappear) and the satellite arms: LASER READY, two shots (fighter.js placeHack).
// Every later Q, at any time, fires one shot: he presses his watch first (watchPress), then the laser fires where the opponent
// was when Q was pressed (satellite.js). Every step is uninterruptible, like the other ultimates' steps.
// The glitch-out hits whoever is in front of him as he goes (damage 9, about a third of the ultimate's two laser shots, 2 x 12% of max HP).
// Its timing is unchanged: 2 startup + 4 active + 18 recovery = the old 24 ticks.
const HACK_WINDUP = { ...makeMove("special2", 16, 0, 0, 0, 0, 0, 0, 0, 0), rampage: true };
const HACK_VANISH = { ...makeMove("hackVanish", 2, 4, 18, 9, 4, 64, 60, 10, 0), rampage: true };
const HACK_GONE = { ...makeMove("idle", 0, 0, 12, 0, 0, 0, 0, 0, 0), rampage: true, hidden: true, hack: "gone" };
const HACK_REAPPEAR = { ...makeMove("hackReappear", 0, 0, 24, 0, 0, 0, 0, 0, 0), rampage: true, hack: "reappear" };
export const BUDDY_ULTIMATE = { ...HACK_WINDUP, chain: [HACK_VANISH, HACK_GONE, HACK_REAPPEAR] };
// one laser shot: the watch press, then the fire (the fire's recovery covers the reticle, the column and the burst)
const LASER_PRESS = { ...makeMove("watchPress", 0, 0, 24, 0, 0, 0, 0, 0, 0), rampage: true, watch: true };
const LASER_FIRE = { ...makeMove("idle", 0, 0, 58, 0, 0, 0, 0, 0, 0), rampage: true, laser: true };
export const BUDDY_LASER_SHOT = { ...LASER_PRESS, chain: [LASER_FIRE] };

// ultimates that throw a projectile instead of a plain melee box; everyone else uses ULTIMATE
// the name shown when an ultimate starts (fighter.js sets f.ultBanner; GameCanvas draws it, whether it hits, is blocked or misses)
export const ULTIMATE_NAMES = { Ronny: "Venue Closure", Ninja: "Blade Storm", "White Ninja": "White Storm", "J.E.D.": "Southern Draw", Halvorsen: "Final Notice",Zach: "Ego Drain", Bird: "Open Mic", "Stan Lee": "Rolling Ruin", Donny: "Rock It Fuel", JT: "Holy Light", Johnny: "Rampage", Greg: "Spray and Pray", Amber: "Best in Show", Jackson: "Echo Pedal", Hew: "Sold-Out Tour", Dummy: "Crash Test", "Buddy Harley": "Satellite Hijack", Sam: "Drum Solo", "Don Yeti": "Circle of Fifths", Phil: "Arrow Retreat", Trent: "Bassline Dominance" };

// Trent's ultimate: Bassline Dominance. The 10-frame solo (sheet dur 5, so 50 ticks): 6 frames of build-up (30 ticks), the bass waves
// out on frames 7 and 8 (10 ticks of active), then the recovery frames (10 ticks).
// bassWhip: the sound wave, the whip and the two slams (bassWhip.js runs the cinematic after the hit)
export const TRENT_ULTIMATE = { ...ULTIMATE, anim: "bassDominance", startup: 30, active: 10, recovery: 10, bassWhip: true };

// Sam's Drum Solo: the same hits as the generic ultimate; at the launch, drumFall.js takes Sam down through the air with the foe (GameCanvas.jsx)
export const SAM_ULTIMATE = { ...ULTIMATE, drumFall: true };

// Ronny's ultimate, Hostile Takeover: a corporate buyout, a belly-first slam worth ULT_SHARE (40%) of the foe's max health
const RONNY_ULTIMATE = { ...ULTIMATE, anim: "ronnyClosure", startup: 20, active: 12, recovery: 26, share: ULT_SHARE, knockback: 6, reach: 110, h: 80, yOff: 2 };
export const ULTIMATE_BY_FIGHTER = { Ronny: RONNY_ULTIMATE, Halvorsen: { ...ULTIMATE, share: ULT_SHARE }, Ninja: NINJA_ULTIMATE, "White Ninja": WHITE_NINJA_ULTIMATE, "Don Yeti": DON_ULTIMATE, Sam: SAM_ULTIMATE, Trent: TRENT_ULTIMATE, "J.E.D.": JED_ULTIMATE, Zach: ZACH_ULTIMATE,Bird: BIRD_ULTIMATE, Dummy: DUMMY_ULTIMATE,"Stan Lee": STAN_ULTIMATE,Donny: DONNY_ULTIMATE, Johnny: JOHNNY_ULTIMATE, Greg: GREG_ULTIMATE, Amber: AMBER_ULTIMATE, Jackson: JACKSON_ULTIMATE, Hew: HEW_ULTIMATE, "Buddy Harley": BUDDY_ULTIMATE };

const PHIL_COMBOS = ["A  —  Jab, then the Uppercut (it always follows)", "B  —  Medium Swing", "X  —  Back Kick (leg up, low)", "X, X  —  Second Back Kick", "X, X, X  —  Spinning Back Kick (knockdown)", "A, X  —  Jab, then Back Kick (the Uppercut drops out)", "A, X, B  —  Shoulder Charge (knockdown)", "A, then B after the Uppercut  —  Headbutt (knockdown)", "X, X, B  —  Heel Stomp (knockdown)", "Crouch + A / B  —  Low Guitar Swing / Phildo Crusher (headstomp, then a spinning missile across at them)","↓→A  —  Bonfire (throws a burning log)", "↓→B  —  Phildozer (charges and bulldozes through)", "↓→X / ↓←X  —  Guitar Strike / Unemployed (coin punch)","Up + A / B / X (jumping)  —  Rising Uppercut, Jump Swing, Jump Kick", "Carry, then B / X  —  Driver Slam (held overhead, driven down in front) / Powerbomb (hoisted, then dropped flat)"];

const JED_COMBOS = ["A  —  Left Hook, Right Hook, Uppercut (press A after each hit that lands; the uppercut knocks them down)", "B  —  Overhead Chop", "X  —  Kick", "Crouch + A / B / X  —  Low Jab / Low Chop / Low Kick", "↑ + A / B / X  —  Rising Swing / Jumping Chop / Jump Kick", "↓→A  —  Profane Humor (he jeers and points)", "↓→B  —  Guitar Smash (a lunge into a big smash)", "↓→X  —  Spinning Backhand", "↓←B  —  Grasshoppers (emery grasshoppers, low across the screen)", "↓←X  —  Muddy Rails (a spit at their feet)", "→→B  —  Jedro Driver (a flying dive forward)", "Q  —  Southern Draw (ultimate)"];

const DON_COMBOS = ["A, A, A  —  Guitar Jabs (three hits)", "B  —  Neck Swing", "X  —  Kick", "Crouch + A / B / X  —  Low Strum / Low Swing / Low Kick", "↑ + A / B / X  —  Air Jab / Air Smash / Air Kick", "↓→A  —  Strum Wave (a crescent of sound)", "↓→B  —  Record Player (flying guitar spin)", "↓→X  —  Spin Kick", "↓←A  —  Capo Slide (low slide)", "↓←B  —  Flip Kick (hurricanrana flip)", "→→A  —  Fretboard Rush", "→→X  —  Spinning Guitar Swing", "Carry + B  —  Hurricanrana", "Ultimate  —  Circle of Fifths"];
export const COMBOS = {
  Ronny: [
    "A, A, A  —  Compliance Jabs (three jabs, the terms read out loud)",
    "B  —  Budget Cut (a heavy belly shove)",
    "X  —  Cease and Desist (a kung fu side kick)",
    "↓→ + A  —  Noise Ordinance (the keytar swung like a bo staff)",
    "↓→ + B  —  Zoning Violation (a bouncing belly ram that carries him forward)",
    "↓→ + X  —  Tornado Eviction (a flying spin kick, Donny's tornado kick)",
    "↓← + A  —  Coin Toss (a volley of green pay-tokens across the screen)",
    "↓← + B  —  Executive Levitation (floats up over the foe, drops Invoice Rain, violet and neon energy)",
    "↓← + X  —  Dividend Drop (a belly splash from above)",
    "Ultimate  —  Venue Closure (the building is condemned, 40% of max health)",
  ],
 "Don Yeti": DON_COMBOS, "J.E.D.": JED_COMBOS, Phil: PHIL_COMBOS,Halvorsen: ["A, A, A  —  Tablet Jabs (three jabs)", "B  —  Crescent Slash (a wide swing from the shoulder)", "X  —  Kick (leg up, high)", "↓ + A / B / X  —  Low Jab, Low Swing, Sweep", "↓→A  —  Pink Slip (lunges in and flicks a card at them)", "↓→B  —  Uppercut (rising punch)", "↓→X  —  Lunge Kick", "Up + A / B / X (jumping)  —  Air Punch, Tablet Slam (drives the tablet down on them), Air Kick", "Q  —  Final Notice (a burst of fire)"], Dummy: ["↓→A  —  Airbag Roll (tumbles forward on the airbag)", "↓→B  —  Knee Slam (drives the knee up into them)", "↓→X  —  Bumper Check (lunging kick that shoves them back)", "↓←A  —  Crash Fall (falls back flat and slides out of reach)", "↓←B  —  Backflip Kick (flips off the floor and kicks)", "Up + B (jumping)  —  Crash Drop (drops onto them from above)", "Q  —  Crash Test (airbag rush, knee snap, then a shockwave that launches them)"], Zach: ["A, A, A  —  Jab, Jab, Fuzz Swipe", "X  —  Axe Kick (leg up, then chops down, long reach)", "↓←A  —  Backstrum Hop (hops back while swinging the guitar down)", "↓→X  —  Hair Whip (long reach across the screen)", "↓→A  —  Flame of '94 (fireball forward)", "Up + X (jumping)  —  Bicycle Kick (scissors both legs at them)", "Up + B (jumping)  —  Rising Knee", "Up + A (jumping)  —  Back Kick (flip kick)", "Q  —  Ego Drain (sound ring drains them away, then Zach's spinning uppercut sends them flying)"], Bird: ["A, A, A  \u2014  Jab, Jab, Mic Smash", "\u2193\u2192A  \u2014  Mic Whip (long reach)", "\u2193\u2192B  \u2014  Cord Snag (yanks them in)", "\u2193\u2192X  \u2014  Stage Dive", "\u2193\u2192B, A, A, A  \u2014  Snag them in, then beat on them", "Q  \u2014  Open Mic (runs past them and hangs them from the cord, then a four-hit combo, a cord cut and an elbow drop)", "Up + B (jumping)  —  Cable Drop (mic cable overhead, then a low hit)", "↓← A  —  Crowd Surf (dives back into the crowd)"], "Stan Lee": ["A, A, A  \u2014  Jab, Swipe, Double-Stick Crash", "\u2193\u2192A  \u2014  Blast Beat (stick flurry)", "\u2193\u2192B  \u2014  Rolling Ruin (rolls into them)", "\u2193\u2192X  \u2014  Floor Tom (butt-drop shockwave)", "X, \u2193\u2192B  \u2014  Kick into Rolling Ruin", "Q  \u2014  Rolling Ruin (tucks into a ball you steer with the left stick; every 4th bounce is a stick hit that sends them flying)", "Up + B (jumping)  —  Stick Jump (leaps, then crashes the sticks down)", "↓← B  —  Drum Dive (dives low and sweeps the sticks)"], Amber: ["A, A, A  \u2014  Jab, Jab, Thimble Poke", "\u2193\u2192A  \u2014  Needle Toss", "\u2193\u2192B  \u2014  Trophy Wife (lobbed trophy)", "\u2193\u2192X  \u2014  Hemmed In (stitches their feet in place)", "\u2193\u2190A  \u2014  Thread the Needle (snags their feet and reels them in)", "\u2193\u2192X, \u2193\u2192B  \u2014  Hem them in, then drop a trophy on them", "Up + B (jumping)  —  Pin Drop (drops a pin on them from above)", "Q  \u2014  Best in Show (then leaps and rains needles down on them)"], Johnny: ["Q  \u2014  Rampage (rocks out in front, reappears behind, drops from above, cig drag, uppercut)", "A, A, A  \u2014  Jab, Jab, Headstock Poke", "\u2193\u2192A  \u2014  Riff Wave (sound blast)", "\u2193\u2192B  \u2014  Cigarette Flick (it explodes)", "\u2193\u2192X  \u2014  Whammy Slide (knee slide)", "X, \u2193\u2192X  \u2014  Kick into Whammy Slide", "Q  \u2014  Smoko", "Up + B (jumping)  —  Headstock Drop (guitar overhead, then a low sweep)", "↓← A  —  Shred Kick (quick kick out of the shred stance)"], Greg: ["Q  \u2014  Spray and Pray (pressure washer into the wall, then a bass strike that launches them and Greg juggles them in the air)", "A, A, A  \u2014  Jab, Jab, Squeegee Swipe", "A, B  \u2014  Jab into Rick Swing", "\u2193\u2192A  \u2014  Made to Order (flaming shirt)", "\u2193\u2192B  \u2014  Ink Splash (inked fighters walk slower)", "\u2193\u2192X  \u2014  Low End ground wave", "\u2193A, \u2193\u2192X  \u2014  Low Jab into Low End", "Up + B (jumping)  —  Overhead Bass Drop (bass overhead, then slams down)", "↓← B  —  Roller Lunge (wide roller swing out front)"], Jackson: ["Q  \u2014  Echo Pedal (suitcase, pedalboard, ghost copies run and hop in and kick them)", "A, A, A, B  \u2014  Downstroke Jabs into Power Chord", "A, X, \u2193\u2192A  \u2014  Jab, Creeper Kick, Pick Shot", "X, \u2193\u2192X  \u2014  Kick into Duck Walk Rush", "\u2193A, \u2193\u2192B  \u2014  Low Jab into Slapback Echo", "Up + B (jumping)  —  Air Strum (guitar swung low into a jump kick)", "↓← A  —  Fretboard Reach (grounded lunge with the neck out)"], JT: ["A, A, A, B  \u2014  Stick Flurry into Crash", "X, B  \u2014  Kick into Crash", "A, X, \u2193\u2192A  \u2014  Jab, Kick, Stick Throw", "\u2193A, \u2193\u2192B  \u2014  Low Jab into Crash Slam", "X, \u2193\u2192X  \u2014  Kick into Kick Drum Rush", "Q (hold a direction)  \u2014  Holy Light", "Up + B (jumping)  —  Rimshot Drop (sticks come down on them from above)", "↓← A  —  Backbeat Hop (hops back and lashes out)"], Donny: ["A, A, A, B  \u2014  Frontman Flurry", "X, B  \u2014  Kick into Swing", "Q  \u2014  Rock It Fuel (drinks, lights the zippo, spits fire)", "A, X, \u2193\u2192 B  \u2014  Jab, Kick, Scream Wave", "Up + B (jumping)  —  Mic Stand Slam (brings the mic stand down on them)", "↓← B  —  Backflip Kick (flips back off the floor and kicks)"], Hew: ["Q  \u2014  Sold-Out Tour (hog rush in, practice drill, merch toss from above, then he rides in on a bike and runs them over)", "A, A, B  \u2014  Jab, Jab, Overhead", "X, B, \u2193\u2192 B  \u2014  Kick, Overhead, Ground Slam", "\u2193A, \u2193B  \u2014  Low Jab into Low Swing", "X, \u2193\u2192X  \u2014  Kick into Bass Spin", "Up + B (jumping)  —  Bass Drop (raises the bass overhead and smashes down)", "↓← B  —  Feedback Hop (hops back and shocks them)"] };

// Halvorsen's jump-ins (↑ + button): a jumping punch, the tablet slam, and a jumping kick
const HALVORSEN_JUMPINS = {
  light: { ...makeMove("jumpPunch", 4, 8, 14, 7, 4.5, 50, 44, 16, 0.3), vx: 2, vy: -11 },
  heavy: { ...makeMove("tabletSlam", 7, 8, 14, 13, 8.5, 56, 50, 12, 0.8), vx: 3, vy: -9 },
  kick: { ...makeMove("jumpKick", 5, 12, 16, 11, 6.5, 60, 30, 30, 0.2), vx: 5, vy: -8 },
};

// Peggy Sue (↑ + B): he leaps with the guitar overhead and smashes down (peggySue sheet, landing ring).
// He hangs at the top of the leap for PEGGY_HANG frames (fighter.js holds his fall), so the overhead pose reads, then smashes.
// The hang is part of the startup, so the strip also plays slower across it (the animator spreads frames over the move).
const PEGGY_HANG = 75;
const BUDDY_JUMPINS = {
  heavy: { ...makeMove("peggySue", 10 + PEGGY_HANG, 10, 20, 14, 10, 48, 70, -6, 1.0), vx: 3, vy: -6, hang: PEGGY_HANG },
};

// Phil's jump-ins (↑ + button): a rising uppercut, a jumping guitar swing and a jump kick, all on sheets he already has
const PHIL_JUMPINS = {
  light: { ...makeMove("uppercut", 4, 10, 22, 12, 7.5, 46, 74, -14, 1.25), vx: 2, vy: -11 },
  heavy: { ...makeMove("lightAttack2", 6, 10, 20, 12, 8, 52, 58, 6, 0.8), vx: 3, vy: -9 },
  kick: { ...makeMove("jumpKick", 5, 14, 18, 11, 6, 60, 30, 24, 0.2), vx: 5, vy: -8 },
};

// J.E.D.'s jump-ins (↑ + button): a rising swing, a jumping overhead chop and a jumping kick (air swing art until his kick is cut)
const JED_JUMPINS = {
  light: { ...makeMove("jumpAttack", 4, 10, 20, 10, 6.5, 50, 60, 6, 0.6), vx: 2, vy: -10 },
  heavy: { ...makeMove("heavyAttack", 6, 10, 20, 14, 8, 56, 56, 8, 0.7), vx: 3, vy: -9 },
  kick: { ...makeMove("jedJumpKick", 5, 14, 18, 11, 6, 60, 30, 24, 0.2), vx: 5, vy: -8 },
};

export const JUMPINS = { "J.E.D.": JED_JUMPINS, Phil: PHIL_JUMPINS,Halvorsen: HALVORSEN_JUMPINS, Dummy: DUMMY_JUMPINS, "Buddy Harley": BUDDY_JUMPINS, Zach: { light: { ...makeMove("backKick", 4, 10, 18, 8, 5.5, 50, 40, 20, 0.2), vx: 2.5, vy: -11.5 }, heavy: { ...makeMove("risingKnee", 6, 12, 20, 14, 8.5, 42, 52, 10, 0.9), vx: 4.2, vy: -10 }, kick: { ...makeMove("bicycleKick", 5, 14, 18, 12, 7, 70, 60, 14, 0.5), vx: 5.5, vy: -10, riseWindow: 18 } }, Bird: { light: { ...makeMove("uppercut", 4, 10, 22, 12, 7.5, 46, 74, -14, 1.25), vx: 2.2, vy: -11.5 }, heavy: { ...makeMove("cableDrop", 7, 10, 20, 12, 8, 46, 70, -6, 1.0), vx: 3, vy: -8.5 }, kick: { ...makeMove("karateKick", 5, 14, 18, 11, 6, 60, 30, 24, 0.2), vx: 6.4, vy: -6.2 } }, "Stan Lee": { light: { ...makeMove("crouchHeavy", 5, 10, 22, 13, 8, 44, 80, -16, 1.25), vx: 1.8, vy: -11 }, heavy: { ...makeMove("stickJump", 7, 10, 20, 14, 9, 48, 70, -6, 1.0), vx: 3, vy: -8.5 }, kick: { ...makeMove("jumpAttack", 6, 14, 20, 13, 7, 64, 34, 22, 0.3), vx: 6.6, vy: -6.4 } }, Amber: { light: { ...makeMove("thimbleUppercut", 4, 10, 20, 12, 7.5, 40, 80, -18, 1.2), vx: 2, vy: -11.6 }, kick: { ...makeMove("risingKnee", 5, 12, 18, 13, 7, 40, 52, 10, 0.9), vx: 5.4, vy: -9.6 }, heavy: { ...makeMove("pinDrop", 7, 10, 20, 12, 8, 44, 70, -6, 1.0), vx: 3.6, vy: -8 } }, Jackson: { light: { ...makeMove("upstroke", 4, 10, 22, 12, 7.5, 46, 74, -14, 1.25), vx: 2, vy: -11.5 }, heavy: { ...makeMove("airStrum", 7, 10, 20, 12, 8, 46, 70, -6, 1.0), vx: 3, vy: -8.5 }, kick: { ...makeMove("scissorKick", 5, 14, 18, 11, 6, 60, 30, 24, 0.2), vx: 6, vy: -6.6 } }, JT: { light: { ...makeMove("cymbalLeap", 5, 10, 20, 12, 7.5, 46, 70, -10, 1.2), vx: 2, vy: -11 }, kick: { ...makeMove("jumpKick", 5, 14, 18, 11, 6, 60, 30, 24, 0.2), vx: 6, vy: -6 }, heavy: { ...makeMove("rimshotDrop", 7, 10, 20, 12, 8, 46, 70, -6, 1.0), vx: 3, vy: -8.5 } }, Donny: { light: { ...makeMove("uppercut", 4, 10, 22, 12, 7.5, 46, 74, -14, 1.25), vx: 2.2, vy: -11.5 }, kick: { ...makeMove("karateKick", 5, 14, 18, 11, 6, 60, 30, 24, 0.2), vx: 6.4, vy: -6.2 }, heavy: { ...makeMove("micStandSlam", 8, 10, 20, 14, 9, 50, 64, 0, 0.9), vx: 3, vy: -9.5 } }, Johnny: { light: { ...makeMove("risingHeadstock", 4, 10, 20, 12, 7.5, 40, 80, -18, 1.2), vx: 2, vy: -11.6 }, heavy: { ...makeMove("headstockDrop", 7, 10, 20, 12, 8, 46, 70, -6, 1.0), vx: 3, vy: -8.5 }, kick: { ...makeMove("risingKnee", 5, 12, 18, 13, 7, 40, 52, 10, 0.9), vx: 5.4, vy: -9.6 } }, Greg: { light: { ...makeMove("risingHeadstock", 5, 10, 22, 13, 8, 44, 80, -18, 1.25), vx: 1.8, vy: -11.2 }, heavy: { ...makeMove("bassOverhead", 7, 10, 20, 14, 9, 48, 70, -6, 1.0), vx: 3, vy: -8.5 }, kick: { ...makeMove("risingKnee", 6, 12, 20, 14, 7.5, 42, 52, 10, 0.9), vx: 5, vy: -9.2 } }, Hew: { light: { ...makeMove("supermanPunch", 6, 14, 22, 15, 8.5, 60, 34, 10, 0.35), vx: 7.2, vy: -5 }, kick: { ...makeMove("risingKnee", 6, 12, 20, 14, 7.5, 42, 52, 10, 0.9), vx: 5.2, vy: -9.5 }, heavy: { ...makeMove("bassDrop", 7, 10, 20, 14, 9, 48, 70, -6, 1.0), vx: 3, vy: -8.5 } } };
