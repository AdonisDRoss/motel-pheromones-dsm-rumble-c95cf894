

let _debug = false;

const subs = /* @__PURE__ */ new Set();

export function isDebug() {
  return typeof window < "u" && window.__GAME_DEBUG === true ? true : _debug;
}

function setDebug(v) {
  if (_debug !== v) {
    _debug = v;
    if (typeof window < "u") {
      window.__GAME_DEBUG = v;
    }
    for (const s of subs) {
      s(v);
    }
  }
}

export function toggleDebug() {
  setDebug(!isDebug());
}

export function onDebugChange(cb) {
  subs.add(cb);
  return () => subs.delete(cb);
}

export function attachDebugHotkey() {
  if (typeof window > "u") {
    return () => {
    };
  }
  const onKey = (e) => {
    if (e.code === "F3") {
      e.preventDefault();
      toggleDebug();
    }
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}
