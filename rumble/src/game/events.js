

const handlers = { hit: [], jump: [], land: [], tag: [], meterFull: [] };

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
}
