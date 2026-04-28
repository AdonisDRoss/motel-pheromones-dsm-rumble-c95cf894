import { useEffect, useRef, useState } from "react";
import { InputManager } from "@/game/input";
import { unlockAudio } from "@/game/audio/sfx";

interface Props {
  input: InputManager | null;
}

/**
 * Touch overlay:
 *  - Left half of the screen = invisible dynamic joystick (movement).
 *    Spawns where the thumb lands. Vector → KeyA/KeyD/KeyW/KeyS.
 *  - Right side = ABXY action buttons + L/R shoulders.
 *  - Multitouch: left thumb steers while right thumb attacks.
 */
export function MobileGamepad({ input }: Props) {
  // Track which input code each *button* pointer is holding.
  const btnTouches = useRef<Map<number, string>>(new Map());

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

  const RADIUS = 60; // max thumb travel in px
  const DEAD_X = 0.25;
  const DEAD_Y = 0.35;

  useEffect(() => {
    const onBlur = () => {
      if (!input) return;
      for (const code of btnTouches.current.values()) input.release(code);
      btnTouches.current.clear();
      if (stick.current) {
        for (const c of stick.current.held) input.release(c);
        stick.current = null;
        setStickUI((s) => ({ ...s, visible: false }));
      }
    };
    window.addEventListener("blur", onBlur);
    const ctx = (e: Event) => e.preventDefault();
    window.addEventListener("contextmenu", ctx);
    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("contextmenu", ctx);
    };
  }, [input]);

  // ---- Action button binding ----
  const bind = (code: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      (e.target as Element).setPointerCapture?.(e.pointerId);
      unlockAudio();
      if (!input) return;
      input.press(code);
      btnTouches.current.set(e.pointerId, code);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      if (!input) return;
      const c = btnTouches.current.get(e.pointerId) ?? code;
      input.release(c);
      btnTouches.current.delete(e.pointerId);
    },
    onPointerCancel: (e: React.PointerEvent) => {
      if (!input) return;
      const c = btnTouches.current.get(e.pointerId) ?? code;
      input.release(c);
      btnTouches.current.delete(e.pointerId);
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
    for (const c of held) if (!next.has(c)) input.release(c);
    // press new
    for (const c of next) if (!held.has(c)) input.press(c);
    stick.current.held = next;
  };

  const onZoneDown = (e: React.PointerEvent) => {
    if (stick.current) return; // already tracking a left-thumb
    e.preventDefault();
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
  };

  const onZoneMove = (e: React.PointerEvent) => {
    const s = stick.current;
    if (!s || s.pointerId !== e.pointerId) return;
    e.preventDefault();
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
    const s = stick.current;
    if (!s || s.pointerId !== e.pointerId) return;
    e.preventDefault();
    if (input) for (const c of s.held) input.release(c);
    stick.current = null;
    setStickUI((u) => ({ ...u, visible: false }));
  };

  const padBtn =
    "select-none touch-none active:scale-95 transition-transform pointer-events-auto " +
    "flex items-center justify-center font-display border-[3px] border-ink shadow-lg";

  return (
    <div className="mobile-controls" style={{ touchAction: "none" }}>
      {/* Invisible joystick zone — left half of screen */}
      <div
        className="joystick-zone"
        onPointerDown={onZoneDown}
        onPointerMove={onZoneMove}
        onPointerUp={onZoneUp}
        onPointerCancel={onZoneUp}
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
        {...bind("KeyS")}
        className={`${padBtn} shoulder-l w-20 h-9 rounded-full bg-ink text-electric-yellow text-base`}
      >
        L
      </button>
      {/* R shoulder */}
      <button
        type="button"
        aria-label="R (tag)"
        {...bind("KeyH")}
        className={`${padBtn} shoulder-r w-20 h-9 rounded-full bg-ink text-hot-pink text-base`}
      >
        R
      </button>

      {/* ABXY diamond — bottom-right */}
      <div className="action-buttons w-40 h-40">
        <button
          type="button" aria-label="Y (jump)" {...bind("KeyW")}
          className={`${padBtn} absolute top-0 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-acid-green text-ink text-xl`}
        >Y</button>
        <button
          type="button" aria-label="A (jab)" {...bind("KeyF")}
          className={`${padBtn} absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-electric-yellow text-ink text-xl`}
        >A</button>
        <button
          type="button" aria-label="X (tag)" {...bind("KeyH")}
          className={`${padBtn} absolute left-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-sky-blast text-ink text-xl`}
        >X</button>
        <button
          type="button" aria-label="B (special)" {...bind("KeyG")}
          className={`${padBtn} absolute right-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-hot-pink text-ink text-xl`}
        >B</button>
      </div>
    </div>
  );
}
