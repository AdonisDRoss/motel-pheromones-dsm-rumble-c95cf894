import { useRef, useState, useEffect } from "react";
import { unlockAudio } from "../../game/audio/sfx";
import { isDebug, onDebugChange } from "../../game/debug";

const CONTROLS = { buttonSize: "clamp(38px, 11vw, 56px)", buttonOpacity: 0.78, rightClusterX: "calc(env(safe-area-inset-right) + clamp(6px, 2vw, 18px))", rightClusterY: "calc(env(safe-area-inset-bottom) + clamp(8px, 3vh, 22px))", leftClusterX: "calc(env(safe-area-inset-left) + clamp(6px, 2vw, 18px))", leftClusterY: "calc(env(safe-area-inset-bottom) + clamp(8px, 3vh, 22px))", clusterSize: "clamp(120px, 34vw, 168px)", showDebugOverlay: false };

export function MobileGamepad({ input }) {
  const rootRef = useRef(null);
  const btnTouches = useRef(/* @__PURE__ */ new Map());
  const touchBtnTouches = useRef(/* @__PURE__ */ new Map());
  const nativeTouches = useRef(/* @__PURE__ */ new Map());
  const stick = useRef(null);
  const [stickUI, setStickUI] = useState({ visible: false, x: 0, y: 0, tx: 0, ty: 0 });
  const [debugVisible, setDebugVisible] = useState(isDebug());
  useEffect(() => onDebugChange(setDebugVisible), []);
  const [debug, setDebug] = useState({ starts: 0, moves: 0, ends: 0, cancels: 0, lastEvent: "\u2014", lastCode: "\u2014", pressed: [], stick: "\u2014", touches: 0 });
  const pressedRef = useRef(/* @__PURE__ */ new Set());
  const activePresses = useRef(/* @__PURE__ */ new Map());
  const bumpDebug = (kind, info = {}) => {
    setDebug((d) => ({ starts: d.starts + (kind === "start" ? 1 : 0), moves: d.moves + (kind === "move" ? 1 : 0), ends: d.ends + (kind === "end" ? 1 : 0), cancels: d.cancels + (kind === "cancel" ? 1 : 0), lastEvent: kind, lastCode: info.code ?? d.lastCode, pressed: Array.from(pressedRef.current), stick: info.stick ?? d.stick, touches: info.touches ?? d.touches }));
  };
  const markPress = (code) => {
    pressedRef.current.add(code);
  };
  const markRelease = (code) => {
    pressedRef.current.delete(code);
  };
  const pressCode = (code) => {
    const count = activePresses.current.get(code) ?? 0;
    if (count === 0) {
      input?.press(code);
    }
    activePresses.current.set(code, count + 1);
    markPress(code);
  };
  const releaseCode = (code) => {
    const count = activePresses.current.get(code) ?? 0;
    if (count <= 1) {
      activePresses.current.delete(code);
      input?.release(code);
      markRelease(code);
      return;
    }
    activePresses.current.set(code, count - 1);
  };
  const RADIUS = 60;
  const DEAD_X = 0.25;
  const DEAD_Y = 0.35;
  useEffect(() => {
    const root = rootRef.current;
    const blockSafariGesture = (e) => e.preventDefault();
    root?.addEventListener("touchstart", blockSafariGesture, { passive: false });
    root?.addEventListener("touchmove", blockSafariGesture, { passive: false });
    root?.addEventListener("touchend", blockSafariGesture, { passive: false });
    root?.addEventListener("touchcancel", blockSafariGesture, { passive: false });
    const onBlur = () => {
      for (const code of Array.from(activePresses.current.keys())) {
        input?.release(code);
      }
      activePresses.current.clear();
      pressedRef.current.clear();
      btnTouches.current.clear();
      touchBtnTouches.current.clear();
      nativeTouches.current.clear();
      if (stick.current) {
        stick.current = null;
        setStickUI((s) => ({ ...s, visible: false }));
      }
    };
    window.addEventListener("blur", onBlur);
    const ctx = (e) => e.preventDefault();
    window.addEventListener("contextmenu", ctx);
    return () => {
      root?.removeEventListener("touchstart", blockSafariGesture);
      root?.removeEventListener("touchmove", blockSafariGesture);
      root?.removeEventListener("touchend", blockSafariGesture);
      root?.removeEventListener("touchcancel", blockSafariGesture);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("contextmenu", ctx);
    };
  }, [input]);
  useEffect(() => {
    console.log("[touch-input] mobile gamepad mounted", { inputReady: !!input });
  }, [input]);
  const bind = (code) => ({ onPointerDown: (e) => {
      if (e.pointerType !== "touch") {
        e.preventDefault();
        e.stopPropagation();
        e.target.setPointerCapture?.(e.pointerId);
        unlockAudio();
        if (input) {
          pressCode(code);
          btnTouches.current.set(e.pointerId, code);
          console.log("[touch-input] button down", code);
        }
      }
    }, onPointerUp: (e) => {
      if (e.pointerType === "touch" || (e.preventDefault(), e.stopPropagation(), !input)) {
        return;
      }
      const c = btnTouches.current.get(e.pointerId) ?? code;
      releaseCode(c);
      btnTouches.current.delete(e.pointerId);
      console.log("[touch-input] button up", c);
    }, onPointerCancel: (e) => {
      if (e.pointerType === "touch" || (e.preventDefault(), e.stopPropagation(), !input)) {
        return;
      }
      const c = btnTouches.current.get(e.pointerId) ?? code;
      releaseCode(c);
      btnTouches.current.delete(e.pointerId);
      console.log("[touch-input] button cancel", c);
    }, onTouchStart: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!!input) {
        unlockAudio();
        for (const t of Array.from(e.changedTouches)) {
          pressCode(code);
          touchBtnTouches.current.set(t.identifier, code);
        }
        console.log("[touch-input] touch fallback button down", code);
      }
    }, onTouchEnd: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!!input) {
        for (const t of Array.from(e.changedTouches)) {
          const c = touchBtnTouches.current.get(t.identifier) ?? code;
          releaseCode(c);
          touchBtnTouches.current.delete(t.identifier);
          console.log("[touch-input] touch fallback button up", c);
        }
      }
    }, onTouchCancel: (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!!input) {
        for (const t of Array.from(e.changedTouches)) {
          const c = touchBtnTouches.current.get(t.identifier) ?? code;
          releaseCode(c);
          touchBtnTouches.current.delete(t.identifier);
          console.log("[touch-input] touch fallback button cancel", c);
        }
      }
    } });
  const updateStickInputs = (nx, ny) => {
    if (!input || !stick.current) {
      return;
    }
    const next = /* @__PURE__ */ new Set();
    if (nx < -DEAD_X) {
      next.add("KeyA");
    } else if (nx > DEAD_X) {
      next.add("KeyD");
    }
    if (ny < -DEAD_Y) {
      next.add("KeyW");
    } else if (ny > DEAD_Y) {
      next.add("KeyS");
    }
    const held = stick.current.held;
    for (const c of held) {
      if (!next.has(c)) {
        releaseCode(c);
      }
    }
    for (const c of next) {
      if (!held.has(c)) {
        pressCode(c);
      }
    }
    stick.current.held = next;
  };
  const onZoneDown = (e) => {
    if (e.pointerType !== "touch") {
      if (!stick.current) {
        e.preventDefault();
        e.stopPropagation();
        e.target.setPointerCapture?.(e.pointerId);
        unlockAudio();
        stick.current = { pointerId: e.pointerId, originX: e.clientX, originY: e.clientY, dx: 0, dy: 0, held: /* @__PURE__ */ new Set() };
        setStickUI({ visible: true, x: e.clientX, y: e.clientY, tx: e.clientX, ty: e.clientY });
        console.log("[touch-input] joystick down", { x: e.clientX, y: e.clientY });
      }
    }
  };
  const onZoneMove = (e) => {
    if (e.pointerType === "touch") {
      return;
    }
    const s = stick.current;
    if (!s || s.pointerId !== e.pointerId) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    let dx = e.clientX - s.originX;
    let dy = e.clientY - s.originY;
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = dx / len * RADIUS;
      dy = dy / len * RADIUS;
    }
    s.dx = dx;
    s.dy = dy;
    updateStickInputs(dx / RADIUS, dy / RADIUS);
    setStickUI({ visible: true, x: s.originX, y: s.originY, tx: s.originX + dx, ty: s.originY + dy });
  };
  const onZoneUp = (e) => {
    if (e.pointerType === "touch") {
      return;
    }
    const s = stick.current;
    if (!(!s || s.pointerId !== e.pointerId)) {
      e.preventDefault();
      e.stopPropagation();
      if (input) {
        for (const c of s.held) {
          releaseCode(c);
        }
      }
      console.log("[touch-input] joystick up", Array.from(s.held));
      stick.current = null;
      setStickUI((u) => ({ ...u, visible: false }));
    }
  };
  const touchPointInZone = (touches) => {
    for (const t of Array.from(touches)) {
      if (t.clientX <= window.innerWidth * 0.5) {
        return t;
      }
    }
    return null;
  };
  const onZoneTouchStart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (stick.current) {
      return;
    }
    const t = touchPointInZone(e.changedTouches);
    if (t) {
      unlockAudio();
      stick.current = { pointerId: t.identifier, originX: t.clientX, originY: t.clientY, dx: 0, dy: 0, held: /* @__PURE__ */ new Set() };
      setStickUI({ visible: true, x: t.clientX, y: t.clientY, tx: t.clientX, ty: t.clientY });
      console.log("[touch-input] touch fallback joystick down", { x: t.clientX, y: t.clientY });
    }
  };
  const onZoneTouchMove = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const s = stick.current;
    if (!s) {
      return;
    }
    const t = Array.from(e.changedTouches).find((touch) => touch.identifier === s.pointerId);
    if (!t) {
      return;
    }
    let dx = t.clientX - s.originX;
    let dy = t.clientY - s.originY;
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = dx / len * RADIUS;
      dy = dy / len * RADIUS;
    }
    s.dx = dx;
    s.dy = dy;
    updateStickInputs(dx / RADIUS, dy / RADIUS);
    setStickUI({ visible: true, x: s.originX, y: s.originY, tx: s.originX + dx, ty: s.originY + dy });
  };
  const onZoneTouchEnd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const s = stick.current;
    if (!(!s || !Array.from(e.changedTouches).some((touch) => touch.identifier === s.pointerId))) {
      if (input) {
        for (const c of s.held) {
          releaseCode(c);
        }
      }
      console.log("[touch-input] touch fallback joystick up", Array.from(s.held));
      stick.current = null;
      setStickUI((u) => ({ ...u, visible: false }));
    }
  };
  useEffect(() => {
    if (!input) {
      return;
    }
    const buttonCodeAt = (x, y) => {
      const buttons = rootRef.current?.querySelectorAll("[data-gamepad-code]");
      if (!buttons) {
        return null;
      }
      for (const btn of Array.from(buttons)) {
        const r = btn.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
          return btn.dataset.gamepadCode ?? null;
        }
      }
      return null;
    };
    const beginStick = (touch) => stick.current ? false : (stick.current = { pointerId: touch.identifier, originX: touch.clientX, originY: touch.clientY, dx: 0, dy: 0, held: /* @__PURE__ */ new Set() }, nativeTouches.current.set(touch.identifier, { kind: "stick" }), setStickUI({ visible: true, x: touch.clientX, y: touch.clientY, tx: touch.clientX, ty: touch.clientY }), console.log("[touch-input] native joystick down", { x: touch.clientX, y: touch.clientY }), true);
    const updateNativeStick = (touch) => {
      const s = stick.current;
      if (!s || s.pointerId !== touch.identifier) {
        return false;
      }
      let dx = touch.clientX - s.originX;
      let dy = touch.clientY - s.originY;
      const len = Math.hypot(dx, dy);
      if (len > RADIUS) {
        dx = dx / len * RADIUS;
        dy = dy / len * RADIUS;
      }
      s.dx = dx;
      s.dy = dy;
      updateStickInputs(dx / RADIUS, dy / RADIUS);
      setStickUI({ visible: true, x: s.originX, y: s.originY, tx: s.originX + dx, ty: s.originY + dy });
      bumpDebug("move", { stick: `${dx.toFixed(0)},${dy.toFixed(0)}` });
      return true;
    };
    const endNativeTouch = (touch) => {
      const tracked = nativeTouches.current.get(touch.identifier);
      if (!tracked) {
        return false;
      }
      nativeTouches.current.delete(touch.identifier);
      if (tracked.kind === "button") {
        releaseCode(tracked.code);
        console.log("[touch-input] native button up", tracked.code);
        return true;
      }
      const s = stick.current;
      if (s && s.pointerId === touch.identifier) {
        for (const c of s.held) {
          releaseCode(c);
        }
        console.log("[touch-input] native joystick up", Array.from(s.held));
        stick.current = null;
        setStickUI((u) => ({ ...u, visible: false }));
      }
      return true;
    };
    const claim = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const onNativeStart = (e) => {
      let handled = false;
      for (const touch of Array.from(e.changedTouches)) {
        const code = buttonCodeAt(touch.clientX, touch.clientY);
        if (code) {
          unlockAudio();
          pressCode(code);
          nativeTouches.current.set(touch.identifier, { kind: "button", code });
          console.log("[touch-input] native button down", code);
          bumpDebug("start", { code, touches: e.touches.length });
          handled = true;
          continue;
        }
        if (touch.clientX <= window.innerWidth * 0.5 && beginStick(touch)) {
          unlockAudio();
          bumpDebug("start", { code: "stick", touches: e.touches.length });
          handled = true;
        }
      }
      if (handled) {
        claim(e);
      } else {
        bumpDebug("start", { code: "(none)", touches: e.touches.length });
      }
    };
    const onNativeMove = (e) => {
      let handled = false;
      for (const touch of Array.from(e.changedTouches)) {
        handled = updateNativeStick(touch) || handled;
      }
      if (handled) {
        claim(e);
      }
    };
    const onNativeEnd = (e) => {
      let handled = false;
      for (const touch of Array.from(e.changedTouches)) {
        handled = endNativeTouch(touch) || handled;
      }
      if (handled) {
        claim(e);
      }
      bumpDebug(e.type === "touchcancel" ? "cancel" : "end", { touches: e.touches.length });
    };
    window.addEventListener("touchstart", onNativeStart, { capture: true, passive: false });
    window.addEventListener("touchmove", onNativeMove, { capture: true, passive: false });
    window.addEventListener("touchend", onNativeEnd, { capture: true, passive: false });
    window.addEventListener("touchcancel", onNativeEnd, { capture: true, passive: false });
    return () => {
      window.removeEventListener("touchstart", onNativeStart, { capture: true });
      window.removeEventListener("touchmove", onNativeMove, { capture: true });
      window.removeEventListener("touchend", onNativeEnd, { capture: true });
      window.removeEventListener("touchcancel", onNativeEnd, { capture: true });
    };
  }, [input]);
  const padBtn = "select-none touch-none active:scale-95 transition-transform pointer-events-auto flex items-center justify-center font-display border-[3px] border-ink shadow-lg";
  return <div ref={rootRef} className="mobile-controls" style={{ touchAction: "none" }}>
    {(debugVisible || CONTROLS.showDebugOverlay || typeof window < "u" && window.__SHOW_TOUCH_DEBUG) && <div style={{ position: "fixed", top: 4, left: "50%", transform: "translateX(-50%)", zIndex: 9999, pointerEvents: "none", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 10, lineHeight: 1.25, color: "#0f0", background: "rgba(0,0,0,0.72)", border: "1px solid #0f0", padding: "3px 6px", borderRadius: 4, maxWidth: "96vw", whiteSpace: "nowrap", textAlign: "center" }}>
    <div>
      start:
      {debug.starts}
      {" move:"}
      {debug.moves}
      {" end:"}
      {debug.ends}
      {" cancel:"}
      {debug.cancels}
      {" touches:"}
      {debug.touches}
    </div>
    <div>
      last:
      {debug.lastEvent}
      {" code:"}
      {debug.lastCode}
      {" stick:"}
      {debug.stick}
    </div>
    <div>
      pressed:[
      {debug.pressed.join(",") || "\u2014"}
      ]
    </div>
  </div>}
    <div className="joystick-zone" onPointerDown={onZoneDown} onPointerMove={onZoneMove} onPointerUp={onZoneUp} onPointerCancel={onZoneUp} onTouchStart={onZoneTouchStart} onTouchMove={onZoneTouchMove} onTouchEnd={onZoneTouchEnd} onTouchCancel={onZoneTouchEnd} />
    <div className="joystick-visual" style={{ opacity: stickUI.visible ? 0.35 : 0, left: stickUI.x - RADIUS, top: stickUI.y - RADIUS, width: RADIUS * 2, height: RADIUS * 2 }}>
      <div className="joystick-thumb" style={{ left: stickUI.tx - stickUI.x + RADIUS - 22, top: stickUI.ty - stickUI.y + RADIUS - 22 }} />
    </div>
    <button type="button" aria-label="L (ultimate)" data-gamepad-code="KeyQ" {...bind("KeyQ")} className={`${padBtn} shoulder-l w-20 h-9 rounded-full bg-ink text-electric-yellow text-base`}>
      L
    </button>
    <button type="button" aria-label="R (tag)" data-gamepad-code="KeyH" {...bind("KeyH")} className={`${padBtn} shoulder-r w-20 h-9 rounded-full bg-ink text-hot-pink text-base`}>
      R
    </button>
    <div className="action-buttons" style={{ right: CONTROLS.rightClusterX, bottom: CONTROLS.rightClusterY, width: CONTROLS.clusterSize, height: CONTROLS.clusterSize, "--btn-size": CONTROLS.buttonSize, "--btn-opacity": String(CONTROLS.buttonOpacity) }}>
      <button type="button" aria-label="Y (grab)" {...bind("KeyT")} data-gamepad-code="KeyT" className="glass-btn tint-y" style={{ top: 0, left: "50%", transform: "translateX(-50%)" }}>
        Y
      </button>
      <button type="button" aria-label="A (jab)" {...bind("KeyF")} data-gamepad-code="KeyF" className="glass-btn tint-a" style={{ bottom: 0, left: "50%", transform: "translateX(-50%)" }}>
        A
      </button>
      <button type="button" aria-label="X (kick)" {...bind("KeyR")} data-gamepad-code="KeyR" className="glass-btn tint-x" style={{ left: 0, top: "50%", transform: "translateY(-50%)" }}>
        X
      </button>
      <button type="button" aria-label="B (special)" {...bind("KeyG")} data-gamepad-code="KeyG" className="glass-btn tint-b" style={{ right: 0, top: "50%", transform: "translateY(-50%)" }}>
        B
      </button>
    </div>
  </div>;
}
