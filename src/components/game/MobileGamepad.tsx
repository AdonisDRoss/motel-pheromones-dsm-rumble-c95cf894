import { useEffect, useRef, useState } from "react";
import { InputManager } from "@/game/input";
import { unlockAudio } from "@/game/audio/sfx";
import { isDebug, onDebugChange } from "@/game/debug";

interface Props {
  input: InputManager | null;
}

/* =========================================================================
 * Tunable mobile control layout
 * -------------------------------------------------------------------------
 * Tweak these to nudge the on-screen controls. Values accept any valid CSS
 * length — clamp() / vw / vh / px all work. Cluster offsets are measured
 * from the screen edge (right/bottom for the action cluster, left/bottom
 * for the joystick area).
 * ========================================================================= */
const CONTROLS = {
  // Face button (A/B/X/Y) diameter — responsive, ~15–20% smaller than before.
  buttonSize: "clamp(38px, 11vw, 56px)",
  buttonOpacity: 0.78,
  // Right action-cluster position (distance from right / bottom edge).
  rightClusterX: "calc(env(safe-area-inset-right) + clamp(6px, 2vw, 18px))",
  rightClusterY: "calc(env(safe-area-inset-bottom) + clamp(8px, 3vh, 22px))",
  // Left controls (joystick zone visual / shoulder anchor) bottom-left offset.
  leftClusterX: "calc(env(safe-area-inset-left) + clamp(6px, 2vw, 18px))",
  leftClusterY: "calc(env(safe-area-inset-bottom) + clamp(8px, 3vh, 22px))",
  // Diamond cluster overall footprint (computed from button size).
  clusterSize: "clamp(120px, 34vw, 168px)",
  // Show the green diagnostic overlay? Default off on mobile; can be flipped
  // for debugging by setting `window.__SHOW_TOUCH_DEBUG = true` before mount.
  showDebugOverlay: false,
};

/**
 * Touch overlay:
 *  - Left half of the screen = invisible dynamic joystick (movement).
 *    Spawns where the thumb lands. Vector → KeyA/KeyD/KeyW/KeyS.
 *  - Right side = ABXY action buttons + L/R shoulders.
 *  - Multitouch: left thumb steers while right thumb attacks.
 */
