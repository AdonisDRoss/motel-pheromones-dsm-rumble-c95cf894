// The danger zones of the stage's hazards, rebuilt every frame by the hazard ticks (hazards.js, trainHazards.js) for the CPU to mind
// (ai.js). A zone is the same rectangle the hazard's hit uses, so the CPU keeps out of exactly what would hit it:
//   ground:   a fighter standing or walking in it is hit. The CPU does not walk into one, and steps out of one it is in.
//   overhead: a fighter in the air whose body reaches into it is hit. The CPU does not jump up into one its jump would reach.
// Each frame starts empty (beginZones), so a hazard that is off, or not yet marked, leaves no zone behind.
let zones = { ground: [], overhead: [] };
// Footprints: the floor span each hazard covers whether or not it is hitting right now (a press between its slams, a vent
// that is off). The CPU does not use these. Satellite Hijack's reappear (fighter.js) uses them so Buddy never lands under one.
let footprints = [];

export function beginZones() {
  zones = { ground: [], overhead: [] };
  footprints = [];
}

export function markFootprint(x0, x1) {
  footprints.push({ x0, x1 });
}

export function currentFootprints() {
  return footprints;
}

export function markGround(x, y, w, h) {
  zones.ground.push({ x, y, w, h });
}

export function markOverhead(x, y, w, h) {
  zones.overhead.push({ x, y, w, h });
}

export function currentZones() {
  return zones;
}
