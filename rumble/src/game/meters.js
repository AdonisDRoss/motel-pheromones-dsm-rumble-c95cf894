import { emitMeterFull } from "./events";
import { meterGainOf } from "./classes";
import { COMBO_WINDOW_FRAMES, METER_MAX, RAGE_DECAY_PER_FRAME, RAGE_IDLE_FRAMES } from "./types";

function addMeter(f, amount) {
  if (f.ko) {
    return;
  }
  const before = f.meter;
  f.meter = Math.min(METER_MAX, f.meter + amount);
  if (!f.meterFull && before < METER_MAX && f.meter >= METER_MAX) {
    f.meterFull = true;
    emitMeterFull();
  }
}

// a blocked hit builds some groove for the blocker: this share of the damage (a landed hit fills the attacker at 1.4x)
const BLOCK_GROOVE = 0.5;

// every hit-driven build runs at this share of its old rate, so the ultimate meter fills about 20% slower (the Groove button is not scaled)
const HIT_BUILD = 0.8;

export function onHitLanded(attacker, target, damage, blocked = false) {
  attacker.comboCount += 1;
  attacker.comboTimer = COMBO_WINDOW_FRAMES;
  const comboBonus = Math.min(8, (attacker.comboCount - 1) * 1.5);
  if (attacker.meterKind === "groove") {
    // a blocked move builds no groove: only a move that lands fills the meter
    if (!blocked) {
      addMeter(attacker, (damage * 1.4 + comboBonus) * meterGainOf(attacker.id) * HIT_BUILD);
    }
  } else {
    addMeter(attacker, damage * 1.6 * meterGainOf(attacker.id) * HIT_BUILD);
    attacker.idleFrames = 0;
  }
  if (target.meterKind === "rage" && !target.ko) {
    addMeter(target, damage * 1.2 * HIT_BUILD);
    target.idleFrames = 0;
  }
  if (blocked && target.meterKind === "groove" && !target.ko) {
    addMeter(target, damage * BLOCK_GROOVE * meterGainOf(target.id) * HIT_BUILD);
  }
}

export function tickMeters(fighters) {
  for (const f of fighters) {
    if (f.comboTimer > 0) {
      f.comboTimer--;
      if (f.comboTimer === 0) {
        f.comboCount = 0;
      }
    }
    f.idleFrames++;
    if (f.meterKind === "rage" && !f.ko && f.idleFrames > RAGE_IDLE_FRAMES && f.meter > 0) {
      f.meter = Math.max(0, f.meter - RAGE_DECAY_PER_FRAME);
      if (f.meter < METER_MAX) {
        f.meterFull = false;
      }
    }
    if (f.meterFull) {
      f.glowPhase = (f.glowPhase + 0.12) % (Math.PI * 2);
    } else {
      f.glowPhase = 0;
    }
  }
}

export function resetMeters(f) {
  f.meter = 0;
  f.meterFull = false;
  f.idleFrames = 0;
  f.comboCount = 0;
  f.comboTimer = 0;
  f.glowPhase = 0;
}