export function MobileGamepad({ input }: Props) {
  // Track which input code each *button* pointer is holding.
  const rootRef = useRef<HTMLDivElement>(null);
  const btnTouches = useRef<Map<number, string>>(new Map());
  const touchBtnTouches = useRef<Map<number, string>>(new Map());
  const nativeTouches = useRef<Map<number, { kind: "button"; code: string } | { kind: "stick" }>>(new Map());

  // Joystick state for the active left-side touch.
  const stick = useRef<{
    pointerId: number;
    originX: number;
    originY: number;
    dx: number;
    dy: number;
    held: Set<string>;
  } | null>(null);

  const [stickUI, setStickUI] = useState<{
    visible: boolean;
    x: number;
    y: number;
    tx: number;
    ty: number;
  }>({ visible: false, x: 0, y: 0, tx: 0, ty: 0 });

  // Reactively follow the global debug flag (F3 / debug button) in addition
  // to the legacy `CONTROLS.showDebugOverlay` / `window.__SHOW_TOUCH_DEBUG` knobs.
  const [debugVisible, setDebugVisible] = useState<boolean>(isDebug());
  useEffect(() => onDebugChange(setDebugVisible), []);

  // ---- Debug overlay state ----
  const [debug, setDebug] = useState<{
    starts: number;
    moves: number;
    ends: number;
    cancels: number;
    lastEvent: string;
    lastCode: string;
    pressed: string[];
    stick: string;
    touches: number;
  }>({ starts: 0, moves: 0, ends: 0, cancels: 0, lastEvent: "—", lastCode: "—", pressed: [], stick: "—", touches: 0 });
  const pressedRef = useRef<Set<string>>(new Set());
  const activePresses = useRef<Map<string, number>>(new Map());
  const bumpDebug = (
    kind: "start" | "move" | "end" | "cancel",
    info: { code?: string; touches?: number; stick?: string } = {},
  ) => {
    setDebug((d) => ({
      starts: d.starts + (kind === "start" ? 1 : 0),
      moves: d.moves + (kind === "move" ? 1 : 0),
      ends: d.ends + (kind === "end" ? 1 : 0),
      cancels: d.cancels + (kind === "cancel" ? 1 : 0),
      lastEvent: kind,
      lastCode: info.code ?? d.lastCode,
      pressed: Array.from(pressedRef.current),
      stick: info.stick ?? d.stick,
      touches: info.touches ?? d.touches,
    }));
  };
  const markPress = (code: string) => {
    pressedRef.current.add(code);
  };
  const markRelease = (code: string) => {
    pressedRef.current.delete(code);
  };

  const pressCode = (code: string) => {
    const count = activePresses.current.get(code) ?? 0;
    if (count === 0) input?.press(code);
    activePresses.current.set(code, count + 1);
    markPress(code);
  };

  const releaseCode = (code: string) => {
    const count = activePresses.current.get(code) ?? 0;
    if (count <= 1) {
      activePresses.current.delete(code);
      input?.release(code);
      markRelease(code);
      return;
    }
    activePresses.current.set(code, count - 1);
  };

  const RADIUS = 60; // max thumb travel in px
  const DEAD_X = 0.25;
  const DEAD_Y = 0.35;

  useEffect(() => {
    const root = rootRef.current;
    const blockSafariGesture = (e: TouchEvent) => e.preventDefault();
    root?.addEventListener("touchstart", blockSafariGesture, { passive: false });
    root?.addEventListener("touchmove", blockSafariGesture, { passive: false });
    root?.addEventListener("touchend", blockSafariGesture, { passive: false });
    root?.addEventListener("touchcancel", blockSafariGesture, { passive: false });
    const onBlur = () => {
      for (const code of Array.from(activePresses.current.keys())) input?.release(code);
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
    const ctx = (e: Event) => e.preventDefault();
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
    console.log("[touch-input] mobile gamepad mounted", { inputReady: Boolean(input) });
  }, [input]);

  // ---- Action button binding ----
  const bind = (code: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === "touch") return;
      e.preventDefault();
      e.stopPropagation();
      (e.target as Element).setPointerCapture?.(e.pointerId);
      unlockAudio();
      if (!input) return;
      pressCode(code);
      btnTouches.current.set(e.pointerId, code);
      console.log("[touch-input] button down", code);
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (e.pointerType === "touch") return;
      e.preventDefault();
      e.stopPropagation();
      if (!input) return;
      const c = btnTouches.current.get(e.pointerId) ?? code;
      releaseCode(c);
      btnTouches.current.delete(e.pointerId);
      console.log("[touch-input] button up", c);
    },
    onPointerCancel: (e: React.PointerEvent) => {
      if (e.pointerType === "touch") return;
      e.preventDefault();
      e.stopPropagation();
      if (!input) return;
      const c = btnTouches.current.get(e.pointerId) ?? code;
      releaseCode(c);
      btnTouches.current.delete(e.pointerId);
      console.log("[touch-input] button cancel", c);
    },
    onTouchStart: (e: React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!input) return;
      unlockAudio();
      for (const t of Array.from(e.changedTouches)) {
        pressCode(code);
        touchBtnTouches.current.set(t.identifier, code);
      }
      console.log("[touch-input] touch fallback button down", code);
    },
    onTouchEnd: (e: React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!input) return;
      for (const t of Array.from(e.changedTouches)) {
        const c = touchBtnTouches.current.get(t.identifier) ?? code;
        releaseCode(c);
        touchBtnTouches.current.delete(t.identifier);
        console.log("[touch-input] touch fallback button up", c);
      }
    },
    onTouchCancel: (e: React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!input) return;
      for (const t of Array.from(e.changedTouches)) {
        const c = touchBtnTouches.current.get(t.identifier) ?? code;
        releaseCode(c);
        touchBtnTouches.current.delete(t.identifier);
        console.log("[touch-input] touch fallback button cancel", c);
      }
    },
  });

  // ---- Joystick handling ----
  const updateStickInputs = (nx: number, ny: number) => {
    if (!input || !stick.current) return;
    const next = new Set<string>();
    if (nx < -DEAD_X) next.add("KeyA");
    else if (nx > DEAD_X) next.add("KeyD");
    if (ny < -DEAD_Y) next.add("KeyW");
    else if (ny > DEAD_Y) next.add("KeyS");

    const held = stick.current.held;
    // release codes no longer active
    for (const c of held) if (!next.has(c)) releaseCode(c);
    // press new
    for (const c of next) if (!held.has(c)) pressCode(c);
    stick.current.held = next;
  };

  const onZoneDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    if (stick.current) return; // already tracking a left-thumb
    e.preventDefault();
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    unlockAudio();
    stick.current = {
      pointerId: e.pointerId,
      originX: e.clientX,
      originY: e.clientY,
      dx: 0,
      dy: 0,
      held: new Set(),
    };
    setStickUI({ visible: true, x: e.clientX, y: e.clientY, tx: e.clientX, ty: e.clientY });
    console.log("[touch-input] joystick down", { x: e.clientX, y: e.clientY });
  };

  const onZoneMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const s = stick.current;
    if (!s || s.pointerId !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    let dx = e.clientX - s.originX;
    let dy = e.clientY - s.originY;
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    s.dx = dx;
    s.dy = dy;
    updateStickInputs(dx / RADIUS, dy / RADIUS);
    setStickUI({ visible: true, x: s.originX, y: s.originY, tx: s.originX + dx, ty: s.originY + dy });
  };

  const onZoneUp = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const s = stick.current;
    if (!s || s.pointerId !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    if (input) for (const c of s.held) releaseCode(c);
    console.log("[touch-input] joystick up", Array.from(s.held));
    stick.current = null;
    setStickUI((u) => ({ ...u, visible: false }));
  };

  const touchPointInZone = (touches: React.TouchList) => {
    for (const t of Array.from(touches)) {
      if (t.clientX <= window.innerWidth * 0.5) return t;
    }
    return null;
  };

  const onZoneTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (stick.current) return;
    const t = touchPointInZone(e.changedTouches);
    if (!t) return;
    unlockAudio();
    stick.current = { pointerId: t.identifier, originX: t.clientX, originY: t.clientY, dx: 0, dy: 0, held: new Set() };
    setStickUI({ visible: true, x: t.clientX, y: t.clientY, tx: t.clientX, ty: t.clientY });
    console.log("[touch-input] touch fallback joystick down", { x: t.clientX, y: t.clientY });
  };

  const onZoneTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const s = stick.current;
    if (!s) return;
    const t = Array.from(e.changedTouches).find((touch) => touch.identifier === s.pointerId);
    if (!t) return;
    let dx = t.clientX - s.originX;
    let dy = t.clientY - s.originY;
    const len = Math.hypot(dx, dy);
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS;
      dy = (dy / len) * RADIUS;
    }
    s.dx = dx;
    s.dy = dy;
    updateStickInputs(dx / RADIUS, dy / RADIUS);
    setStickUI({ visible: true, x: s.originX, y: s.originY, tx: s.originX + dx, ty: s.originY + dy });
  };

  const onZoneTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const s = stick.current;
    if (!s) return;
    const done = Array.from(e.changedTouches).some((touch) => touch.identifier === s.pointerId);
    if (!done) return;
    if (input) for (const c of s.held) releaseCode(c);
    console.log("[touch-input] touch fallback joystick up", Array.from(s.held));
    stick.current = null;
    setStickUI((u) => ({ ...u, visible: false }));
  };

  useEffect(() => {
    if (!input) return;

    const buttonCodeAt = (x: number, y: number) => {
      const root = rootRef.current;
      const buttons = root?.querySelectorAll<HTMLButtonElement>("[data-gamepad-code]");
      if (!buttons) return null;
      for (const btn of Array.from(buttons)) {
        const r = btn.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return btn.dataset.gamepadCode ?? null;
      }
      return null;
    };

    const beginStick = (touch: Touch) => {
      if (stick.current) return false;
      stick.current = {
        pointerId: touch.identifier,
        originX: touch.clientX,
        originY: touch.clientY,
        dx: 0,
        dy: 0,
        held: new Set(),
      };
      nativeTouches.current.set(touch.identifier, { kind: "stick" });
      setStickUI({ visible: true, x: touch.clientX, y: touch.clientY, tx: touch.clientX, ty: touch.clientY });
      console.log("[touch-input] native joystick down", { x: touch.clientX, y: touch.clientY });
      return true;
    };

    const updateNativeStick = (touch: Touch) => {
      const s = stick.current;
      if (!s || s.pointerId !== touch.identifier) return false;
      let dx = touch.clientX - s.originX;
      let dy = touch.clientY - s.originY;
      const len = Math.hypot(dx, dy);
      if (len > RADIUS) {
        dx = (dx / len) * RADIUS;
        dy = (dy / len) * RADIUS;
      }
      s.dx = dx;
      s.dy = dy;
      updateStickInputs(dx / RADIUS, dy / RADIUS);
      setStickUI({ visible: true, x: s.originX, y: s.originY, tx: s.originX + dx, ty: s.originY + dy });
      bumpDebug("move", { stick: `${dx.toFixed(0)},${dy.toFixed(0)}` });
      return true;
    };

    const endNativeTouch = (touch: Touch) => {
      const tracked = nativeTouches.current.get(touch.identifier);
      if (!tracked) return false;
      nativeTouches.current.delete(touch.identifier);
      if (tracked.kind === "button") {
        releaseCode(tracked.code);
        console.log("[touch-input] native button up", tracked.code);
        return true;
      }
      const s = stick.current;
      if (s && s.pointerId === touch.identifier) {
        for (const c of s.held) releaseCode(c);
        console.log("[touch-input] native joystick up", Array.from(s.held));
        stick.current = null;
        setStickUI((u) => ({ ...u, visible: false }));
      }
      return true;
    };

    const claim = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const onNativeStart = (e: TouchEvent) => {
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
      if (handled) claim(e);
      else bumpDebug("start", { code: "(none)", touches: e.touches.length });
    };

    const onNativeMove = (e: TouchEvent) => {
      let handled = false;
      for (const touch of Array.from(e.changedTouches)) handled = updateNativeStick(touch) || handled;
      if (handled) claim(e);
    };

    const onNativeEnd = (e: TouchEvent) => {
      let handled = false;
      for (const touch of Array.from(e.changedTouches)) handled = endNativeTouch(touch) || handled;
      if (handled) claim(e);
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

  const padBtn =
    "select-none touch-none active:scale-95 transition-transform pointer-events-auto " +
    "flex items-center justify-center font-display border-[3px] border-ink shadow-lg";

  return (
    <div ref={rootRef} className="mobile-controls" style={{ touchAction: "none" }}>
      {/* Debug overlay — hidden by default on mobile; flip CONTROLS.showDebugOverlay
          or set window.__SHOW_TOUCH_DEBUG = true to enable. */}
      {(debugVisible || CONTROLS.showDebugOverlay || (typeof window !== "undefined" && (window as any).__SHOW_TOUCH_DEBUG)) && (
      <div
        style={{
          position: "fixed",
          top: 4,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9999,
          pointerEvents: "none",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 10,
          lineHeight: 1.25,
          color: "#0f0",
          background: "rgba(0,0,0,0.72)",
          border: "1px solid #0f0",
          padding: "3px 6px",
          borderRadius: 4,
          maxWidth: "96vw",
          whiteSpace: "nowrap",
          textAlign: "center",
        }}
      >
        <div>
          start:{debug.starts} move:{debug.moves} end:{debug.ends} cancel:{debug.cancels} touches:{debug.touches}
        </div>
        <div>
          last:{debug.lastEvent} code:{debug.lastCode} stick:{debug.stick}
        </div>
        <div>
          pressed:[{debug.pressed.join(",") || "—"}]
        </div>
      </div>
      )}

      {/* Invisible joystick zone — left half of screen */}
      <div
        className="joystick-zone"
        onPointerDown={onZoneDown}
        onPointerMove={onZoneMove}
        onPointerUp={onZoneUp}
        onPointerCancel={onZoneUp}
        onTouchStart={onZoneTouchStart}
        onTouchMove={onZoneTouchMove}
        onTouchEnd={onZoneTouchEnd}
        onTouchCancel={onZoneTouchEnd}
      />

      {/* Joystick visual (very low opacity, fades when released) */}
      <div
        className="joystick-visual"
        style={{
          opacity: stickUI.visible ? 0.35 : 0,
          left: stickUI.x - RADIUS,
          top: stickUI.y - RADIUS,
          width: RADIUS * 2,
          height: RADIUS * 2,
        }}
      >
        <div
          className="joystick-thumb"
          style={{
            left: stickUI.tx - stickUI.x + RADIUS - 22,
            top: stickUI.ty - stickUI.y + RADIUS - 22,
          }}
        />
      </div>

      {/* L shoulder */}
      <button
        type="button"
        aria-label="L (drop)"
          data-gamepad-code="KeyS"
        {...bind("KeyS")}
        className={`${padBtn} shoulder-l w-20 h-9 rounded-full bg-ink text-electric-yellow text-base`}
      >
        L
      </button>
      {/* R shoulder */}
      <button
        type="button"
        aria-label="R (tag)"
          data-gamepad-code="KeyH"
        {...bind("KeyH")}
        className={`${padBtn} shoulder-r w-20 h-9 rounded-full bg-ink text-hot-pink text-base`}
      >
        R
      </button>

      {/* ABXY diamond — bottom-right */}
      <div
        className="action-buttons"
        style={{
          right: CONTROLS.rightClusterX,
          bottom: CONTROLS.rightClusterY,
          width: CONTROLS.clusterSize,
          height: CONTROLS.clusterSize,
          ["--btn-size" as any]: CONTROLS.buttonSize,
          ["--btn-opacity" as any]: String(CONTROLS.buttonOpacity),
        }}
      >
        <button
          type="button" aria-label="Y (jump)" {...bind("KeyW")}
          data-gamepad-code="KeyW"
          className="glass-btn tint-y"
          style={{ top: 0, left: "50%", transform: "translateX(-50%)" }}
        >Y</button>
        <button
          type="button" aria-label="A (jab)" {...bind("KeyF")}
          data-gamepad-code="KeyF"
          className="glass-btn tint-a"
          style={{ bottom: 0, left: "50%", transform: "translateX(-50%)" }}
        >A</button>
        <button
          type="button" aria-label="X (tag)" {...bind("KeyH")}
          data-gamepad-code="KeyH"
          className="glass-btn tint-x"
          style={{ left: 0, top: "50%", transform: "translateY(-50%)" }}
        >X</button>
        <button
          type="button" aria-label="B (special)" {...bind("KeyG")}
          data-gamepad-code="KeyG"
          className="glass-btn tint-b"
          style={{ right: 0, top: "50%", transform: "translateY(-50%)" }}
        >B</button>
      </div>
    </div>
  );
}
