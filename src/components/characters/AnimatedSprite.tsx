import { useEffect, useRef, useState } from "react";
import { FIGHTER_ANIMS, type AnimKey } from "@/game/sprites/manifest";

interface Props {
  fighterId: string;
  anim?: AnimKey;
  size?: number;
  className?: string;
}

/**
 * Renders a looping sprite animation by stepping through a horizontal strip.
 * Falls back to nothing (parent should show portrait) if the strip isn't loaded.
 */
export function AnimatedSprite({
  fighterId,
  anim = "idle",
  size = 192,
  className,
}: Props) {
  const [tick, setTick] = useState(0);
  const [def, setDef] = useState(() => FIGHTER_ANIMS[fighterId as keyof typeof FIGHTER_ANIMS]?.[anim]);
  const rafRef = useRef<number | null>(null);

  // Poll briefly because JT's strips are loaded async at app boot.
  useEffect(() => {
    let cancelled = false;
    const tryLoad = (attempts: number) => {
      const d = FIGHTER_ANIMS[fighterId as keyof typeof FIGHTER_ANIMS]?.[anim];
      if (d) {
        if (!cancelled) setDef(d);
        return;
      }
      if (attempts > 0) setTimeout(() => tryLoad(attempts - 1), 200);
    };
    if (!def) tryLoad(20);
    return () => {
      cancelled = true;
    };
  }, [fighterId, anim, def]);

  useEffect(() => {
    if (!def) return;
    const fps = 60 / Math.max(1, def.dur);
    const interval = 1000 / fps;
    let last = performance.now();
    const loop = (now: number) => {
      if (now - last >= interval) {
        setTick((t) => (t + 1) % def.frames);
        last = now;
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [def]);

  if (!def) return null;

  // Strip is horizontal: width = frames * cellW, height = cellW (square cells).
  const frameSize = size;
  return (
    <div
      className={className}
      style={{
        width: frameSize,
        height: frameSize,
        backgroundImage: `url(${def.url})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${frameSize * def.frames}px ${frameSize}px`,
        backgroundPosition: `-${tick * frameSize}px 0px`,
        imageRendering: "pixelated",
      }}
    />
  );
}