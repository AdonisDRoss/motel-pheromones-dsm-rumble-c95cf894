import { useEffect, useRef } from "react";
import { InputManager } from "@/game/input";
import { unlockAudio } from "@/game/audio/sfx";

interface Props {
  input: InputManager | null;
}

/**
 * Touch overlay: D-pad on the left, ABXY diamond on the right, L/R shoulder buttons.
 * Maps to P1 keyboard codes so the same input pipeline drives everything.
 *
 *  D-pad → ArrowLeft / ArrowRight / ArrowUp / ArrowDown (so it controls P2 as well? no — use P1)
 *  Actually we drive P1 here so a single phone player controls JT. Keys:
 *    Up    → KeyW (jump)
 *    Down  → KeyS (drop-through)
 *    Left  → KeyA
 *    Right → KeyD
 *  Face buttons:
 *    A (bottom) → KeyF (jab)
 *    B (right)  → KeyG (special)
 *    X (left)   → KeyH (tag)
 *    Y (top)    → KeyW (jump, alt)
 *  Shoulders:
 *    L → KeyS (drop)
 *    R → KeyH (tag)
 */
export function MobileGamepad({ input }: Props) {
  // Track which code each touch id is currently holding so we can release on touchend.
  const touches = useRef<Map<number, string>>(new Map());

  useEffect(() => {
    const onUp = () => {
      // Safety: if pointer leaves the window, release everything.
      if (!input) return;
      for (const code of touches.current.values()) input.release(code);
      touches.current.clear();
    };
    window.addEventListener("blur", onUp);
    window.addEventListener("contextmenu", (e) => e.preventDefault());
    return () => window.removeEventListener("blur", onUp);
  }, [input]);

  const bind = (code: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      (e.target as Element).setPointerCapture?.(e.pointerId);
      unlockAudio();
      if (!input) return;
      input.press(code);
      touches.current.set(e.pointerId, code);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      if (!input) return;
      const c = touches.current.get(e.pointerId) ?? code;
      input.release(c);
      touches.current.delete(e.pointerId);
    },
    onPointerCancel: (e: React.PointerEvent) => {
      if (!input) return;
      const c = touches.current.get(e.pointerId) ?? code;
      input.release(c);
      touches.current.delete(e.pointerId);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      // Slide-off should release so you don't get stuck inputs.
      if (e.buttons === 0) return;
      if (!input) return;
      const c = touches.current.get(e.pointerId);
      if (c) {
        input.release(c);
        touches.current.delete(e.pointerId);
      }
    },
  });

  // Shared button base styles
  const padBtn =
    "select-none touch-none active:scale-95 transition-transform pointer-events-auto " +
    "flex items-center justify-center font-display border-[3px] border-ink shadow-lg";

  return (
    <div className="mobile-controls" style={{ touchAction: "none" }}>
      {/* L shoulder — top-left, safe-area aware */}
      <button
        type="button"
        aria-label="L (drop)"
        {...bind("KeyS")}
        className={`${padBtn} shoulder-l w-20 h-9 rounded-full bg-ink text-electric-yellow text-base`}
      >
        L
      </button>
      {/* R shoulder — top-right, safe-area aware */}
      <button
        type="button"
        aria-label="R (tag)"
        {...bind("KeyH")}
        className={`${padBtn} shoulder-r w-20 h-9 rounded-full bg-ink text-hot-pink text-base`}
      >
        R
      </button>

      {/* D-pad — fixed bottom-left */}
      <div className="dpad w-40 h-40">
        <button
          type="button" aria-label="Up" {...bind("KeyW")}
          className={`${padBtn} absolute top-0 left-1/2 -translate-x-1/2 w-14 h-14 rounded-md bg-ink text-paper text-2xl`}
        >▲</button>
        <button
          type="button" aria-label="Down" {...bind("KeyS")}
          className={`${padBtn} absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-14 rounded-md bg-ink text-paper text-2xl`}
        >▼</button>
        <button
          type="button" aria-label="Left" {...bind("KeyA")}
          className={`${padBtn} absolute left-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-md bg-ink text-paper text-2xl`}
        >◀</button>
        <button
          type="button" aria-label="Right" {...bind("KeyD")}
          className={`${padBtn} absolute right-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-md bg-ink text-paper text-2xl`}
        >▶</button>
        {/* center decor */}
        <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-sm bg-ink/80 border-2 border-electric-yellow" />
      </div>

      {/* ABXY diamond — fixed bottom-right */}
      <div className="action-buttons w-40 h-40">
        {/* Y top — jump */}
        <button
          type="button" aria-label="Y (jump)" {...bind("KeyW")}
          className={`${padBtn} absolute top-0 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-acid-green text-ink text-xl`}
        >Y</button>
        {/* A bottom — jab */}
        <button
          type="button" aria-label="A (jab)" {...bind("KeyF")}
          className={`${padBtn} absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-electric-yellow text-ink text-xl`}
        >A</button>
        {/* X left — tag */}
        <button
          type="button" aria-label="X (tag)" {...bind("KeyH")}
          className={`${padBtn} absolute left-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-sky-blast text-ink text-xl`}
        >X</button>
        {/* B right — special */}
        <button
          type="button" aria-label="B (special)" {...bind("KeyG")}
          className={`${padBtn} absolute right-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-hot-pink text-ink text-xl`}
        >B</button>
      </div>
    </div>
  );
}