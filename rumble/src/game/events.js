

const handlers = { hit: [], jump: [], land: [], tag: [], meterFull: [], ultimate: [], bounce: [], swing: [] };

export function onHit(fn) {
  handlers.hit.push(fn);
}

export function onJump(fn) {
  handlers.jump.push(fn);
}

export function onLand(fn) {
  handlers.land.push(fn);
}

export function onTag(fn) {
  handlers.tag.push(fn);
}

export function onMeterFull(fn) {
  handlers.meterFull.push(fn);
}

export function onUltimate(fn) {
  handlers.ultimate.push(fn);
}

export function onBounce(fn) {
  handlers.bounce.push(fn);
}

export function onSwing(fn) {
  handlers.swing.push(fn);
}

// an attack has just started: its kind is "light", "heavy" or "kick"
export function emitSwing(kind) {
  for (const h of handlers.swing) {
    h(kind);
  }
}

// a fighter has just unleashed their ultimate (by id)
export function emitUltimate(id) {
  for (const h of handlers.ultimate) {
    h(id);
  }
}

// Stan's Rolling Ruin ball has just bounced off a wall, the ceiling or the floor
export function emitBounce() {
  for (const h of handlers.bounce) {
    h();
  }
}

export function emitHit(e) {
  for (const h of handlers.hit) {
    h(e);
  }
}

export function emitJump() {
  for (const h of handlers.jump) {
    h();
  }
}

export function emitLand() {
  for (const h of handlers.land) {
    h();
  }
}

export function emitTag() {
  for (const h of handlers.tag) {
    h();
  }
}

export function emitMeterFull() {
  for (const h of handlers.meterFull) {
    h();
  }
}

export function clearAllHandlers() {
  handlers.hit.length = 0;
  handlers.jump.length = 0;
  handlers.land.length = 0;
  handlers.tag.length = 0;
  handlers.meterFull.length = 0;
  handlers.ultimate.length = 0;
  handlers.bounce.length = 0;
  handlers.swing.length = 0;
}
