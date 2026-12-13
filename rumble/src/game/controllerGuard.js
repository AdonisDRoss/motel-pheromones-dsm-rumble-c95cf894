// A controller that types as a keyboard (its D-pad as arrows, A as Enter, Start as Escape, and so on) sends real key presses to the
// phone's browser, and the browser acts on them: it moves focus, scrolls, presses whatever button or link has focus, and so on.
// The game reads those keys on the window itself, and those listeners still get every key. This only stops the browser's own
// action for them, and blurs whatever control has focus so a later press cannot press it again. Text fields are left alone, so
// typing still works.
const CONTROL_KEYS = new Set([
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "Enter", "NumpadEnter", " ", "Space", "Tab", "Escape", "Backspace",
  "Home", "End", "PageUp", "PageDown",
]);

let installed = false;

function isTyping(el) {
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || !!el.isContentEditable);
}

function onKey(e) {
  if (!CONTROL_KEYS.has(e.code) && !CONTROL_KEYS.has(e.key)) {
    return;
  }
  if (isTyping(e.target)) {
    return;
  }
  e.preventDefault();
  if (e.type === "keydown") {
    const active = document.activeElement;
    if (active && active !== document.body && typeof active.blur === "function") {
      active.blur();
    }
  }
}

// call once, at startup: the listeners run in the capture phase, so they see each key before the focused element does
export function installControllerGuard() {
  if (installed || typeof window === "undefined") {
    return;
  }
  installed = true;
  window.addEventListener("keydown", onKey, { capture: true });
  window.addEventListener("keyup", onKey, { capture: true });
}
