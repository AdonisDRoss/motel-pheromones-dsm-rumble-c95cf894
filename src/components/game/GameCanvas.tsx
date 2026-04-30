import { useEffect, useRef, useState } from "react";
import {
  applyHit,
  drawFighter,
  getActiveHitbox,
  getHurtbox,
  rectsOverlap,
  updateFighter,
} from "@/game/fighter";
import { InputManager, P1_KEYS, P2_KEYS, makeInputState } from "@/game/input";
import { drawStage } from "@/game/stage";
import { Fighter, STAGE_H, STAGE_W, Team } from "@/game/types";
import { activeFighter, autoTagIfDown, makeTeam, resetTeam, teamWiped, tickTeam, tryTag } from "@/game/team";
import { drawHud } from "@/game/hud";
import { onHitLanded, tickMeters } from "@/game/meters";
import { emitMeterFull } from "@/game/events";
import { applyCamera, makeCamera, tickCamera } from "@/game/camera";
import { attachDebugHotkey, isDebug, onDebugChange, toggleDebug } from "@/game/debug";
import { AiBrain, makeAiBrain, tickAi } from "@/game/ai";
import { drawHazards, makeHazards, resetHazards, tickHazards, type Hazard } from "@/game/hazards";
import {
  canFireSuper,
  drawSuperScene,
  endSuperScene,
  getSuperScene,
  isSuperSceneActive,
  resetSupers,
  tickSuperScene,
  tryFireSuper,
} from "@/game/supers";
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
import { Bug, Maximize2, Minimize2, Volume2, VolumeX } from "lucide-react";
import { MobileGamepad } from "./MobileGamepad";
import { FighterId } from "@/game/types";
import { preloadFighter } from "@/game/sprites/animator";

const FIXED_DT = 1000 / 60;

/**
 * Draw active hitboxes (red) and hurtboxes (cyan) for visual debugging.
 * Lives at module scope so it doesn't capture per-render state.
 */
function drawDebugBoxes(ctx: CanvasRenderingContext2D, fighters: Fighter[]) {
  ctx.save();
  ctx.lineWidth = 2;
  for (const f of fighters) {
    const hurt = getHurtbox(f);
    if (hurt) {
      ctx.strokeStyle = "hsla(190, 100%, 60%, 0.9)";
      ctx.fillStyle = "hsla(190, 100%, 60%, 0.12)";
      ctx.fillRect(hurt.x, hurt.y, hurt.w, hurt.h);
      ctx.strokeRect(hurt.x, hurt.y, hurt.w, hurt.h);
    }
    const hb = getActiveHitbox(f);
    if (hb) {
      ctx.strokeStyle = "hsla(0, 100%, 60%, 0.95)";
      ctx.fillStyle = "hsla(0, 100%, 60%, 0.18)";
      ctx.fillRect(hb.x, hb.y, hb.w, hb.h);
      ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
    }
  }
  ctx.restore();
}

// Roster ids may be built-in FighterId or runtime-registered custom ids
// (e.g. "custom:<uuid>"). Engine reads sprite/anim manifests by string.
export type RosterId = FighterId | string;
/** A roster is 1..3 fighter ids. 1 = 1v1 mode, 3 = 3v3 mode. */
export type Roster = RosterId[];
export interface GameCanvasProps {
  p1Roster?: Roster;
  p2Roster?: Roster;
  /** When true, P2 is driven by the AI controller. Defaults to true. */
  aiOpponent?: boolean;
  onExit?: () => void;
}

