

let trauma = 0;

const MAX_OFFSET = 22;

export function addTrauma(amount) {
  trauma = Math.min(1, trauma + amount);
}

export function tickShake(dt) {
  trauma = Math.max(0, trauma - 1.5 * dt);
}

export function getShakeOffset() {
  if (trauma <= 0) {
    return { x: 0, y: 0, rot: 0 };
  }
  const t = trauma * trauma;
  return { x: (Math.random() * 2 - 1) * MAX_OFFSET * t, y: (Math.random() * 2 - 1) * MAX_OFFSET * t, rot: (Math.random() * 2 - 1) * 0.025 * t };
}

export function resetShake() {
  trauma = 0;
}
