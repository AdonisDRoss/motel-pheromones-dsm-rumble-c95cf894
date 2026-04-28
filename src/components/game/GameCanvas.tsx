import { useEffect, useRef } from "react";
import {
  applyHit,
  drawFighter,
  getActiveHitbox,
  makeFighter,
  rectsOverlap,
  updateFighter,
} from "@/game/fighter";
import { InputManager, P1_KEYS, P2_KEYS, makeInputState } from "@/game/input";
import { drawStage } from "@/game/stage";
import { Fighter, STAGE_H, STAGE_W } from "@/game/types";

const FIXED_DT = 1000 / 60;

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Session 1: P1 fighter (JT) + P2 fighter (Bird) + a training dummy.
    // (P2 controls Bird so you can already test 1v1 feel; tag system arrives Session 2.)
    const p1 = makeFighter("JT", 220, 120, 1);
    const p2 = makeFighter("Bird", STAGE_W - 264, 120, -1);
    const dummy = makeFighter("Hew", STAGE_W / 2 - 22, 120, -1);
    dummy.isDummy = true;

    const fighters: Fighter[] = [p1, p2, dummy];

    const input = new InputManager();
    input.attach();
    const i1 = makeInputState();
    const i2 = makeInputState();

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let alive = true;

    const step = () => {
      // Read inputs
      input.read(P1_KEYS, i1);
      input.read(P2_KEYS, i2);

      updateFighter(p1, i1);
      updateFighter(p2, i2);
      updateFighter(dummy, null);

      // Slowly heal the dummy so it sticks around
      if (dummy.damage > 0) dummy.damage = Math.max(0, dummy.damage - 0.15);
      // Reset dummy if it gets thrown around
      if (dummy.x < 60 || dummy.x + dummy.w > STAGE_W - 60) {
        dummy.x = STAGE_W / 2 - 22;
        dummy.y = 120;
        dummy.vx = 0;
        dummy.vy = 0;
      }

      // Resolve hits
      for (const attacker of fighters) {
        const hb = getActiveHitbox(attacker);
        if (!hb) continue;
        for (const target of fighters) {
          if (target === attacker) continue;
          if (target.hitstun > 0) continue;
          if (rectsOverlap(hb.x, hb.y, hb.w, hb.h, target.x, target.y, target.w, target.h)) {
            applyHit(target, hb);
            // Disable hitbox after first connect to avoid multi-hits
            attacker.attackActive = 0;
            break;
          }
        }
      }

      input.endFrame();
    };

    const render = () => {
      drawStage(ctx);
      // Sort by y so closer fighters draw on top
      const order = [...fighters].sort((a, b) => a.y - b.y);
      for (const f of order) drawFighter(ctx, f);

      // Controls hint
      ctx.save();
      ctx.font = "12px 'Special Elite', monospace";
      ctx.fillStyle = "hsla(45, 25%, 94%, 0.85)";
      ctx.textAlign = "left";
      ctx.fillText("P1: WASD move/jump  ·  S drop  ·  F jab", 20, STAGE_H - 28);
      ctx.textAlign = "right";
      ctx.fillText("Arrows move/jump  ·  ↓ drop  ·  J jab :P2", STAGE_W - 20, STAGE_H - 28);
      ctx.restore();
    };

    const loop = (now: number) => {
      if (!alive) return;
      acc += now - last;
      last = now;
      // Avoid spiral of death
      if (acc > 250) acc = 250;
      while (acc >= FIXED_DT) {
        step();
        acc -= FIXED_DT;
      }
      render();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      input.detach();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={STAGE_W}
      height={STAGE_H}
      className="w-full h-auto max-w-[1024px] border-4 border-ink rounded-md shadow-2xl bg-night"
      style={{ imageRendering: "pixelated" }}
    />
  );
}