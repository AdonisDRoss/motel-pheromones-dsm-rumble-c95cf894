import { useRef, useState, useEffect } from "react";
import { Bug, Maximize2, Minimize2, Volume2, VolumeX } from "./icons";
import { MobileGamepad } from "./MobileGamepad";
import { makeAiBrain, tickAi } from "../../game/ai";
import { isMuted, setMuted, sfxJab, sfxJump, sfxKO, sfxLand, sfxMeterFull, sfxSpecial, sfxSuper, sfxTag, unlockAudio } from "../../game/audio/sfx";
import { drawBeams, resetBeams, updateBeams } from "../../game/beams";
import { applyCamera, makeCamera, tickCamera } from "../../game/camera";
import { attachDebugHotkey, isDebug, onDebugChange, toggleDebug } from "../../game/debug";
import { clearAllHandlers, emitHit, onHit, onJump, onLand, onMeterFull, onTag } from "../../game/events";
import { applyHit, drawFighter, getActiveHitbox, getHurtbox, rectsOverlap, updateFighter } from "../../game/fighter";
import { consumeHitstop, freeze, resetHitstop } from "../../game/fx/hitstop";
import { burstAt, drawParticles, resetParticles, tickParticles } from "../../game/fx/particles";
import { addTrauma, getShakeOffset, resetShake, tickShake } from "../../game/fx/shake";
import { drawSplashes, resetSplashes, splashAt, tickSplashes } from "../../game/fx/splashes";
import { drawHazards, makeHazards, resetHazards, tickHazards } from "../../game/hazards";
import { drawHud } from "../../game/hud";
import { InputManager, P1_KEYS, P2_KEYS, makeInputState } from "../../game/input";
import { onHitLanded, tickMeters } from "../../game/meters";
import { COMBOS, JUMPINS, SPECIALS, getMove } from "../../game/moves";
import { drawProjectiles, resetProjectiles, updateProjectiles } from "../../game/projectiles";
import { preloadFighter } from "../../game/sprites/animator";
import { drawStage } from "../../game/stages/Stage_02_LeftysRooftop";
import { drawSuperScene, endSuperScene, getSuperScene, isSuperSceneActive, resetSupers, tickSuperScene, tryFireSuper } from "../../game/supers";
import { activeFighter, autoTagIfDown, makeTeam, resetTeam, teamWiped, tickTeam, tryTag } from "../../game/team";
import { TRAINING } from "../../game/training";
import { METER_MAX, STAGE_H, STAGE_W } from "../../game/types";

const FIXED_DT = 1e3 / 60;

