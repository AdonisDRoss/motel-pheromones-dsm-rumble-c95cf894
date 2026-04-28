import { useEffect, useRef, useState } from "react";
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
import {
  HitEvent,
  clearAllHandlers,
  emitHit,
  onHit,
  onJump,
  onLand,
  onTag,
  onMeterFull,
} from "@/game/events";
import { addTrauma, getShakeOffset, resetShake, tickShake } from "@/game/fx/shake";
import { consumeHitstop, freeze, resetHitstop } from "@/game/fx/hitstop";
import { burstAt, drawParticles, resetParticles, tickParticles } from "@/game/fx/particles";
import { drawSplashes, resetSplashes, splashAt, tickSplashes } from "@/game/fx/splashes";
import {
  isMuted, setMuted, sfxJab, sfxJump, sfxKO, sfxLand, sfxMeterFull,
  sfxSpecial, sfxSuper, sfxTag, unlockAudio,
} from "@/game/audio/sfx";
import { Volume2, VolumeX } from "lucide-react";
import { MobileGamepad } from "./MobileGamepad";

const FIXED_DT = 1000 / 60;

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [muted, setMutedState] = useState(false);
  const [inputMgr, setInputMgr] = useState<InputManager | null>(null);

  const toggleMute = () => {
    const next = !isMuted();
    setMuted(next);
    setMutedState(next);
    unlockAudio();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // --- Subscribe juice systems to game events ---
    clearAllHandlers();
    onHit((e: HitEvent) => {
      if (e.weight === "jab") {
        burstAt(e.x, e.y, 1);
        addTrauma(0.15);
        sfxJab();
      } else if (e.weight === "special") {
        burstAt(e.x, e.y, 2);
        splashAt(e.x, e.y - 30, "special");
        addTrauma(0.4);
        freeze(80);
        sfxSpecial();
      } else if (e.weight === "super") {
        burstAt(e.x, e.y, 3);
        splashAt(e.x, e.y - 30, "super");
        addTrauma(0.7);
        freeze(140);
        sfxSuper();
      } else if (e.weight === "ko") {
        burstAt(e.x, e.y, 3);
        splashAt(e.x, e.y - 30, "ko");
        addTrauma(1.0);
        freeze(160);
        sfxKO();
      }
    });
    onJump(() => sfxJump());
    onLand(() => sfxLand());
    onTag(() => sfxTag());
    onMeterFull(() => sfxMeterFull());

    // Session 1: P1 fighter (JT) + P2 fighter (Bird) + a training dummy.
    // (P2 controls Bird so you can already test 1v1 feel; tag system arrives Session 2.)
    const p1 = makeFighter("JT", 220, 120, 1);
    const p2 = makeFighter("Bird", STAGE_W - 264, 120, -1);
    const dummy = makeFighter("Hew", STAGE_W / 2 - 22, 120, -1);
    dummy.isDummy = true;

    const fighters: Fighter[] = [p1, p2, dummy];

    const input = new InputManager();
    input.attach();
    setInputMgr(input);
    const i1 = makeInputState();
    const i2 = makeInputState();

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let alive = true;

    const dummyHpThreshold = 100;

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
        // Treat off-stage reset as a KO for juice purposes
        emitHit({
          x: dummy.x + dummy.w / 2,
          y: dummy.y + dummy.h / 2,
          weight: "ko",
        });
        dummy.x = STAGE_W / 2 - 22;
        dummy.y = 120;
        dummy.vx = 0;
        dummy.vy = 0;
        dummy.damage = 0;
      }

      // Resolve hits
      for (const attacker of fighters) {
        const hb = getActiveHitbox(attacker);
        if (!hb) continue;
        for (const target of fighters) {
          if (target === attacker) continue;
          if (target.hitstun > 0) continue;
          if (rectsOverlap(hb.x, hb.y, hb.w, hb.h, target.x, target.y, target.w, target.h)) {
            const hitX = Math.max(hb.x, Math.min(hb.x + hb.w, target.x + target.w / 2));
            const hitY = target.y + target.h / 2;
            const damageBefore = target.damage;
            applyHit(target, hb);
            // Session 1 only emits jabs; heavier weights wired in later sessions.
            const weight = damageBefore + hb.damage >= dummyHpThreshold && target.isDummy
              ? "ko"
              : "jab";
            emitHit({ x: hitX, y: hitY, weight });
            // Disable hitbox after first connect to avoid multi-hits
            attacker.attackActive = 0;
            break;
          }
        }
      }

      input.endFrame();
      tickParticles();
      tickSplashes();
      tickShake(FIXED_DT / 1000);
    };

    const render = () => {
      const sh = getShakeOffset();
      ctx.save();
      ctx.translate(sh.x, sh.y);
      if (sh.rot) {
        ctx.translate(STAGE_W / 2, STAGE_H / 2);
        ctx.rotate(sh.rot);
        ctx.translate(-STAGE_W / 2, -STAGE_H / 2);
      }
      drawStage(ctx);
      // Sort by y so closer fighters draw on top
      const order = [...fighters].sort((a, b) => a.y - b.y);
      for (const f of order) drawFighter(ctx, f);
      drawParticles(ctx);
      drawSplashes(ctx);
      ctx.restore();

      // HUD layer (no shake)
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
      const elapsed = now - last;
      last = now;
      acc += elapsed;
      // Avoid spiral of death
      if (acc > 250) acc = 250;

      // Hitstop: drain frozen time from the accumulator instead of stepping sim.
      // FX (particles, splashes, shake) keep animating because we still render every frame.
      const frozenMs = Math.min(acc, elapsed);
      if (consumeHitstop(frozenMs)) {
        // We "consumed" wallclock time during freeze — skip that much sim by draining acc.
        acc = Math.max(0, acc - frozenMs);
      }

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
      setInputMgr(null);
      clearAllHandlers();
      resetParticles();
      resetSplashes();
      resetShake();
      resetHitstop();
    };
  }, []);

  return (
    <div
      className="relative w-full max-w-[1024px] mx-auto"
      onPointerDown={() => unlockAudio()}
    >
      <canvas
        ref={canvasRef}
        width={STAGE_W}
        height={STAGE_H}
        className="w-full h-auto border-4 border-ink rounded-md shadow-2xl bg-night"
        style={{ imageRendering: "pixelated" }}
      />
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute" : "Mute"}
        className="absolute top-3 right-3 z-30 bg-ink text-electric-yellow border-2 border-electric-yellow rounded-full p-2 hover:bg-hot-pink hover:text-ink hover:border-ink transition-colors shadow-lg"
      >
        {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>

      {/* Touch gamepad — only shown on coarse pointer (mobile/tablet) */}
      <div className="hidden [@media(pointer:coarse)]:block">
        <MobileGamepad input={inputMgr} />
      </div>
    </div>
  );
}