export function GameCanvas({
  p1Roster = ["JT", "Hew", "Donny"],
  p2Roster = ["Bird", "Amber", "Stan Lee"],
  aiOpponent = true,
  onExit,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [muted, setMutedState] = useState(false);
  const [inputMgr, setInputMgr] = useState<InputManager | null>(null);
  const [isFs, setIsFs] = useState(false);
  const [debugOn, setDebugOn] = useState<boolean>(isDebug());

  // F3 hotkey + reactive subscription so the on-screen pill stays in sync.
  useEffect(() => {
    const teardown = attachDebugHotkey();
    const unsub = onDebugChange(setDebugOn);
    return () => { teardown(); unsub(); };
  }, []);

  useEffect(() => {
    const onChange = () => {
      const native = !!(document.fullscreenElement || (document as any).webkitFullscreenElement);
      // Keep native state synced; pseudo-fullscreen is managed via setIsFs directly
      if (native) setIsFs(true);
      else if (!(wrapRef.current?.dataset.pseudoFs === "1")) setIsFs(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange as any);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange as any);
    };
  }, []);

  // Recalculate on orientation / visualViewport changes (Safari address bar collapse).
  useEffect(() => {
    if (!isFs) return;
    const bump = () => {
      // Force a reflow tick by toggling a CSS var on the wrapper
      const el = wrapRef.current;
      if (!el) return;
      el.style.setProperty("--fs-vh", `${(window.visualViewport?.height ?? window.innerHeight)}px`);
      el.style.setProperty("--fs-vw", `${(window.visualViewport?.width ?? window.innerWidth)}px`);
    };
    bump();
    window.addEventListener("orientationchange", bump);
    window.addEventListener("resize", bump);
    window.visualViewport?.addEventListener("resize", bump);
    window.visualViewport?.addEventListener("scroll", bump);
    return () => {
      window.removeEventListener("orientationchange", bump);
      window.removeEventListener("resize", bump);
      window.visualViewport?.removeEventListener("resize", bump);
      window.visualViewport?.removeEventListener("scroll", bump);
    };
  }, [isFs]);

  const toggleFullscreen = async () => {
    const el = wrapRef.current;
    if (!el) return;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    const hasNative = !!(el.requestFullscreen || (el as any).webkitRequestFullscreen);

    // iOS Safari doesn't fullscreen arbitrary elements — use pseudo-fullscreen.
    if (isIOS || !hasNative) {
      const next = !isFs;
      el.dataset.pseudoFs = next ? "1" : "0";
      setIsFs(next);
      return;
    }

    try {
      if (!document.fullscreenElement && !(document as any).webkitFullscreenElement) {
        if (el.requestFullscreen) await el.requestFullscreen();
        else await (el as any).webkitRequestFullscreen?.();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else await (document as any).webkitExitFullscreen?.();
      }
    } catch {
      // Fall back to pseudo-fullscreen if the native request was rejected
      const next = !isFs;
      el.dataset.pseudoFs = next ? "1" : "0";
      setIsFs(next);
    }
  };

  const toggleMute = () => {
    const next = !isMuted();
    setMuted(next);
    setMutedState(next);
    unlockAudio();
  };

  useEffect(() => {
    // Preload sprite strips for the chosen rosters; fighters render capsule until ready.
    [...p1Roster, ...p2Roster].forEach((id) =>
      preloadFighter(id as FighterId).catch(() => {}),
    );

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
      } else if (e.weight === "heavy") {
        // Heavy hit: large burst + meaningful screen shake.
        burstAt(e.x, e.y, 3);
        addTrauma(0.55);
        freeze(60);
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
    onTag(() => {
      sfxTag();
      addTrauma(0.2);
    });
    onMeterFull(() => sfxMeterFull());

    const teamP1: Team = makeTeam("P1", p1Roster as [FighterId, FighterId, FighterId]);
    const teamP2: Team = makeTeam("P2", p2Roster as [FighterId, FighterId, FighterId]);
    let winner: "P1" | "P2" | null = null;
    let roundEndTimer = 0;

    const input = new InputManager();
    input.attach();
    setInputMgr(input);
    const i1 = makeInputState();
    const i2 = makeInputState();
    const aiBrainP2: AiBrain = makeAiBrain();
    const camera = makeCamera();
    const hazards: Hazard[] = makeHazards();

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let alive = true;
    let lastP1InputTrace = "";

    // Hype FX for a successful tag swap
    const onTagSwap = (team: Team) => {
      const f = activeFighter(team);
      const cx = f.x + f.w / 2;
      const cy = f.y + f.h / 2;
      // Ground puff at the entry point + comic name pop above
      burstAt(cx, f.y + f.h, 2);
      burstAt(cx, cy, 1);
      splashAt(cx, f.y - 30, "special", `${f.id.toUpperCase()} IN!`);
    };

    const step = () => {
      // Read inputs
      input.read(P1_KEYS, i1);
      if (aiOpponent) {
        // AI overwrites i2 each frame from team state (ignores keyboard).
        tickAi(aiBrainP2, teamP2, teamP1, i2);
      } else {
        input.read(P2_KEYS, i2);
      }
      // Debug-only input trace (was always-on; floods the console otherwise).
      if (isDebug()) {
        const p1InputTrace = JSON.stringify({
        left: i1.left,
        right: i1.right,
        up: i1.up,
        down: i1.down,
        attack: i1.attack,
        upPressed: i1.upPressed,
        attackPressed: i1.attackPressed,
        tagPressed: i1.tagPressed,
        superPressed: i1.superPressed,
        });
        if (p1InputTrace !== lastP1InputTrace) {
          lastP1InputTrace = p1InputTrace;
          console.log("[touch-input] game loop P1", JSON.parse(p1InputTrace));
        }
      }

      // Round-end pause + restart
      if (winner) {
        roundEndTimer++;
        if (roundEndTimer > 60 * 4) {
          // Auto-restart after 4s
          resetTeam(teamP1, "P1");
          resetTeam(teamP2, "P2");
          resetHazards(hazards);
          winner = null;
          roundEndTimer = 0;
        }
        input.endFrame();
        tickParticles();
        tickSplashes();
        tickShake(FIXED_DT / 1000);
        return;
      }

      // While a super cinematic is playing, skip normal sim — just run FX & the scene.
      if (isSuperSceneActive()) {
        const result = tickSuperScene();
        if (result?.justHit) {
          emitHit({ x: result.hitX, y: result.hitY, weight: getSuperScene()?.kind === "triple_super" ? "super" : "special" });
        }
        if (result?.finished) {
          // Decide which team's super was running and resolve KO auto-tag on the OTHER team
          const sc = getSuperScene();
          const enemy = sc?.attackerSide === "P1" ? teamP2 : teamP1;
          endSuperScene(enemy);
          if (enemy && enemy.fighters[enemy.activeIndex] && !teamWiped(enemy) === false) {
            // no-op; auto-tag handled inside endSuperScene via autoTagIfDown
          }
          // Round-end check after super resolution
          if (teamWiped(teamP1)) winner = "P2";
          else if (teamWiped(teamP2)) winner = "P1";
        }
        input.endFrame();
        tickParticles();
        tickSplashes();
        tickShake(FIXED_DT / 1000);
        return;
      }

      // Super inputs (edge-triggered) — try Combo Blow / Triple Super
      if (i1.superPressed) {
        const kind = tryFireSuper(teamP1, teamP2);
        if (kind) {
          const label = kind === "triple_super" ? "FACTION FURY!" : "COMBO BLOW!";
          splashAt(STAGE_W / 2, STAGE_H / 2 - 40, kind === "triple_super" ? "ko" : "super", label);
          addTrauma(kind === "triple_super" ? 0.9 : 0.6);
          freeze(180);
          if (kind === "triple_super") sfxSuper(); else sfxSpecial();
        }
      }
      if (i2.superPressed) {
        const kind = tryFireSuper(teamP2, teamP1);
        if (kind) {
          const label = kind === "triple_super" ? "FACTION FURY!" : "COMBO BLOW!";
          splashAt(STAGE_W / 2, STAGE_H / 2 - 40, kind === "triple_super" ? "ko" : "super", label);
          addTrauma(kind === "triple_super" ? 0.9 : 0.6);
          freeze(180);
          if (kind === "triple_super") sfxSuper(); else sfxSpecial();
        }
      }

      // Tag inputs (edge-triggered)
      if (i1.tagPressed && tryTag(teamP1)) onTagSwap(teamP1);
      if (i2.tagPressed && tryTag(teamP2)) onTagSwap(teamP2);

      // Tick teams (heal benched, tag cooldown)
      tickTeam(teamP1);
      tickTeam(teamP2);

      // Update only the two active fighters
      const p1Active = activeFighter(teamP1);
      const p2Active = activeFighter(teamP2);
      updateFighter(p1Active, i1);
      updateFighter(p2Active, i2);

      // Resolve hits between the two active fighters only
      const actives: Fighter[] = [p1Active, p2Active];
      for (const attacker of actives) {
        const hb = getActiveHitbox(attacker);
        if (!hb) continue;
        for (const target of actives) {
          if (target === attacker) continue;
          // Hurtbox encapsulates ko / invuln / inset rules in one place.
          const hurt = getHurtbox(target);
          if (!hurt) continue;
          if (rectsOverlap(hb.x, hb.y, hb.w, hb.h, hurt.x, hurt.y, hurt.w, hurt.h)) {
            const hitX = Math.max(hb.x, Math.min(hb.x + hb.w, target.x + target.w / 2));
            const hitY = target.y + target.h / 2;
            const hpBefore = target.hp;
            const attackerFullBefore = attacker.meterFull;
            const targetFullBefore = target.meterFull;
            applyHit(target, hb);
            // Meters update from the actual damage dealt
            onHitLanded(attacker, target, hb.damage);
            const becameKO = hpBefore > 0 && target.hp <= 0;
            const isHeavy =
              hb.owner.attackKind === "heavy" ||
              hb.owner.attackKind === "kick";
            const weight = becameKO ? "ko" : isHeavy ? "heavy" : "jab";
            emitHit({ x: hitX, y: hitY, weight });
            // Splash when meter newly fills
            if (!attackerFullBefore && attacker.meterFull) {
              splashAt(
                attacker.x + attacker.w / 2,
                attacker.y - 50,
                "super",
                attacker.meterKind === "rage" ? "FULL RAGE!" : "FULL GROOVE!",
              );
            }
            if (!targetFullBefore && target.meterFull) {
              splashAt(
                target.x + target.w / 2,
                target.y - 50,
                "super",
                "FULL RAGE!",
              );
            }
            // Disable hitbox after first connect to avoid multi-hits
            attacker.attackActive = 0;
            break;
          }
        }
      }

      // After hits: if an active fighter was KO'd, auto-tag in their next reserve.
      if (autoTagIfDown(teamP1)) onTagSwap(teamP1);
      if (autoTagIfDown(teamP2)) onTagSwap(teamP2);

      // Per-frame meter ticking (combo decay + Rage idle decay) for ALL fighters,
      // including reserves so meters persist correctly while benched.
      tickMeters([...teamP1.fighters, ...teamP2.fighters]);

      // Stage hazards — only the on-stage active fighters can be hit.
      const hazardHits = tickHazards(hazards, [p1Active, p2Active]);
      for (const h of hazardHits) {
        // Reuse the standard hit pipeline so juice (shake/freeze/sfx) fires.
        emitHit({ x: h.x, y: h.y, weight: h.fighter.hp <= 0 ? "ko" : "jab" });
      }

      // Round-end check
      if (teamWiped(teamP1)) winner = "P2";
      else if (teamWiped(teamP2)) winner = "P1";

      input.endFrame();
      tickParticles();
      tickSplashes();
      tickShake(FIXED_DT / 1000);
      // Camera follow runs after physics so it tracks the just-resolved frame.
      tickCamera(camera, [p1Active, p2Active]);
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
      // Camera is applied INSIDE the shake transform so screen-shake still
      // reads as a screen effect rather than a world wobble.
      ctx.save();
      applyCamera(ctx, camera);
      drawStage(ctx, camera);
      // Hazards under fighters/FX, above the stage. Telegraphs need to read clearly.
      drawHazards(ctx, hazards);
      // Draw active fighters only (sorted by y for layering)
      const onstage = [activeFighter(teamP1), activeFighter(teamP2)]
        .sort((a, b) => a.y - b.y);
      for (const f of onstage) drawFighter(ctx, f);
      drawSuperScene(ctx);
      drawParticles(ctx);
      drawSplashes(ctx);
      // Debug overlay: hit/hurtboxes drawn in world-space so they line up.
      if (isDebug()) drawDebugBoxes(ctx, [activeFighter(teamP1), activeFighter(teamP2)]);
      ctx.restore();
      ctx.restore();

      // HUD layer (no shake)
      drawHud(ctx, teamP1, teamP2);

      // Controls hint
      ctx.save();
      ctx.font = "12px 'Special Elite', monospace";
      ctx.fillStyle = "hsla(45, 25%, 94%, 0.85)";
      ctx.textAlign = "left";
      ctx.fillText("P1: WASD · F=A G=B R=X T=Y · H tag", 20, STAGE_H - 14);
      ctx.textAlign = "right";
      ctx.fillText("Arrows · J=A K=B U=X I=Y · L tag :P2", STAGE_W - 20, STAGE_H - 14);
      ctx.restore();

      if (winner) {
        // Round-end overlay
        ctx.save();
        ctx.fillStyle = "hsla(0, 0%, 0%, 0.65)";
        ctx.fillRect(0, 0, STAGE_W, STAGE_H);
        ctx.textAlign = "center";
        ctx.font = "bold 88px Bangers, Impact, sans-serif";
        ctx.lineWidth = 10;
        ctx.strokeStyle = "hsl(0,0%,8%)";
        ctx.strokeText(`${winner} WINS!`, STAGE_W / 2, STAGE_H / 2 - 10);
        ctx.fillStyle = winner === "P1" ? "hsl(330, 95%, 62%)" : "hsl(200, 90%, 65%)";
        ctx.fillText(`${winner} WINS!`, STAGE_W / 2, STAGE_H / 2 - 10);
        ctx.font = "bold 22px Bangers, Impact, sans-serif";
        ctx.fillStyle = "hsl(52, 100%, 60%)";
        ctx.fillText("New round in a moment...", STAGE_W / 2, STAGE_H / 2 + 36);
        ctx.restore();
      }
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
      resetSupers();
    };
  }, [p1Roster, p2Roster]);

  return (
    <div
      ref={wrapRef}
      className={
        isFs
          ? "game-shell is-fullscreen"
          : "game-shell relative w-full max-w-[1024px] mx-auto"
      }
      onPointerDown={() => unlockAudio()}
    >
      {onExit && (
        <button
          type="button"
          onClick={onExit}
          className="absolute top-3 left-3 z-30 bg-ink text-electric-yellow border-2 border-electric-yellow rounded px-3 py-1 font-display text-sm hover:bg-hot-pink hover:text-ink hover:border-ink transition-colors shadow-lg"
        >
          ◀ MENU
        </button>
      )}
      <canvas
        ref={canvasRef}
        width={STAGE_W}
        height={STAGE_H}
        className={
          isFs
            ? "game-canvas bg-night"
            : "game-canvas w-full h-auto border-4 border-ink rounded-md shadow-2xl bg-night"
        }
        style={{ imageRendering: "pixelated" }}
      />
      <button
        type="button"
        onClick={toggleFullscreen}
        aria-label={isFs ? "Exit full screen" : "Enter full screen"}
        className="absolute top-3 right-14 z-30 bg-ink text-electric-yellow border-2 border-electric-yellow rounded-full p-2 hover:bg-hot-pink hover:text-ink hover:border-ink transition-colors shadow-lg"
      >
        {isFs ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
      </button>
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute" : "Mute"}
        className="absolute top-3 right-3 z-30 bg-ink text-electric-yellow border-2 border-electric-yellow rounded-full p-2 hover:bg-hot-pink hover:text-ink hover:border-ink transition-colors shadow-lg"
      >
        {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>
      <button
        type="button"
        onClick={() => toggleDebug()}
        aria-label={debugOn ? "Hide debug overlays" : "Show debug overlays"}
        title="Debug overlays (F3)"
        className={
          "absolute top-3 right-[6.25rem] z-30 border-2 rounded-full p-2 transition-colors shadow-lg " +
          (debugOn
            ? "bg-hot-pink text-ink border-ink"
            : "bg-ink text-electric-yellow border-electric-yellow hover:bg-hot-pink hover:text-ink hover:border-ink")
        }
      >
        <Bug className="w-5 h-5" />
      </button>

      {/* Touch gamepad — only shown on coarse pointer (mobile/tablet) */}
      <div className="hidden [@media(pointer:coarse)]:block">
        <MobileGamepad input={inputMgr} />
      </div>
    </div>
  );
}