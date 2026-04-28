let trauma = 0;
const MAX_OFFSET = 22;

export function addTrauma(amount: number) {
  trauma = Math.min(1, trauma + amount);
}

export function tickShake(dt: number) {
  // dt in seconds
  trauma = Math.max(0, trauma - 1.5 * dt);
}

export function getShakeOffset(): { x: number; y: number; rot: number } {
  if (trauma <= 0) return { x: 0, y: 0, rot: 0 };
  const t = trauma * trauma;
  return {
    x: (Math.random() * 2 - 1) * MAX_OFFSET * t,
    y: (Math.random() * 2 - 1) * MAX_OFFSET * t,
    rot: (Math.random() * 2 - 1) * 0.025 * t,
  };
}

export function resetShake() {
  trauma = 0;
}