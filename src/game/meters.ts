import { emitMeterFull } from "./events";
import {
  COMBO_WINDOW_FRAMES,
  Fighter,
  METER_MAX,
  RAGE_DECAY_PER_FRAME,
  RAGE_IDLE_FRAMES,
} from "./types";

/** Add meter to a fighter, latch full + emit cue on first cap. */
function addMeter(f: Fighter, amount: number) {
  if (f.ko) return;
  const before = f.meter;
  f.meter = Math.min(METER_MAX, f.meter + amount);
  if (!f.meterFull && before < METER_MAX && f.meter >= METER_MAX) {
    f.meterFull = true;
    emitMeterFull();
  }
}

/** Called when `attacker` lands a hit on `target` for `damage`. */
export function onHitLanded(attacker: Fighter, target: Fighter, damage: number) {
  // Combo bookkeeping (attacker)
  attacker.comboCount += 1;
  attacker.comboTimer = COMBO_WINDOW_FRAMES;
  const comboBonus = Math.min(8, (attacker.comboCount - 1) * 1.5);

  if (attacker.meterKind === "groove") {
    // Groove: builds on successful hits + bonus on combos
    addMeter(attacker, damage * 1.4 + comboBonus);
  } else {
    // Rage: builds when Bird DEALS damage
    addMeter(attacker, damage * 1.6);
    attacker.idleFrames = 0;
  }

  // Rage on the target if it's a Rage user (builds when taking damage too)
  if (target.meterKind === "rage" && !target.ko) {
    addMeter(target, damage * 1.2);
    target.idleFrames = 0;
  }
}

/** Per-frame meter tick: combo decay + Rage idle decay. */
export function tickMeters(fighters: Fighter[]) {
  for (const f of fighters) {
    // Combo timer
    if (f.comboTimer > 0) {
      f.comboTimer--;
      if (f.comboTimer === 0) f.comboCount = 0;
    }
    // Idle tracking (used by Rage decay)
    f.idleFrames++;

    if (f.meterKind === "rage" && !f.ko) {
      if (f.idleFrames > RAGE_IDLE_FRAMES) {
        if (f.meter > 0) {
          f.meter = Math.max(0, f.meter - RAGE_DECAY_PER_FRAME);
          if (f.meter < METER_MAX) f.meterFull = false;
        }
      }
    }

    // Glow pulse animation phase (for full meter)
    if (f.meterFull) f.glowPhase = (f.glowPhase + 0.12) % (Math.PI * 2);
    else f.glowPhase = 0;
  }
}

export function resetMeters(f: Fighter) {
  f.meter = 0;
  f.meterFull = false;
  f.idleFrames = 0;
  f.comboCount = 0;
  f.comboTimer = 0;
  f.glowPhase = 0;
}