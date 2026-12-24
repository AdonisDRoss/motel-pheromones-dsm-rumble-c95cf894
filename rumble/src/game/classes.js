// Weight classes, from the band roles on the fighters' cards.
//   MID   (guitar players, and JT): the baseline. Normal speed, normal hits, normal toughness. The guitar players build groove a bit slower (METER_GAIN_BY_FIGHTER).
//   HEAVY (bass players, and Stan the tank): slower, hit harder, shrug off light attacks and kicks, harder to knock around.
//   LIGHT (Amber, Bird): fast, take more damage and fly further, but strike faster and build groove much quicker.
//   Buddy Harley is MID weight with LIGHT's speed: his walk and jump come from LIGHT's PROFILES entry, and his normals are quicker (MOVES in moves.js).
export const CLASS_BY_FIGHTER = {
  Donny: "mid", Jackson: "mid", Johnny: "mid", JT: "mid",
  Hew: "heavy", Greg: "heavy", "Stan Lee": "heavy", Dummy: "heavy", Zach: "mid",
  Amber: "light", Bird: "light", Ninja: "light", "White Ninja": "light",
  Phil: "mid", "J.E.D.": "heavy", Trent: "mid", Sam: "heavy", "Buddy Harley": "mid", "Don Yeti": "light", Ronny: "heavy",
};

export const CLASS_STATS = {
  light: { label: "LIGHT", dmgOut: 0.95, dmgIn: 1.05, lightKickIn: 1.05, kbIn: 1.05, meterGain: 1.35, perk: "fast · quicker attacks · builds groove 35% faster · takes 5% more damage" },
  mid: { label: "MID", dmgOut: 1, dmgIn: 1, lightKickIn: 1, kbIn: 1, meterGain: 1, perk: "all-rounder · normal speed, power and toughness" },
  heavy: { label: "HEAVY", dmgOut: 1, dmgIn: 1, lightKickIn: 0.75, kbIn: 0.85, meterGain: 1, perk: "slower · takes 25% less from light attacks and kicks · hard to knock back" },
};

export const classOf = (id) => CLASS_BY_FIGHTER[id] ?? "mid";
export const classStats = (id) => CLASS_STATS[classOf(id)];

// every ultimate takes ULT_SHARE of the foe's max health when all of its hits connect, whoever throws it. The White Ninja's
// share is set in moves.js. Hits that carry a share skip the class scaling (classDamage), so the number is the same for all.
export const ULT_SHARE = 0.4;
// no class dial is left on ultimates: the share does the balancing (the block chip still reads this)
export const ULT_DMG_BY_CLASS = {};
export const ultimateScale = (id) => ULT_DMG_BY_CLASS[classOf(id)] ?? 1;

// extra outgoing damage for individual fighters, on top of their class: a bit more than a plain mid,
// still under every heavy (heavy move tables run from 1.08 to 1.3)
export const DMG_OUT_BY_FIGHTER = { Zach: 1.05 };

// groove gain for individual fighters, on top of their class. The guitar players are mid class with JT (the drummer), and
// they build groove a bit slower than the baseline; JT keeps the baseline. 0.85 is the dial: lower it to slow them further.
export const GUITAR_METER_GAIN = 0.85;
export const METER_GAIN_BY_FIGHTER = {
  Donny: GUITAR_METER_GAIN, Jackson: GUITAR_METER_GAIN, Johnny: GUITAR_METER_GAIN, Zach: GUITAR_METER_GAIN,
  Phil: GUITAR_METER_GAIN, Trent: GUITAR_METER_GAIN,
};
export const meterGainOf = (id) => classStats(id).meterGain * (METER_GAIN_BY_FIGHTER[id] ?? 1);

// damage a hitbox does to a target after both fighters' classes
export function classDamage(hb, target) {
  if (hb.share !== undefined) {
    return target.maxHp * hb.share * (hb.owner?.dmgTier ?? 1);
  }
  // a hit with no damage number (a projectile spec with neither dmg nor dmgFrac) does nothing; it used to make NaN, which froze the match
  if (!Number.isFinite(hb.damage)) {
    return 0;
  }
  const id = hb.owner?.id;
  const out = classStats(id).dmgOut * (DMG_OUT_BY_FIGHTER[id] ?? 1) * (hb.owner?.dmgTier ?? 1);
  const tin = classStats(target.id);
  const kind = hb.owner?.attackKind;
  const vsLightKick = kind === "light" || kind === "kick";
  return hb.damage * out * (vsLightKick ? tin.lightKickIn : tin.dmgIn);
}