function drawDebugBoxes(ctx, fighters) {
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

export function GameCanvas({ p1Roster = ["JT", "Hew", "Donny"], p2Roster = ["Bird", "Amber", "Stan Lee"], aiOpponent = true, training = false, onExit }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [muted, setMutedState] = useState(false);
  const [inputMgr, setInputMgr] = useState(null);
  const [isFs, setIsFs] = useState(false);
  const [debugOn, setDebugOn] = useState(isDebug());
  const [, bumpUi] = useState(0);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const [moveTab, setMoveTab] = useState(0);
  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    ["KeyA", "KeyD", "KeyW", "KeyS", "KeyF", "KeyG", "KeyR", "KeyT", "KeyH", "KeyQ"].forEach((code) => inputMgr?.release(code));
  };
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Escape" || e.code === "KeyP") {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    const teardown = attachDebugHotkey();
    const unsub = onDebugChange(setDebugOn);
    return () => {
      teardown();
      unsub();
    };
  }, []);
  useEffect(() => {
    const onChange = () => {
      if (!!(document.fullscreenElement || document.webkitFullscreenElement)) {
        setIsFs(true);
      } else if (wrapRef.current?.dataset.pseudoFs !== "1") {
        setIsFs(false);
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);
  useEffect(() => {
    if (!isFs) {
      return;
    }
    const bump = () => {
      const el = wrapRef.current;
      if (el) {
        el.style.setProperty("--fs-vh", `${window.visualViewport?.height ?? window.innerHeight}px`);
        el.style.setProperty("--fs-vw", `${window.visualViewport?.width ?? window.innerWidth}px`);
      }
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
    if (!el) {
      return;
    }
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const hasNative = !!(el.requestFullscreen || el.webkitRequestFullscreen);
    if (isIOS || !hasNative) {
      const next = !isFs;
      el.dataset.pseudoFs = next ? "1" : "0";
      setIsFs(next);
      return;
    }
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else {
          await el.webkitRequestFullscreen?.();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        await document.webkitExitFullscreen?.();
      }
    }
    catch {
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
    [...p1Roster, ...p2Roster].forEach((id) => preloadFighter(id).catch(() => {
    }));
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    clearAllHandlers();
    onHit((e) => {
      if (e.weight === "jab") {
        burstAt(e.x, e.y, 1);
        addTrauma(0.15);
        sfxJab();
      } else if (e.weight === "heavy") {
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
        addTrauma(1);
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
    const teamP1 = makeTeam("P1", p1Roster);
    const teamP2 = makeTeam("P2", p2Roster);
    // debug handle for automated tests / console tinkering: window.__mpr.teamP1.fighters[0].x = 400
    window.__mpr = { teamP1, teamP2 };
    TRAINING.on = training;
    resetProjectiles();
    resetBeams();
    if (training) {
      teamP2.fighters.forEach((f) => {
        f.isDummy = true;
        f.id = "Dummy";
      });
    }
    const ROUND_FRAMES = 3600 * 4;
    let clock = ROUND_FRAMES;
    let cine = null;
    let winner = null;
    let roundEndTimer = 0;
    const input = new InputManager();
    input.attach();
    setInputMgr(input);
    const i1 = makeInputState();
    const i2 = makeInputState();
    const aiBrainP2 = makeAiBrain();
    const camera = makeCamera();
    const hazards = makeHazards();
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let alive = true;
    let lastP1InputTrace = "";
    const onTagSwap = (team) => {
      const f = activeFighter(team);
      const cx = f.x + f.w / 2;
      const cy = f.y + f.h / 2;
      burstAt(cx, f.y + f.h, 2);
      burstAt(cx, cy, 1);
      splashAt(cx, f.y - 30, "special", `${f.id.toUpperCase()} IN!`);
    };
    const step = () => {
      input.read(P1_KEYS, i1);
      if (cine) {
        cine.n++;
        const { a: attacker, t: victim } = cine;
        if (cine.n % 16 === 8 && cine.n < 90) {
          const tick = victim.maxHp * 0.4 / 5;
          victim.hp = Math.max(0, victim.hp - tick);
          victim.damage += tick * 0.5;
          victim.flashTimer = 6;
          victim.flashStage = "white";
          victim.damageOverlay = Math.min(1, victim.damageOverlay + 0.1);
          emitHit({ x: victim.x + victim.w / 2, y: victim.y + victim.h / 2, weight: "special" });
        }
        if (cine.n >= 96) {
          victim.vx = attacker.facing * 13;
          victim.vy = -10;
          victim.hitstun = 42;
          victim.onGround = false;
          victim.invuln = 10;
          if (victim.hp <= 0) {
            victim.ko = true;
          }
          attacker.attackCooldown = 10;
          attacker.attackKind = "none";
          cine = null;
        }
        input.endFrame();
        tickParticles();
        tickSplashes();
        tickShake(FIXED_DT / 1e3);
        return;
      }
      if (aiOpponent && !training) {
        tickAi(aiBrainP2, teamP2, teamP1, i2);
      } else {
        input.read(P2_KEYS, i2);
      }
      if (isDebug()) {
        const p1InputTrace = JSON.stringify({ left: i1.left, right: i1.right, up: i1.up, down: i1.down, attack: i1.attack, upPressed: i1.upPressed, attackPressed: i1.attackPressed, tagPressed: i1.tagPressed, superPressed: i1.superPressed });
        if (p1InputTrace !== lastP1InputTrace) {
          lastP1InputTrace = p1InputTrace;
          console.log("[touch-input] game loop P1", JSON.parse(p1InputTrace));
        }
      }
      if (winner) {
        roundEndTimer++;
        if (roundEndTimer > 240) {
          resetTeam(teamP1, "P1");
          resetTeam(teamP2, "P2");
          resetHazards(hazards);
          winner = null;
          roundEndTimer = 0;
          clock = ROUND_FRAMES;
        }
        input.endFrame();
        tickParticles();
        tickSplashes();
        tickShake(FIXED_DT / 1e3);
        return;
      }
      if (isSuperSceneActive()) {
        const result = tickSuperScene();
        if (result?.justHit) {
          emitHit({ x: result.hitX, y: result.hitY, weight: getSuperScene()?.kind === "triple_super" ? "super" : "special" });
        }
        if (result?.finished) {
          const enemy = getSuperScene()?.attackerSide === "P1" ? teamP2 : teamP1;
          endSuperScene(enemy);
          if (enemy && enemy.fighters[enemy.activeIndex]) {
            teamWiped(enemy);
          }
          if (teamWiped(teamP1)) {
            winner = "P2";
          } else if (teamWiped(teamP2)) {
            winner = "P1";
          }
        }
        input.endFrame();
        tickParticles();
        tickSplashes();
        tickShake(FIXED_DT / 1e3);
        return;
      }
      if (i1.superPressed) {
        const kind = tryFireSuper(teamP1, teamP2);
        if (kind) {
          const label = kind === "triple_super" ? "FACTION FURY!" : "COMBO BLOW!";
          splashAt(STAGE_W / 2, STAGE_H / 2 - 40, kind === "triple_super" ? "ko" : "super", label);
          addTrauma(kind === "triple_super" ? 0.9 : 0.6);
          freeze(180);
          if (kind === "triple_super") {
            sfxSuper();
          } else {
            sfxSpecial();
          }
        }
      }
      if (i2.superPressed) {
        const kind = tryFireSuper(teamP2, teamP1);
        if (kind) {
          const label = kind === "triple_super" ? "FACTION FURY!" : "COMBO BLOW!";
          splashAt(STAGE_W / 2, STAGE_H / 2 - 40, kind === "triple_super" ? "ko" : "super", label);
          addTrauma(kind === "triple_super" ? 0.9 : 0.6);
          freeze(180);
          if (kind === "triple_super") {
            sfxSuper();
          } else {
            sfxSpecial();
          }
        }
      }
      if (i1.tagPressed && tryTag(teamP1)) {
        onTagSwap(teamP1);
      }
      if (i2.tagPressed && tryTag(teamP2)) {
        onTagSwap(teamP2);
      }
      tickTeam(teamP1);
      tickTeam(teamP2);
      const p1Active = activeFighter(teamP1);
      const p2Active = activeFighter(teamP2);
      p1Active.foe = p2Active;
      p2Active.foe = p1Active;
      updateFighter(p1Active, i1);
      updateFighter(p2Active, i2);
      if (training) {
        TRAINING.hitAge++;
        const dummy = p2Active;
        dummy.facing = p1Active.x < dummy.x ? -1 : 1;
        dummy.crouching = TRAINING.behavior === "crouch" && dummy.onGround && dummy.hitstun === 0;
        dummy.blocking = TRAINING.behavior === "block" && dummy.hitstun === 0;
        if (TRAINING.infinite) {
          if (TRAINING.hitAge > 100 || dummy.hp < dummy.maxHp * 0.3) {
            dummy.hp = dummy.maxHp;
            dummy.damage = 0;
            dummy.damageOverlay = 0;
            dummy.ko = false;
          }
          p1Active.hp = p1Active.maxHp;
          p1Active.meter = METER_MAX;
          p1Active.meterFull = true;
        }
        if (TRAINING.hitAge > 100) {
          TRAINING.combo = 0;
          TRAINING.comboDmg = 0;
        }
      }
      for (const f of [p1Active, p2Active]) {
        if (f.cineBy) {
          cine = { a: f.cineBy, t: f, n: 0 };
          f.cineBy = null;
          f.hitstun = 120;
          f.vx = 0;
          f.vy = 0;
          cine.a.vx = 0;
          cine.a.vy = 0;
        }
      }
      updateProjectiles([p1Active, p2Active], (owner, target, hb) => {
        applyHit(target, hb);
        emitHit({ x: hb.x, y: hb.y, weight: "special" });
      }, getHurtbox);
      updateBeams([p1Active, p2Active], (owner, target, hb) => {
        applyHit(target, hb);
        emitHit({ x: hb.x, y: hb.y, weight: "special" });
      }, getHurtbox);
      const actives = [p1Active, p2Active];
      for (const attacker of actives) {
        const hb = getActiveHitbox(attacker);
        if (hb) {
          for (const target of actives) {
            if (target === attacker) {
              continue;
            }
            const hurt = getHurtbox(target);
            if (hurt && rectsOverlap(hb.x, hb.y, hb.w, hb.h, hurt.x, hurt.y, hurt.w, hurt.h)) {
              const hitX = Math.max(hb.x, Math.min(hb.x + hb.w, target.x + target.w / 2));
              const hitY = target.y + target.h / 2;
              const hpBefore = target.hp;
              const attackerFullBefore = attacker.meterFull;
              const targetFullBefore = target.meterFull;
              applyHit(target, hb);
              onHitLanded(attacker, target, hb.damage);
              const becameKO = hpBefore > 0 && target.hp <= 0;
              const isHeavy = hb.owner.attackKind === "heavy" || hb.owner.attackKind === "kick";
              emitHit({ x: hitX, y: hitY, weight: becameKO ? "ko" : isHeavy ? "heavy" : "jab" });
              if (!attackerFullBefore && attacker.meterFull) {
                splashAt(attacker.x + attacker.w / 2, attacker.y - 50, "super", attacker.meterKind === "rage" ? "FULL RAGE!" : "FULL GROOVE!");
              }
              if (!targetFullBefore && target.meterFull) {
                splashAt(target.x + target.w / 2, target.y - 50, "super", "FULL RAGE!");
              }
              attacker.attackActive = 0;
              break;
            }
          }
        }
      }
      if (autoTagIfDown(teamP1)) {
        onTagSwap(teamP1);
      }
      if (autoTagIfDown(teamP2)) {
        onTagSwap(teamP2);
      }
      tickMeters([...teamP1.fighters, ...teamP2.fighters]);
      const hazardHits = tickHazards(hazards, [p1Active, p2Active]);
      for (const h of hazardHits) {
        emitHit({ x: h.x, y: h.y, weight: h.fighter.hp <= 0 ? "ko" : "jab" });
      }
      if (!winner && !training && !cine && (clock--, clock <= 0)) {
        const teamHealth = (team) => team.fighters.reduce((sum, m) => sum + Math.max(0, m.hp) / Math.max(1, m.maxHp), 0);
        winner = teamHealth(teamP2) > teamHealth(teamP1) ? "P2" : "P1";
      }
      if (teamWiped(teamP1)) {
        winner = "P2";
      } else if (teamWiped(teamP2)) {
        winner = "P1";
      }
      input.endFrame();
      tickParticles();
      tickSplashes();
      tickShake(FIXED_DT / 1e3);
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
      ctx.save();
      applyCamera(ctx, camera);
      drawStage(ctx, camera);
      drawHazards(ctx, hazards);
      const onstage = [activeFighter(teamP1), activeFighter(teamP2)].sort((a, b) => a.y - b.y);
      if (cine) {
        ctx.fillStyle = "rgba(12,0,24,0.55)";
        ctx.fillRect(-3e3, -3e3, 9e3, 9e3);
      }
      for (const f of onstage) {
        drawFighter(ctx, f);
      }
      drawProjectiles(ctx);
      drawBeams(ctx);
      drawSuperScene(ctx);
      drawParticles(ctx);
      drawSplashes(ctx);
      if (isDebug()) {
        drawDebugBoxes(ctx, [activeFighter(teamP1), activeFighter(teamP2)]);
      }
      ctx.restore();
      ctx.restore();
      drawHud(ctx, teamP1, teamP2, training ? null : Math.max(0, Math.ceil(clock / 60)));
      ctx.save();
      ctx.font = "12px 'Special Elite', monospace";
      ctx.fillStyle = "hsla(45, 25%, 94%, 0.85)";
      ctx.textAlign = "left";
      ctx.fillText("P1: WASD \xB7 F=A G=B R=X T=Y \xB7 \u2192+T carry \xB7 \u2190+T throw \xB7 Q ultimate \xB7 H tag", 20, STAGE_H - 14);
      ctx.textAlign = "right";
      ctx.fillText("Arrows \xB7 J=A K=B U=X I=Y \xB7 L tag :P2", STAGE_W - 20, STAGE_H - 14);
      ctx.restore();
      if (cine) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 64px Bangers, Impact, sans-serif";
        ctx.lineWidth = 8;
        ctx.strokeStyle = "#000";
        const wobble = Math.sin(cine.n / 3) * 4;
        ctx.strokeText("ULTIMATE!", STAGE_W / 2 + wobble, STAGE_H / 2 - 80);
        ctx.fillStyle = cine.n % 6 < 3 ? "hsl(48,100%,60%)" : "hsl(26,100%,58%)";
        ctx.fillText("ULTIMATE!", STAGE_W / 2 + wobble, STAGE_H / 2 - 80);
        ctx.restore();
      }
      if (winner) {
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
    const loop = (now) => {
      if (!alive) {
        return;
      }
      if (pausedRef.current) {
        last = now;
        render();
        raf = requestAnimationFrame(loop);
        return;
      }
      const elapsed = now - last;
      last = now;
      acc += elapsed;
      if (acc > 250) {
        acc = 250;
      }
      const frozenMs = Math.min(acc, elapsed);
      for (consumeHitstop(frozenMs) && (acc = Math.max(0, acc - frozenMs)); acc >= FIXED_DT;) {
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
  return <div ref={wrapRef} className={isFs ? "game-shell is-fullscreen" : "game-shell relative w-full max-w-[1024px] mx-auto"} onPointerDown={() => unlockAudio()}>
    {onExit && <button type="button" onClick={onExit} className="absolute top-3 left-3 z-30 bg-ink text-electric-yellow border-2 border-electric-yellow rounded px-3 py-1 font-display text-sm hover:bg-hot-pink hover:text-ink hover:border-ink transition-colors shadow-lg">
    ◀ MENU
  </button>}
    <canvas ref={canvasRef} width={STAGE_W} height={STAGE_H} className={isFs ? "game-canvas bg-night" : "game-canvas w-full h-auto border-4 border-ink rounded-md shadow-2xl bg-night"} style={{ imageRendering: "pixelated" }} />
    <button type="button" onClick={toggleFullscreen} aria-label={isFs ? "Exit full screen" : "Enter full screen"} className="absolute top-3 right-14 z-30 bg-ink text-electric-yellow border-2 border-electric-yellow rounded-full p-2 hover:bg-hot-pink hover:text-ink hover:border-ink transition-colors shadow-lg">
      {isFs ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
    </button>
    <button type="button" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"} className="absolute top-3 right-3 z-30 bg-ink text-electric-yellow border-2 border-electric-yellow rounded-full p-2 hover:bg-hot-pink hover:text-ink hover:border-ink transition-colors shadow-lg">
      {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
    </button>
    <button type="button" onClick={togglePause} aria-label="Pause" title="Pause (P / Esc)" className="absolute top-3 right-[9rem] z-40 bg-ink text-electric-yellow border-2 border-electric-yellow rounded-full px-3 py-1.5 font-display text-sm hover:bg-hot-pink hover:text-ink hover:border-ink transition-colors shadow-lg">
      II
    </button>
    {paused && (() => {
        const roster = Array.from(/* @__PURE__ */ new Set([...p1Roster, ...training ? [] : p2Roster]));
        const shown = roster[Math.min(moveTab, roster.length - 1)];
        const MOVE_NAMES = { lightAttack: "Jab", heavyAttack: "Instrument Swing", kick: "Kick", grab: "Grab", crouchLight: "Low Jab", crouchHeavy: "Low Swing", sweep: "Sweep", jumpPunch: "Air Punch", jumpAttack: "Air Swing", jumpKick: "Air Kick", spinKick: "Spin Kick", scream: "Scream Wave", groundSlam: "Ground Slam", hatThrow: "Hat Throw", bassSpin: "Bass Spin", uppercut: "Spinning Uppercut", karateKick: "Karate Kick", supermanPunch: "Superman Punch", risingKnee: "Rising Knee", stickThrow: "Stick Throw", crashSlam: "Crash Slam", kickRush: "Kick Drum Rush", cymbalLeap: "Cymbal Leap", bassToss: "Bass Toss", holyLight: "Holy Light" };
        const rows = [];
        ["stand", "crouch", "air"].forEach((pos) => ["light", "heavy", "kick"].forEach((btn) => {
          const m = getMove(shown, pos, btn);
          const key = { light: "A", heavy: "B", kick: "X" }[btn];
          const prefix = pos === "stand" ? "" : pos === "crouch" ? "\u2193 + " : "Air ";
          rows.push([`${prefix}${key}`, MOVE_NAMES[m.anim] ?? m.anim, `S${m.startup} A${m.active} R${m.recovery} \xB7 ${m.damage} dmg`]);
        }));
        const specials = SPECIALS[shown] ?? {};
        const jumpIns = JUMPINS[shown];
        if (jumpIns) {
          rows.push(["\u2191 + A", MOVE_NAMES[jumpIns.light.anim] ?? jumpIns.light.anim, `S${jumpIns.light.startup} A${jumpIns.light.active} R${jumpIns.light.recovery} \xB7 ${jumpIns.light.damage} dmg`]);
          rows.push(["\u2191 + X", MOVE_NAMES[jumpIns.kick.anim] ?? jumpIns.kick.anim, `S${jumpIns.kick.startup} A${jumpIns.kick.active} R${jumpIns.kick.recovery} \xB7 ${jumpIns.kick.damage} dmg`]);
        }
        ["light", "kick", "heavy"].forEach((btn) => {
          const s = specials[btn];
          if (s) {
            rows.push([`\u2193 \u2192 + ${btn === "kick" ? "X" : btn === "light" ? "A" : "B"}`, MOVE_NAMES[s.anim] ?? s.anim, s.proj ? `Ranged \xB7 ${s.proj.dmg} dmg` : `S${s.startup} A${s.active} R${s.recovery} \xB7 ${s.damage} dmg`]);
          }
        });
        rows.push(["\u2192 + Y", "Carry", "walk, any button tosses \xB7 12 dmg"]);
        rows.push(["\u2190 + Y", "Throw", "over the shoulder \xB7 14 dmg"]);
        rows.push(["Q / L", shown === "JT" ? "Holy Light" : "Ultimate", shown === "JT" ? "aim with stick \xB7 40%" : "full groove \xB7 40%"]);
        return <div className="fixed inset-0 z-[60] h-[100dvh] bg-ink/95 text-paper font-punk flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
          <div className="flex flex-wrap items-center gap-2 py-2 border-b-2 border-hot-pink shrink-0 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
            <h2 className="font-display text-xl sm:text-3xl text-hot-pink tracking-widest mr-2">
              PAUSED
            </h2>
            <div className="flex flex-wrap gap-1 flex-1">
              {roster.map((id, idx) => <button key={id} type="button" onClick={() => setMoveTab(idx)} className={"px-2 py-0.5 border-2 text-[11px] " + (idx === moveTab ? "bg-white text-ink border-white" : "border-hot-pink text-hot-pink")}>
          {id.toUpperCase()}
        </button>)}
            </div>
            <button type="button" onClick={togglePause} className="bg-electric-yellow text-ink font-display px-3 py-0.5 border-2 border-ink text-sm">
              RESUME
            </button>
            {onExit && <button type="button" onClick={onExit} className="border-2 border-hot-pink text-hot-pink px-2 py-0.5 font-display text-sm">
          MENU
        </button>}
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain [touch-action:pan-y] py-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
            <div className="grid grid-cols-1 min-[600px]:grid-cols-2 gap-x-5 text-[11px] sm:text-sm leading-tight w-full">
              {rows.map(([keys, label, info]) => <div key={keys + label} className="flex items-baseline justify-between gap-2 border-b border-paper/15 py-[3px]">
          <span className="min-w-0 whitespace-nowrap">
            <b className="text-electric-yellow mr-1">
              {keys}
            </b>
            {label}
          </span>
          <span className="text-paper/55 text-right shrink-0 whitespace-nowrap">
            {info}
          </span>
        </div>)}
            </div>
            <h3 className="mt-2 font-display text-sm sm:text-lg text-electric-yellow">
              COMBOS
            </h3>
            <ul className="text-[10px] sm:text-sm text-paper/90">
              {(COMBOS[shown] ?? ["A, A, A, B  \u2014  chain lights into a heavy"]).map((line) => <li key={line}>
          {"\u2022 "}
          {line}
        </li>)}
            </ul>
            <p className="text-[9px] sm:text-xs text-paper/50">
              {"Cancel on hit or block: each normal must outrank the last (A < X < B < \u2193\u2192 special)."}
            </p>
            <p className="mt-1 text-[9px] sm:text-xs text-paper/70 pb-2">
              Hold back + X to guard in place (back alone walks away). Tap ↑ with A or X for rising attacks. Press Y just before a grab to tech it. S = startup, A = active, R = recovery (frames).
            </p>
          </div>
        </div>;
      })()}
    {training && <div className="absolute top-14 left-3 z-30 flex flex-col gap-1 font-punk text-[11px] sm:text-xs">
        {[["DUMMY", TRAINING.behavior.toUpperCase(), () => {
              TRAINING.behavior = TRAINING.behavior === "stand" ? "crouch" : TRAINING.behavior === "crouch" ? "block" : "stand";
            }], ["HITBOXES", debugOn ? "ON" : "OFF", () => {
              toggleDebug();
            }], ["INFINITE", TRAINING.infinite ? "ON" : "OFF", () => {
              TRAINING.infinite = !TRAINING.infinite;
            }]].map(([label, value, action]) => <button key={label} type="button" onClick={() => {
            action();
            bumpUi((n) => n + 1);
          }} className="bg-ink/90 text-paper border-2 border-acid-green rounded px-2 py-1 text-left hover:bg-acid-green hover:text-ink">
              {label}
              {": "}
              <span className="text-electric-yellow">
                {value}
              </span>
            </button>)}
      </div>}
    <button type="button" onClick={() => toggleDebug()} aria-label={debugOn ? "Hide debug overlays" : "Show debug overlays"} title="Debug overlays (F3)" className={"absolute top-3 right-[6.25rem] z-30 border-2 rounded-full p-2 transition-colors shadow-lg " + (debugOn ? "bg-hot-pink text-ink border-ink" : "bg-ink text-electric-yellow border-electric-yellow hover:bg-hot-pink hover:text-ink hover:border-ink")}>
      <Bug className="w-5 h-5" />
    </button>
    <div className="hidden [@media(pointer:coarse)]:block">
      {!paused && <MobileGamepad input={inputMgr} />}
    </div>
  </div>;
}
