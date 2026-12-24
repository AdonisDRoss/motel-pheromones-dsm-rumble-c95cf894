import { useRef, useState, useEffect } from "react";
import { Bug, Maximize2, Minimize2, Volume2, VolumeX } from "./icons";
import { MobileGamepad } from "./MobileGamepad";
import { isGamepadConnected, onGamepadChange } from "../../game/gamepad";
import { gauntletDifficulty, makeAiBrain, tickAi } from "../../game/ai";
import { DifficultyPicker } from "./OptionsScreen";
import { isMuted, setMuted, sfxBell, sfxDoorBreak, sfxGrunt, sfxImpact, sfxJump, sfxAnnounce, sfxKO, sfxLand, sfxRoundCall, sfxMeterFull, sfxSpecial, sfxSuper, sfxSwing, sfxTag, sfxUltimate, unlockAudio } from "../../game/audio/sfx";
import { drawBeams, resetBeams, snapshotBeams, updateBeams } from "../../game/beams";
import { drawSatellite, resetSatellite, updateSatellite } from "../../game/satellite";
import { playMusic, setMusicDuck, setMusicRate } from "../../game/audio/music";
import { BOSS_FIGHTERS } from "../../game/bosses";
import { applyCamera, focusCamera, makeCamera, minZoomFor, tickCamera } from "../../game/camera";
import { attachDebugHotkey, isDebug, onDebugChange, toggleDebug } from "../../game/debug";
import { clearAllHandlers, emitHit, onBounce, onHit, onJump, onLand, onMeterFull, onSwing, onTag, onUltimate } from "../../game/events";
import { FIGHTER_COLORS, REVERSE_FLASH_FRAMES, ULT_BANNER_FRAMES, applyHit, drawFighter, getActiveHitbox, getHurtbox, rectsOverlap, updateFighter } from "../../game/fighter";
import { tickEgoDrain } from "../../game/egoDrain";
import { FIRST_BREAK, FLOOR_BREAK, currentScreenPrompt, followBubble, resetBreakout, resetMatchBreaks, tagIsScreenChange, tickBreakout } from "../../game/breakout";
import { drawScreenPrompt } from "../../game/screenPrompt";
import { drawSpeechBubble } from "../../game/speechBubble";
import { tickOpenMic } from "../../game/openMic";
import { DRUM_LAUNCH_VY, DRUM_THROW_TICK, startDrumFall } from "../../game/drumFall";
import { tickCrashTest } from "../../game/crashTest";
import { tickSouthernDraw } from "../../game/southernDraw";
import { drawBassWhip, tickBassWhip } from "../../game/bassWhip";
import { consumeHitstop, freeze, resetHitstop } from "../../game/fx/hitstop";
import { slowmoScale, slowmoTick } from "../../game/fx/slowmo";
import { getProjectiles } from "../../game/projectiles";
import { burstAt, drawParticles, resetParticles, snapshotParticles, tickParticles } from "../../game/fx/particles";
import { addTrauma, getShakeOffset, resetShake, tickShake } from "../../game/fx/shake";
import { drawSplashes, resetSplashes, snapshotSplashes, splashAt, tickSplashes } from "../../game/fx/splashes";
import { drawHazards, makeHazards, resetHazards, stageHasHazards, tickHazards } from "../../game/hazards";
import { drawHud } from "../../game/hud";
import { InputManager, P1_KEYS, P2_KEYS, makeInputState } from "../../game/input";
import { onHitLanded, tickMeters } from "../../game/meters";
import { classStats, ultimateScale } from "../../game/classes";
import { BACK_SPECIALS, COMBOS, JUMPINS, MOVE_NAMES, SPECIALS, getMove } from "../../game/moves";
import { drawHairLashes, drawProjectiles, resetProjectiles, snapshotProjectiles, updateProjectiles } from "../../game/projectiles";
import { drawSmokeClouds, resetSmokeClouds, tickSmokeClouds } from "../../game/smokeCloud";
import { getAnimState, preloadFighter, setAnimState } from "../../game/sprites/animator";
import { PLATFORMS, WORLD, drawStage, drawStageFront, drawsOverFront, startFight } from "../../game/stages/current";
import { floorLineY } from "../../game/stages/floorLine";
import { selectStage } from "../../game/stages";
import { drawSuperScene, endSuperScene, getSuperScene, isSuperSceneActive, resetSupers, snapshotSuperScene, tickSuperScene, tryFireSuper } from "../../game/supers";
import { activeFighter, autoTagIfDown, makeTeam, resetTeam, tickTeam, tryTag } from "../../game/team";
import { TRAINING, dummyHidden } from "../../game/training";
import { drawLessonBubble, drawLessonPanel, makeLesson, tickLesson } from "../../game/lessons";
import { METER_MAX, STAGE_H, STAGE_W } from "../../game/types";
import { pickVictoryLine } from "../../game/victoryLines";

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

export function GameCanvas({ p1Roster = ["JT", "Hew", "Donny"], p2Roster = ["Jackson", "Amber", "Johnny"], aiOpponent = true, training = false, spectate = false, stageId = "leftys", music = null, gauntletTier = null, p2Names = null, roundsToWin = 2, untimed = false, onExit, onMatchEnd }) {
  // the game loop is set up once per roster, so it calls the latest callback through this ref
  const matchEndRef = useRef(onMatchEnd);
  matchEndRef.current = onMatchEnd;
  // a connected controller replaces the on-screen buttons
  const [padOn, setPadOn] = useState(isGamepadConnected());
  useEffect(() => onGamepadChange(setPadOn), []);
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [muted, setMutedState] = useState(false);
  const [inputMgr, setInputMgr] = useState(null);
  const [isFs, setIsFs] = useState(false);
  const [debugOn, setDebugOn] = useState(isDebug());
  const [, bumpUi] = useState(0);
  const [paused, setPaused] = useState(false);
  // end-of-match menu: { side, score } while showing, null otherwise
  const [matchMenu, setMatchMenu] = useState(null);
  const [matchSel, setMatchSel] = useState(0);
  const rematchRef = useRef(null);
  const pausedRef = useRef(false);
  // HAZARDS ON/OFF from the pause screen. Kept for this fight screen, so it survives rematches.
  const hazardsOnRef = useRef(true);
  const [moveTab, setMoveTab] = useState(0);
  // the pause screen works with a controller or the keyboard: d-pad / arrows / WASD move between its buttons, A / Enter presses the one
  // in focus. RESUME gets focus when the screen opens (Start resumes too; see readPad in game/gamepad.js). The screen re-renders
  // (its buttons are replaced), so the focused button is remembered by index, and focus is put back after every render.
  const pauseFocus = useRef(0);
  const pauseButtons = () => Array.from(document.querySelectorAll('[data-pause="1"] button'));
  useEffect(() => {
    if (!paused) {
      return;
    }
    const at = pauseButtons().findIndex((b) => b.textContent.trim() === "RESUME");
    pauseFocus.current = at >= 0 ? at : 0;
  }, [paused]);
  useEffect(() => {
    if (!paused) {
      return;
    }
    const list = pauseButtons();
    if (list.length) {
      list[Math.min(pauseFocus.current, list.length - 1)].focus();
    }
  });
  useEffect(() => {
    if (!paused) {
      return undefined;
    }
    const onKey = (e) => {
      const list = pauseButtons();
      if (!list.length) {
        return;
      }
      const n = list.length;
      const cur = Math.min(pauseFocus.current, n - 1);
      if (["ArrowDown", "ArrowRight", "KeyS", "KeyD"].includes(e.code)) {
        e.preventDefault();
        pauseFocus.current = (cur + 1) % n;
        list[pauseFocus.current].focus();
      } else if (["ArrowUp", "ArrowLeft", "KeyW", "KeyA"].includes(e.code)) {
        e.preventDefault();
        pauseFocus.current = (cur - 1 + n) % n;
        list[pauseFocus.current].focus();
      } else if (["Enter", "KeyF", "KeyJ"].includes(e.code)) {
        // preventDefault stops the browser's own click, so the press is counted once
        e.preventDefault();
        list[cur].click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused]);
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
        sfxImpact(e);
      } else if (e.weight === "heavy") {
        burstAt(e.x, e.y, 3);
        addTrauma(0.55);
        freeze(60);
        sfxImpact(e);
      } else if (e.weight === "special") {
        burstAt(e.x, e.y, 2);
        splashAt(e.x, e.y - 30, "special");
        addTrauma(0.4);
        freeze(80);
        sfxImpact(e);
      } else if (e.weight === "super") {
        burstAt(e.x, e.y, 3);
        splashAt(e.x, e.y - 30, "super");
        addTrauma(0.7);
        freeze(140);
        sfxImpact(e);
      } else if (e.weight === "ko") {
        burstAt(e.x, e.y, 3);
        splashAt(e.x, e.y - 30, "ko");
        addTrauma(1);
        freeze(160);
      }
      // the fighter who took the hit grunts over the impact (ko keeps the knockout sound alone; a block doesn't grunt)
      if (!e.blocked) {
        sfxGrunt(e.victim, e.weight);
      }
    });
    onJump(() => sfxJump());
    onLand(() => sfxLand());
    onTag(() => {
      sfxTag();
      addTrauma(0.2);
    });
    onMeterFull(() => sfxMeterFull());
    onUltimate((id) => sfxUltimate(id));
    onSwing((kind) => sfxSwing(kind));
    onBounce(() => sfxBell());
    selectStage(stageId); // before teams/hazards so spawns, platforms and size match the level
    const teamP1 = makeTeam("P1", p1Roster);
    const teamP2 = makeTeam("P2", p2Roster);
    // a gauntlet ninja gets harder each round: more health and harder hits (classes.js), and a sharper CPU (ai.js)
    if (p2Names) {
      teamP2.fighters.forEach((f, i) => {
        if (p2Names[i]) f.displayName = p2Names[i];
      });
    }
    if (gauntletTier !== null) {
      const healthMul = 1 + 0.05 * gauntletTier;
      for (const f of teamP2.fighters) {
        f.healthTier = healthMul;
        f.dmgTier = 1 + 0.035 * gauntletTier;
        f.maxHp = Math.round(f.maxHp * healthMul);
        f.hp = f.maxHp;
      }
    }
    // debug handle for automated tests / console tinkering: window.__mpr.teamP1.fighters[0].x = 400
    window.__mpr = { teamP1, teamP2, get arrows() {
      return getProjectiles().filter((p) => p.anim === "arrow");
    }, get projectiles() {
      return getProjectiles();
    }, get hazards() {
      return hazards;
    }, get phase() {
      return phase;
    }, get score() {
      return { ...wins, round: roundNo, matchOver };
    }, skip: () => {
      skipTap = true;
    } };
    // a boss fight (Halvorsen) plays the boss track over the stage's own music
    const bossFight = [...teamP1.fighters, ...teamP2.fighters].some((f) => BOSS_FIGHTERS.includes(f.id));
    playMusic(music ?? (bossFight ? "boss" : WORLD.music));
    TRAINING.on = training;
    TRAINING.dummyOn = true;
    TRAINING.mode = "teach";
    resetProjectiles();
    resetSmokeClouds();
    resetBeams();
    resetSatellite();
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
    const input = new InputManager();
    input.attach();
    setInputMgr(input);
    const i1 = makeInputState();
    const i2 = makeInputState();
    const aiBrainP2 = makeAiBrain();
    if (gauntletTier !== null) {
      aiBrainP2.diffOverride = gauntletDifficulty(gauntletTier);
    }
    const aiBrainP1 = makeAiBrain(); // spectator mode: P1 plays itself too
    let matchEndN = 0;
    const camera = makeCamera();
    camera.cx = (WORLD.spawnP1 + WORLD.spawnP2) / 2 + 22;
    camera.zoom = minZoomFor();
    camera.cy = 400;
    focusCamera(camera, camera.cx, camera.cy, camera.zoom, 1);
    const hazards = makeHazards();
    resetMatchBreaks();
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
    // ---- KO slow-mo -> replay -> victory quote --------------------------------
    // phase: "play" (normal fight), "ko" (slow-motion KO cam), "replay" (skippable
    // replay of the final KO), "victory" (winner's pose + speech bubble)
    let phase = "play";
    // best two out of three rounds
    const ROUNDS_TO_WIN = roundsToWin;
    const wins = { P1: 0, P2: 0 };
    let roundNo = 1;
    let matchOver = false;
    // round intro, timed in frames (60 = 1 s):
    //   "Prepare yourself!" -> "Round N... FIGHT!" (round 3: "Final round... FIGHT!") -> "3, 2, 1" -> go
    const PREP = 78;
    const FIGHT_AT = { 1: 80, 2: 72 }; // where "fight" lands inside the round-one / round-two clips
    let introN = 0;
    let introPlan = null;
    let introText = "";
    let introTextAt = 0;
    const announceRound = () => {
      const final = roundNo >= 3;
      const fightAt = PREP + (final ? 96 : FIGHT_AT[roundNo] ?? 75);
      const events = [
        { at: 0, say: "prepare-yourself", text: "PREPARE YOURSELF" },
        final ? { at: PREP, say: "final-round", text: "FINAL ROUND" } : { at: PREP, round: roundNo, text: `ROUND ${roundNo}` },
        { at: fightAt, say: final ? "fight" : null, text: "FIGHT!" },
        { at: fightAt + 48, say: "three", text: "3" },
        { at: fightAt + 93, say: "two", text: "2" },
        { at: fightAt + 138, say: "one", text: "1" },
      ];
      introPlan = { events, end: fightAt + 183 };
      introN = 0;
      phase = "intro";
    };
    const introStep = () => {
      for (const ev of introPlan.events) {
        if (ev.at === introN) {
          if (ev.round) {
            sfxRoundCall(ev.round);
          } else if (ev.say) {
            sfxAnnounce(ev.say);
          }
          introText = ev.text;
          introTextAt = introN;
        }
      }
      introN++;
      for (const f of [activeFighter(teamP1), activeFighter(teamP2)]) {
        updateFighter(f, EMPTY_INPUT);
      }
      tickParticles();
      tickSplashes();
      tickShake(FIXED_DT / 1e3);
      tickCamera(camera, [activeFighter(teamP1), activeFighter(teamP2)]);
      if (introN >= introPlan.end) {
        phase = "play";
        startFight();
      }
    };
    let koSeq = null;
    // the floor the last knockout came to rest on: the next round starts there (null: the stage's start floor)
    let koFloorFeet = null;
    let replay = null;
    let victory = null;
    // a round that ends on a tied clock (see playStep): no point for either side, the DRAW card holds for DRAW_FRAMES
    let drawN = 0;
    const DRAW_FRAMES = 150;
    let timeScale = 1;
    let skipTap = false;
    const REC_MAX = 300; // 5 seconds of recorded frames for the replay
    const REPLAY_LEAD = 150; // how much fight to show before the KO hit
    const BREAK_LEAD = 90; // how much fight to show before a door break (1.5 s)
    const rec = [];
    const EMPTY_INPUT = makeInputState();
    const anyPressed = (i) => i.attackPressed || i.lightPressed || i.heavyPressed || i.kickPressed || i.grabPressed || i.superPressed || i.tagPressed;
    const FLOOR_Y = () => floorLineY();
    const cloneFighter = (f) => ({ ...f, trail: f.trail.map((t) => ({ ...t })), foe: null, carriedBy: null, carrying: null, slamBy: null, anim: getAnimState(f) });
    const recordFrame = () => {
      const fighters = [activeFighter(teamP1), activeFighter(teamP2)];
      const sh = getShakeOffset();
      rec.push({ fighters: fighters.map(cloneFighter), cam: { ...camera }, sh: { ...sh }, hz: hazardsOnRef.current ? hazards.map((h) => ({ ...h })) : [], proj: snapshotProjectiles(), beams: snapshotBeams(), parts: snapshotParticles(), splashes: snapshotSplashes(), sup: snapshotSuperScene(), cine: !!cine });
      if (rec.length > REC_MAX) {
        rec.shift();
      }
    };
    const startKo = (victim, killer, victimTeam) => {
      const final = victimTeam.fighters.every((m) => m.ko);
      victim.koShow = true;
      victim.koSeen = true;
      victim.carriedBy = null;
      victim.slamBy = null;
      victim.pose = null;
      victim.floorTimer = 0;
      // make sure the knockout sends them flying, even off a light hit
      const away = victim.x + victim.w / 2 >= killer.x + killer.w / 2 ? 1 : -1;
      if (Math.abs(victim.vx) < 6) {
        victim.vx = away * 7;
      }
      victim.vy = Math.min(victim.vy, -8.5);
      victim.onGround = false;
      koSeq = { victim, killer, victimTeam, final, n: 0, dur: final ? 72 : 40 };
      sfxKO(); // every knockout, however it happened (hit, projectile, throw, super, hazard)
      if (final) {
        resetSplashes(); // the big K.O. title takes over from the small hit words
      }
      phase = "ko";
      timeScale = final ? 0.28 : 0.4;
      setMusicRate(final ? 0.6 : 0.78);
    };
    // simple ragdoll arc for the KO'd fighter: fly, bounce once, slide to a stop
    // the surface a falling KO'd fighter lands on: the highest platform under them that they were at or above
    // last frame (a ring, a roof, a ledge), otherwise the floor
    const koSurface = (f, prevFeet) => {
      let top = FLOOR_Y();
      const cx = f.x + f.w / 2;
      for (const p of PLATFORMS) {
        if (p.y >= prevFeet - 0.5 && p.y < top && cx >= p.x && cx <= p.x + p.w) {
          top = p.y;
        }
      }
      return top;
    };
    const koPhysics = (f) => {
      if (f.onGround) {
        f.vx *= 0.82;
        f.x += f.vx;
      } else {
        const prevFeet = f.y + f.h;
        f.vy += 0.55;
        f.x += f.vx;
        f.y += f.vy;
        const surface = koSurface(f, prevFeet);
        if (f.y + f.h >= surface) {
          f.y = surface - f.h;
          if (f.vy > 5) {
            f.vy *= -0.35;
            f.vx *= 0.6;
            addTrauma(0.35);
            burstAt(f.x + f.w / 2, surface, 1);
          } else {
            f.vy = 0;
            f.onGround = true;
          }
        }
      }
      f.x = Math.max(WORLD.wallL + 4, Math.min(WORLD.wallR - f.w - 4, f.x));
    };
    const koStep = () => {
      const { victim, killer } = koSeq;
      koSeq.n++;
      killer.foe = victim;
      updateFighter(killer, EMPTY_INPUT);
      koPhysics(victim);
      updateProjectiles([], () => {
      }, getHurtbox);
      tickParticles();
      tickSplashes();
      tickShake(FIXED_DT / 1e3);
      const vx = victim.x + victim.w / 2;
      const vy = victim.y + victim.h / 2;
      const kx = killer.x + killer.w / 2;
      const ky = killer.y + killer.h / 2;
      focusCamera(camera, vx * 0.65 + kx * 0.35, vy * 0.65 + ky * 0.35 - 10, koSeq.final ? 1.65 : 1.45, 0.1);
      recordFrame();
      if (koSeq.n >= koSeq.dur) {
        timeScale = 1;
        setMusicRate(1);
        if (koSeq.final && teamP1.fighters.every((m) => m.ko) && teamP2.fighters.every((m) => m.ko)) {
          // both teams' last fighters went down on the same frame: nobody wins the round, the same as a tied clock
          for (const m of [activeFighter(teamP1), activeFighter(teamP2)]) {
            m.koShow = true;
            m.koSeen = true;
          }
          koSeq = null;
          koFloorFeet = null;
          splashAt(STAGE_W / 2, STAGE_H / 2 - 40, "ko", "DRAW");
          startDraw();
        } else if (koSeq.final) {
          winner = koSeq.victimTeam === teamP1 ? "P2" : "P1";
          // the next round starts on the floor this knockout came to rest on
          koFloorFeet = koSeq.victim.onGround ? koSeq.victim.y + koSeq.victim.h : null;
          startReplay();
        } else {
          koSeq.victim.koShow = false;
          if (autoTagIfDown(koSeq.victimTeam)) {
            onTagSwap(koSeq.victimTeam);
          }
          koSeq = null;
          phase = "play";
        }
      }
    };
    const startReplay = () => {
      const koAt = rec.length - koSeq.n - 1;
      const from = Math.max(0, koAt - REPLAY_LEAD);
      // full speed up to the knockout, then slow motion for the hit and the fall; then the victory
      replay = { frames: rec.slice(from), koAt: koAt - from, slowAt: koAt - from - 12, cursor: 0, hold: 0, n: 0, after: "victory" };
      phase = "replay";
      setMusicDuck(0.45);
    };
    // the round's first door break: a skippable slow-motion replay of the hit that broke it, then the fight carries on
    const startBreakReplay = () => {
      const at = rec.length - 1;
      const from = Math.max(0, at - BREAK_LEAD);
      if (at - from < 6) {
        return;
      }
      replay = { frames: rec.slice(from), koAt: at - from, slowAt: at - from - 30, cursor: 0, hold: 0, n: 0, after: "play" };
      phase = "replay";
      setMusicDuck(0.45);
    };
    const replayStep = (skip) => {
      replay.n++;
      // full speed up to the slow-motion point, then slow motion into the hit
      replay.cursor += replay.cursor < replay.slowAt ? 1 : 0.4;
      if (replay.cursor >= replay.frames.length - 1) {
        replay.cursor = replay.frames.length - 1;
        replay.hold++;
      }
      if (replay.hold > 40 || skip && replay.n > 20) {
        const after = replay.after;
        replay = null;
        if (after === "play") {
          phase = "play";
          setMusicDuck(1);
          setMusicRate(1);
        } else {
          startVictory(winner);
        }
      }
    };
    const startVictory = (side) => {
      const team = side === "P1" ? teamP1 : teamP2;
      let f = activeFighter(team);
      if (f.ko) {
        f = team.fighters.find((m) => !m.ko) ?? f;
      }
      f.victoryPose = true;
      activeFighter(teamP1).noLabel = true;
      activeFighter(teamP2).noLabel = true;
      f.noLabel = true;
      f.attackKind = "none";
      f.moveAnim = "";
      f.attackActive = 0;
      f.attackCooldown = 0;
      f.hitstun = 0;
      f.blocking = false;
      f.crouching = false;
      f.tauntTimer = 0;
      f.dashTimer = 0;
      f.vx = 0;
      f.carrying = null;
      f.carriedBy = null;
      f.slamBy = null;
      f.pose = null;
      f.floorTimer = 0;
      resetProjectiles();
      resetSmokeClouds();
      resetBeams();
      resetSatellite();
      if (!training) {
        wins[side]++;
      }
      matchOver = !training && wins[side] >= ROUNDS_TO_WIN;
      victory = { fighter: f, side, line: pickVictoryLine(f.id), n: 0, match: matchOver };
      sfxAnnounce(matchOver ? "the-winner" : "winner");
      phase = "victory";
      timeScale = 1;
      setMusicRate(1);
      setMusicDuck(0.6);
    };
    const victoryStep = (skip) => {
      const f = victory.fighter;
      victory.n++;
      if (!f.onGround) {
        f.vy += 0.55;
        f.y += f.vy;
        if (f.y + f.h >= FLOOR_Y()) {
          f.y = FLOOR_Y() - f.h;
          f.vy = 0;
          f.onGround = true;
        }
      }
      if (koSeq?.victim) {
        koPhysics(koSeq.victim);
      }
      tickParticles();
      tickSplashes();
      tickShake(FIXED_DT / 1e3);
      focusCamera(camera, f.x + f.w / 2, f.y + f.h / 2 - 40, 1.55, 0.08);
      if (victory.n > 480 || skip && victory.n > 50) {
        if (victory.match) {
          // best of three is over: arcade hands the result back to the map; otherwise ask rematch / character select
          phase = "matchEnd";
          if (matchEndRef.current) {
            matchEndRef.current(victory.side, activeFighter(teamP2).displayName ?? activeFighter(teamP2).id);
          } else {
            setMatchSel(0);
            setMatchMenu({ side: victory.side, score: `${wins.P1} \u2013 ${wins.P2}` });
          }
        } else {
          newRound();
        }
      }
    };
    // a tied clock: the round stops, both fighters drop their attacks and settle, and the DRAW card holds before the next round
    const startDraw = () => {
      drawN = 0;
      for (const f of [activeFighter(teamP1), activeFighter(teamP2)]) {
        f.attackKind = "none";
        f.moveAnim = "";
        f.attackActive = 0;
        f.hitstun = 0;
        f.blocking = false;
        f.crouching = false;
        f.dashTimer = 0;
        // a fighter knocked out on the same frame keeps its fall
        if (!f.ko) {
          f.vx = 0;
        }
        f.carrying = null;
        f.carriedBy = null;
        f.slamBy = null;
        f.pose = null;
        f.floorTimer = 0;
      }
      phase = "draw";
      timeScale = 1;
      setMusicRate(1);
    };
    const drawStep = (skip) => {
      drawN++;
      for (const f of [activeFighter(teamP1), activeFighter(teamP2)]) {
        if (f.ko) {
          koPhysics(f);
        } else {
          updateFighter(f, EMPTY_INPUT);
        }
      }
      tickParticles();
      tickSplashes();
      tickShake(FIXED_DT / 1e3);
      if (drawN > DRAW_FRAMES || skip && drawN > 50) {
        newRound({ sameRound: true });
      }
    };
    // sameRound: a draw replays the round it was fought in, so the round counter stays put
    const newRound = (opts = {}) => {
      const freshMatch = matchOver;
      // a new match wipes the apartment's floor; a round starts in the studio with the door shut, before the fighters are placed
      if (freshMatch) {
        resetMatchBreaks();
      }
      resetBreakout();
      if (matchOver) {
        // new match: wipe the round score
        wins.P1 = 0;
        wins.P2 = 0;
        roundNo = 1;
        matchOver = false;
      } else if (!training && !opts.sameRound) {
        roundNo++;
      }
      // the ultimate meter carries over between rounds (a new match starts it empty), and the round starts on the KO floor
      const roundOpts = { keepMeter: !freshMatch, feet: freshMatch ? undefined : koFloorFeet ?? undefined };
      resetTeam(teamP1, "P1", roundOpts);
      resetTeam(teamP2, "P2", roundOpts);
      koFloorFeet = null;
      resetHazards(hazards);
      resetProjectiles();
      resetSmokeClouds();
      resetBeams();
      resetSatellite();
      winner = null;
      clock = ROUND_FRAMES;
      phase = "play";
      koSeq = null;
      replay = null;
      victory = null;
      // a cinematic can't outlive the round it was started in
      cine = null;
      rec.length = 0;
      timeScale = 1;
      setMusicRate(1);
      setMusicDuck(1);
      if (!training) {
        announceRound();
      }
    };
    rematchRef.current = () => {
      matchEndN = 0;
      setMatchMenu(null);
      newRound(); // matchOver is still set, so this wipes the score and starts round 1
    };
    const onCanvasTap = () => {
      if (phase === "replay" || phase === "victory" || phase === "draw") {
        skipTap = true;
      }
    };
    const onSkipKey = (e) => {
      if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code) && (phase === "replay" || phase === "victory" || phase === "draw")) {
        skipTap = true;
      }
    };
    canvas.addEventListener("pointerdown", onCanvasTap);
    window.addEventListener("keydown", onSkipKey);
    const wrapText = (text, maxW) => {
      const words = text.split(" ");
      const lines = [];
      let line = "";
      for (const w of words) {
        const next = line ? line + " " + w : w;
        if (line && ctx.measureText(next).width > maxW) {
          lines.push(line);
          line = w;
        } else {
          line = next;
        }
      }
      if (line) {
        lines.push(line);
      }
      return lines;
    };
    const toScreen = (x, y) => ({ x: (x - camera.cx) * camera.zoom + STAGE_W / 2, y: (y - camera.cy) * camera.zoom + STAGE_H / 2 });
    const drawLetterbox = (amount) => {
      const barH = 46 * amount;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, STAGE_W, barH);
      ctx.fillRect(0, STAGE_H - barH, STAGE_W, barH);
    };
    const drawKoOverlay = () => {
      const t = Math.min(1, koSeq.n / 10);
      ctx.save();
      const g = ctx.createRadialGradient(STAGE_W / 2, STAGE_H / 2, STAGE_H * 0.3, STAGE_W / 2, STAGE_H / 2, STAGE_W * 0.7);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, `rgba(20,0,10,${0.55 * t})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      drawLetterbox(t);
      if (koSeq.final) {
        const pop = Math.min(1, koSeq.n / 8);
        const size = 150 * (0.6 + 0.4 * pop) + Math.sin(koSeq.n / 4) * 3;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `bold ${size}px Bangers, Impact, sans-serif`;
        ctx.lineWidth = 14;
        ctx.strokeStyle = "#000";
        ctx.strokeText("K.O.", STAGE_W / 2, STAGE_H / 2 - 60);
        ctx.fillStyle = koSeq.n % 8 < 4 ? "hsl(48,100%,60%)" : "hsl(350,100%,60%)";
        ctx.fillText("K.O.", STAGE_W / 2, STAGE_H / 2 - 60);
      }
      ctx.restore();
    };
    const drawReplayOverlay = () => {
      ctx.save();
      ctx.fillStyle = "rgba(40,20,70,0.16)";
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      for (let y = 0; y < STAGE_H; y += 4) {
        ctx.fillRect(0, y, STAGE_W, 2);
      }
      drawLetterbox(1);
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      const rx = STAGE_W / 2 - 110;
      if (replay.n % 40 < 26) {
        ctx.fillStyle = "hsl(0,100%,55%)";
        ctx.beginPath();
        ctx.arc(rx, 23, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = "bold 30px Bangers, Impact, sans-serif";
      ctx.fillStyle = "#fff";
      ctx.fillText("REPLAY", rx + 18, 25);
      if (replay.cursor >= replay.slowAt) {
        ctx.fillStyle = "hsl(48,100%,60%)";
        ctx.fillText("SLOW-MO", rx + 130, 25);
      }
      ctx.textAlign = "right";
      ctx.font = "14px 'Special Elite', monospace";
      ctx.fillStyle = "hsla(45, 25%, 94%, 0.85)";
      ctx.fillText("TAP OR PRESS ANY BUTTON TO SKIP ▶▶", STAGE_W - 24, STAGE_H - 23);
      ctx.restore();
    };
    // round wins under the timer: P1's pips on the left, P2's on the right
    const drawRoundPips = () => {
      ctx.save();
      for (const side of ["P1", "P2"]) {
        for (let i = 0; i < ROUNDS_TO_WIN; i++) {
          const x = STAGE_W / 2 + (side === "P1" ? -1 : 1) * (14 + i * 20);
          ctx.beginPath();
          ctx.arc(x, 92, 6.5, 0, Math.PI * 2);
          ctx.fillStyle = i < wins[side] ? "hsl(52,100%,55%)" : "hsla(0,0%,0%,0.6)";
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = "hsl(52,100%,55%)";
          ctx.stroke();
        }
      }
      ctx.restore();
    };
    const drawVictoryOverlay = () => {
      const f = victory.fighter;
      const n = victory.n;
      ctx.save();
      const g = ctx.createRadialGradient(STAGE_W / 2, STAGE_H / 2, STAGE_H * 0.25, STAGE_W / 2, STAGE_H / 2, STAGE_W * 0.65);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(10,0,20,0.6)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      // winner banner along the bottom
      const bannerIn = Math.min(1, n / 14);
      const bh = 76;
      const by = STAGE_H - bh * bannerIn;
      ctx.fillStyle = "rgba(8,6,18,0.92)";
      ctx.fillRect(0, by, STAGE_W, bh);
      ctx.fillStyle = victory.side === "P1" ? "hsl(330, 95%, 62%)" : "hsl(200, 90%, 65%)";
      ctx.fillRect(0, by, STAGE_W, 5);
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.font = "bold 50px Bangers, Impact, sans-serif";
      ctx.lineWidth = 8;
      ctx.strokeStyle = "#000";
      const title = training ? `${victory.side} WINS!` : victory.match ? `${victory.side} WINS THE MATCH!` : `${victory.side} TAKES ROUND ${roundNo}`;
      ctx.strokeText(title, 32, by + bh / 2 + 3);
      ctx.fillText(title, 32, by + bh / 2 + 3);
      if (n > 50 && n % 50 < 34) {
        ctx.textAlign = "right";
        ctx.font = "15px 'Special Elite', monospace";
        ctx.fillStyle = "hsla(45, 25%, 94%, 0.85)";
        ctx.fillText("PRESS ANY BUTTON ▶", STAGE_W - 28, by + bh / 2 + 2);
      }
      // speech bubble from the winner's head
      if (n > 16) {
        const head = toScreen(f.x + f.w / 2, f.y + f.h - 118);
        const pop = Math.min(1, (n - 16) / 8);
        const chars = Math.max(1, Math.floor((n - 18) * 0.9));
        const shown = victory.line.slice(0, chars);
        ctx.font = "26px Bangers, Impact, sans-serif";
        const lines = wrapText(victory.line, 380);
        const lh = 30;
        const padX = 20;
        const padY = 14;
        const bw = Math.max(150, Math.max(...lines.map((l) => ctx.measureText(l).width)) + padX * 2);
        const bhh = lines.length * lh + padY * 2;
        const side = head.x > STAGE_W * 0.55 ? -1 : 1;
        let bx = head.x + side * 56 - (side < 0 ? bw : 0);
        bx = Math.max(16, Math.min(STAGE_W - bw - 16, bx));
        let byy = head.y - bhh - 56;
        byy = Math.max(30, byy);
        const tipX = head.x + side * 6;
        const tipY = head.y - 4;
        ctx.save();
        ctx.translate(tipX, tipY);
        ctx.scale(pop, pop);
        ctx.translate(-tipX, -tipY);
        ctx.fillStyle = "#fffdf2";
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(bx, byy, bw, bhh, 18);
        ctx.fill();
        ctx.stroke();
        // tail
        const baseX = Math.max(bx + 24, Math.min(bx + bw - 48, tipX - side * 10));
        ctx.beginPath();
        ctx.moveTo(baseX, byy + bhh - 3);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(baseX + 26, byy + bhh - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fffdf2";
        ctx.fillRect(baseX + 2, byy + bhh - 7, 23, 6);
        // name tab
        ctx.font = "bold 18px Bangers, Impact, sans-serif";
        const name = f.id.toUpperCase();
        const nw = ctx.measureText(name).width + 18;
        ctx.fillStyle = FIGHTER_COLORS[f.id] ?? "hsl(330, 95%, 62%)";
        ctx.fillRect(bx + 14, byy - 13, nw, 24);
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 3;
        ctx.strokeRect(bx + 14, byy - 13, nw, 24);
        ctx.fillStyle = "#000";
        ctx.textAlign = "left";
        ctx.fillText(name, bx + 23, byy);
        // typed-out line
        ctx.font = "26px Bangers, Impact, sans-serif";
        ctx.fillStyle = "#111";
        let left = shown.length;
        lines.forEach((l, i) => {
          const part = l.slice(0, Math.max(0, left));
          left -= l.length + 1;
          ctx.fillText(part, bx + padX, byy + padY + lh / 2 + i * lh + 2);
        });
        ctx.restore();
      }
      ctx.restore();
    };
    const playStep = () => {
      input.read(P1_KEYS, i1);
      if (spectate) {
        tickAi(aiBrainP1, teamP1, teamP2, i1);
      }
      if (cine) {
        cine.n++;
        const { a: attacker, t: victim } = cine;
        if (attacker.move?.egoDrain) {
          // Zach's Ego Drain (egoDrain.js)
          if (tickEgoDrain(cine)) {
            cine = null;
          }
        } else if (attacker.move?.crashTest) {
          // Dummy's Crash Test (crashTest.js)
          if (tickCrashTest(cine)) {
            cine = null;
          }
        } else if (attacker.move?.openMic) {
          // Bird's Open Mic (openMic.js)
          if (tickOpenMic(cine)) {
            cine = null;
          }
        } else if (attacker.move?.southernDraw) {
          // J.E.D.'s Southern Draw (southernDraw.js): the kneel, the solo's three bolts, the launch and the beer
          if (tickSouthernDraw(cine)) {
            cine = null;
          }
        } else if (attacker.move?.bassWhip) {
          // Trent's Bassline Dominance (bassWhip.js): the sound wave, the whip and the two slams
          if (tickBassWhip(cine)) {
            cine = null;
          }
        } else {
          // Sam's Drum Solo deals its damage in the air and on the landing instead (drumFall.js)
          if (cine.n % 16 === 8 && cine.n < 90 && !attacker.move?.drumFall) {
            const tick = victim.maxHp * 0.4 / 5 * ultimateScale(attacker.id);
            victim.hp = Math.max(0, victim.hp - tick * classStats(victim.id).dmgIn);
            victim.damage += tick * 0.5;
            victim.flashTimer = 6;
            victim.flashStage = "white";
            victim.damageOverlay = Math.min(1, victim.damageOverlay + 0.1);
            emitHit({ x: victim.x + victim.w / 2, y: victim.y + victim.h / 2, weight: "special", victim: victim.id });
          }
          // Sam's Drum Solo throws the foe straight up early (DRUM_THROW_TICK), so the drum hits come in the air (drumFall.js);
          // the other ultimates launch them diagonally at the end of their cinematic, as before
          if (cine.n >= (attacker.move?.drumFall ? DRUM_THROW_TICK : 96)) {
            victim.vx = attacker.move?.drumFall ? 0 : attacker.facing * 13;
            victim.vy = attacker.move?.drumFall ? DRUM_LAUNCH_VY : -10;
            victim.hitstun = 42;
            victim.onGround = false;
            victim.invuln = 10;
            // (a drum fall holds the KO until the landing hit)
            if (victim.hp <= 0 && !attacker.move?.drumFall) {
              victim.ko = true;
            }
            attacker.attackCooldown = 10;
            attacker.attackKind = "none";
            cine = null;
            if (attacker.move?.drumFall) {
              // Sam's Drum Solo: he falls with the foe, drumming (drumFall.js)
              startDrumFall(attacker, victim);
            }
          }
        }
        // projectiles keep flying through the ultimate: Zach's sound ring and Southern Draw's bolts still hit the victim during the cinematic.
        // This is the only projectile update while a cinematic runs: the main loop below returns before it gets here
        updateProjectiles([victim], (owner, target, hb) => {
          applyHit(target, hb);
          emitHit({ x: hb.x, y: hb.y, weight: "special", victim: target.id });
        }, getHurtbox);
        // the camera follows the ultimate's attacker and victim, so the play stays framed (it used to hold still)
        tickCamera(camera, [attacker, victim]);
        input.endFrame();
        tickParticles();
        tickSplashes();
        tickShake(FIXED_DT / 1e3);
        return;
      }
      if (training && TRAINING.dummyOn && TRAINING.mode === "teach") {
        // TEACH (dummy on): the dummy teaches the picked fighter's moves, then fights back until each taught move has landed
        const picked = activeFighter(teamP1).id;
        if (!TRAINING.lesson || TRAINING.lesson.fighterId !== picked) {
          TRAINING.lesson = makeLesson(picked);
        }
        const fightingBack = tickLesson(TRAINING.lesson, i1.lightPressed || i1.heavyPressed || i1.kickPressed) === "ai";
        activeFighter(teamP2).aiDriven = fightingBack;
        if (fightingBack) {
          aiBrainP2.styleId = TRAINING.lesson.fighterId;
          tickAi(aiBrainP2, teamP2, teamP1, i2);
        } else {
          Object.assign(i2, makeInputState());
        }
      } else if (training && TRAINING.dummyOn) {
        // FIGHT (dummy on): the dummy just fights back in its own CPU style, no lesson
        TRAINING.lesson = null;
        delete aiBrainP2.styleId;
        activeFighter(teamP2).aiDriven = true;
        tickAi(aiBrainP2, teamP2, teamP1, i2);
      } else {
        TRAINING.lesson = null;
        if (training) {
          activeFighter(teamP2).aiDriven = false;
        }
        if (aiOpponent && !training) {
          tickAi(aiBrainP2, teamP2, teamP1, i2);
        } else {
          input.read(P2_KEYS, i2);
        }
      }
      if (isDebug()) {
        const p1InputTrace = JSON.stringify({ left: i1.left, right: i1.right, up: i1.up, down: i1.down, attack: i1.attack, upPressed: i1.upPressed, attackPressed: i1.attackPressed, tagPressed: i1.tagPressed, superPressed: i1.superPressed });
        if (p1InputTrace !== lastP1InputTrace) {
          lastP1InputTrace = p1InputTrace;
          console.log("[touch-input] game loop P1", JSON.parse(p1InputTrace));
        }
      }
      if (isSuperSceneActive()) {
        const result = tickSuperScene();
        if (result?.justHit) {
          const superHurt = activeFighter(getSuperScene()?.attackerSide === "P1" ? teamP2 : teamP1);
          emitHit({ x: result.hitX, y: result.hitY, weight: getSuperScene()?.kind === "triple_super" ? "super" : "special", victim: superHurt.id });
        }
        const superEnemy = getSuperScene()?.attackerSide === "P1" ? teamP2 : teamP1;
        const superVictim = activeFighter(superEnemy);
        if (superVictim.ko) {
          superVictim.koShow = true; // keep the KO'd fighter on screen through the rest of the super
        }
        if (result?.finished) {
          const attackerTeam = superEnemy === teamP1 ? teamP2 : teamP1;
          if (superVictim.ko && !superVictim.koSeen) {
            endSuperScene(null);
            startKo(superVictim, activeFighter(attackerTeam), superEnemy);
          } else {
            endSuperScene(superEnemy);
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
      // at a two-part stage's outside edge the tag button changes screens instead (breakout.js), so it doesn't tag
      if (i1.tagPressed && !tagIsScreenChange(activeFighter(teamP1), i1) && tryTag(teamP1)) {
        onTagSwap(teamP1);
      }
      if (i2.tagPressed && !tagIsScreenChange(activeFighter(teamP2), i2) && tryTag(teamP2)) {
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
        if (!dummy.pose && !dummy.floorTimer) {
          dummy.facing = p1Active.x < dummy.x ? -1 : 1;
        }
        if (!TRAINING.dummyOn) {
          // switched off: stays out of the way, can't be hit, and never goes down
          dummy.invuln = Math.max(dummy.invuln, 2);
          dummy.hp = dummy.maxHp;
          dummy.damage = 0;
          dummy.ko = false;
        }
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
          cine = { a: f.cineBy, t: f, n: 0, baseY: f.cineBy.y };
          cine.a.ultBanner = null; // the cinematic's own title takes over
          f.cineBy = null;
          f.hitstun = 120;
          f.vx = 0;
          f.vy = 0;
          cine.a.vx = 0;
          cine.a.vy = 0;
        }
      }
      // a projectile, satellite or beam that did nothing (invulnerable, iced, ...) shows no hit spark and rings no bell
      updateProjectiles([p1Active, p2Active], (owner, target, hb) => {
        const result = applyHit(target, hb);
        if (result === "none") {
          return;
        }
        const blocked = result === "blocked";
        // Rolling Ruin's bounces are light hits (no hit freeze); only its stick hit freezes like a special
        // Stan's ball rings the bell on every hit it lands
        if (hb.ball) {
          sfxBell();
        }
        emitHit({ x: hb.x, y: hb.y, weight: hb.ball && !hb.stick ? "jab" : "special", victim: target.id, attacker: owner.id, blocked });
      }, getHurtbox);
      updateSatellite([p1Active, p2Active], (owner, target, hb) => {
        const result = applyHit(target, hb);
        if (result === "none") {
          return;
        }
        emitHit({ x: hb.x, y: hb.y, weight: "special", victim: target.id, attacker: owner.id, blocked: result === "blocked" });
      }, getHurtbox);
      updateBeams([p1Active, p2Active], (owner, target, hb) => {
        const result = applyHit(target, hb);
        if (result === "none") {
          return;
        }
        emitHit({ x: hb.x, y: hb.y, weight: "special", victim: target.id, attacker: owner.id, blocked: result === "blocked" });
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
              const result = applyHit(target, hb);
              const blocked = result === "blocked";
              // a hit that did nothing (invulnerable, iced, a teched grab, ...) builds no combo or meter and shows no hit
              if (result !== "none") {
                onHitLanded(attacker, target, hb.damage, blocked);
                const becameKO = hpBefore > 0 && target.hp <= 0;
                const isHeavy = hb.owner.attackKind === "heavy" || hb.owner.attackKind === "kick";
                emitHit({ x: hitX, y: hitY, weight: becameKO ? "ko" : isHeavy ? "heavy" : "jab", victim: target.id, kind: hb.owner.hitFx, blocked });
                if (!attackerFullBefore && attacker.meterFull) {
                  splashAt(attacker.x + attacker.w / 2, attacker.y - 50, "super", attacker.meterKind === "rage" ? "FULL RAGE!" : "FULL GROOVE!");
                }
                if (!targetFullBefore && target.meterFull) {
                  splashAt(target.x + target.w / 2, target.y - 50, "super", target.meterKind === "rage" ? "FULL RAGE!" : "FULL GROOVE!");
                }
              }
              attacker.attackActive = 0;
              break;
            }
          }
        }
      }
      tickMeters([...teamP1.fighters, ...teamP2.fighters]);
      // a special or a throw into the studio door breaks it, and the outside's left edge changes screens on a tag press (breakout.js)
      const breakEvent = tickBreakout([p1Active, p2Active], [i1, i2]);
      if (breakEvent === FIRST_BREAK) {
        sfxDoorBreak();
        sfxAnnounce("holy-shit");
        startBreakReplay();
      } else if (breakEvent === FLOOR_BREAK) {
        // the apartment floor's one break of the match: the same replay as the door
        sfxDoorBreak();
        startBreakReplay();
      }
      const hazardHits = hazardsOnRef.current ? tickHazards(hazards, [p1Active, p2Active]) : [];
      tickSmokeClouds([p1Active, p2Active]);
      for (const h of hazardHits) {
        emitHit({ x: h.x, y: h.y, weight: h.fighter.hp <= 0 ? "ko" : h.weight ?? "jab", victim: h.fighter.id });
      }
      // a fighter just went down: slow-mo KO cam first, tag the partner in after it
      const downed = [p1Active, p2Active].find((f) => f.ko && !f.koSeen);
      if (downed) {
        startKo(downed, downed === p1Active ? p2Active : p1Active, downed === p1Active ? teamP1 : teamP2);
      } else {
        if (autoTagIfDown(teamP1)) {
          onTagSwap(teamP1);
        }
        if (autoTagIfDown(teamP2)) {
          onTagSwap(teamP2);
        }
        if (!winner && !training && !untimed && !cine && (clock--, clock <= 0)) {
          const teamHealth = (team) => team.fighters.reduce((sum, m) => sum + Math.max(0, m.hp) / Math.max(1, m.maxHp), 0);
          const p1Health = teamHealth(teamP1);
          const p2Health = teamHealth(teamP2);
          if (Math.abs(p1Health - p2Health) < 1e-9) {
            // a tie on the clock is no one's round: neither side scores, and the next round begins
            splashAt(STAGE_W / 2, STAGE_H / 2 - 40, "ko", "DRAW");
            startDraw();
          } else {
            winner = p2Health > p1Health ? "P2" : "P1";
            splashAt(STAGE_W / 2, STAGE_H / 2 - 40, "ko", "TIME!");
            startVictory(winner);
          }
        }
      }
      input.endFrame();
      tickParticles();
      tickSplashes();
      tickShake(FIXED_DT / 1e3);
      if (phase === "play") {
        tickCamera(camera, [p1Active, p2Active]);
      }
    };
    const step = () => {
      if (phase === "play") {
        playStep();
        if (phase === "play" || phase === "ko") {
          recordFrame();
        }
      } else {
        input.read(P1_KEYS, i1);
        if (!aiOpponent || training) {
          input.read(P2_KEYS, i2);
        }
        const skip = skipTap || anyPressed(i1) || (!aiOpponent || training) && anyPressed(i2);
        skipTap = false;
        if (phase === "intro") {
          introStep();
        } else if (phase === "ko") {
          koStep();
        } else if (phase === "replay") {
          replayStep(skip);
        } else if (phase === "victory") {
          victoryStep(skip);
        } else if (phase === "draw") {
          drawStep(skip);
        } else if (phase === "matchEnd") {
          tickParticles();
          tickSplashes();
          // spectator mode keeps running: rematch by itself after a few seconds
          if (spectate && ++matchEndN > 600) {
            matchEndN = 0;
            rematchRef.current?.();
          }
        }
        input.endFrame();
      }
    };
    // draws the arena from either the live game or a recorded replay frame
    const drawWorld = (w) => {
      const sh = w.sh;
      ctx.save();
      ctx.translate(sh.x, sh.y);
      if (sh.rot) {
        ctx.translate(STAGE_W / 2, STAGE_H / 2);
        ctx.rotate(sh.rot);
        ctx.translate(-STAGE_W / 2, -STAGE_H / 2);
      }
      ctx.save();
      applyCamera(ctx, w.cam);
      drawStage(ctx, w.cam);
      drawHazards(ctx, w.hz);
      // a fighter held in a grab draws over the one holding them
      const onstage = [...w.fighters].sort((a, b) => (a.pose ? 1 : 0) - (b.pose ? 1 : 0) || a.y - b.y);
      if (w.cine) {
        ctx.fillStyle = "rgba(12,0,24,0.55)";
        ctx.fillRect(-3e3, -3e3, 9e3, 9e3);
      }
      // hair whip lashes come out from behind the head, so they draw before the fighters
      drawHairLashes(ctx, onstage);
      // fighters inside the ring draw under the ropes; fighters off the ring draw over them
      for (const f of onstage) {
        if (!drawsOverFront(f) && !dummyHidden(f)) drawFighter(ctx, f);
      }
      drawStageFront(ctx, w.cam, w.hz);
      for (const f of onstage) {
        if (drawsOverFront(f) && !dummyHidden(f)) drawFighter(ctx, f);
      }
      // the other fighter's line after a break: they say it above their head, then jump after the fighter who went through
      const followed = w.live && !w.cine ? followBubble() : null;
      if (followed) {
        drawSpeechBubble(ctx, followed.fighter.x + followed.fighter.w / 2, followed.fighter.y - 8, followed.text, Math.min(1, followed.t / 8));
      }
      // at a two-part stage's outside edge: the flashing arrow and PRESS TAG over the fighter who can change screens
      const screenPrompt = w.live && !w.cine ? currentScreenPrompt() : null;
      if (screenPrompt) {
        drawScreenPrompt(ctx, screenPrompt.fighter, screenPrompt.t);
      }
      if (training && TRAINING.lesson && !w.cine) {
        const teacher = w.fighters.find((f) => f.isDummy);
        if (teacher) {
          drawLessonBubble(ctx, TRAINING.lesson, teacher);
        }
      }
      drawProjectiles(ctx, w.proj);
      drawSmokeClouds(ctx);
      drawBassWhip(ctx);
      drawBeams(ctx, w.beams);
      drawSatellite(ctx);
      drawSuperScene(ctx, w.sup);
      drawParticles(ctx, w.parts);
      drawSplashes(ctx, w.splashes);
      if (w.live && isDebug()) {
        drawDebugBoxes(ctx, w.fighters);
      }
      ctx.restore();
      ctx.restore();
    };
    const render = () => {
      if (phase === "replay") {
        const snap = replay.frames[Math.floor(replay.cursor)];
        const fighters = snap.fighters.map((c) => {
          const f = { ...c, trail: c.trail.map((t) => ({ ...t })) };
          setAnimState(f, c.anim);
          return f;
        });
        drawWorld({ ...snap, fighters });
        drawReplayOverlay();
        return;
      }
      drawWorld({ live: true, sh: getShakeOffset(), cam: camera, hz: hazardsOnRef.current ? hazards : [], fighters: [activeFighter(teamP1), activeFighter(teamP2)], cine: !!cine });
      if (phase === "victory") {
        drawVictoryOverlay();
        return;
      }
      if (phase === "matchEnd") {
        return;
      }
      if (phase === "ko") {
        drawKoOverlay();
        return;
      }
      drawHud(ctx, teamP1, teamP2, training || untimed ? null : Math.max(0, Math.ceil(clock / 60)), roundNo, training ? null : wins);
      if (training && TRAINING.lesson) {
        drawLessonPanel(ctx, TRAINING.lesson);
      }
      if (phase === "intro") {
        // big round title for the whole announcer call
        ctx.save();
        const age = introN - introTextAt;
        const pop = Math.min(1, age / 7);
        const big = /^[0-9]$/.test(introText) ? 150 : introText === "FIGHT!" ? 110 : 88;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `bold ${Math.round(big * (0.55 + 0.45 * pop))}px Bangers, Impact, sans-serif`;
        ctx.lineWidth = 12;
        ctx.strokeStyle = "#000";
        ctx.strokeText(introText, STAGE_W / 2, STAGE_H / 2 - 50);
        ctx.fillStyle = introText === "FIGHT!" ? "hsl(350,100%,60%)" : "hsl(48,100%,60%)";
        ctx.fillText(introText, STAGE_W / 2, STAGE_H / 2 - 50);
        ctx.restore();
      }
      ctx.save();
      ctx.font = "12px 'Special Elite', monospace";
      ctx.fillStyle = "hsla(45, 25%, 94%, 0.85)";
      if (spectate) {
        ctx.textAlign = "left";
        ctx.fillText("SPECTATING \xB7 CPU VS CPU \xB7 ESC / P to pause", 20, STAGE_H - 14);
      } else {
      ctx.textAlign = "left";
      ctx.fillText("P1: WASD \xB7 F=A G=B R=X T=Y \xB7 \u2192+T carry \xB7 \u2190+T throw \xB7 Q ultimate \xB7 H tag", 20, STAGE_H - 14);
      ctx.textAlign = "right";
      ctx.fillText("Arrows \xB7 J=A K=B U=X I=Y \xB7 L tag :P2", STAGE_W - 20, STAGE_H - 14);
      }
      ctx.restore();
      // the ultimate's name, from the moment it starts: shown whether the ultimate hits, is blocked or misses
      if (!cine) {
        for (const f of [activeFighter(teamP1), activeFighter(teamP2)]) {
          if (!f?.ultBanner) {
            continue;
          }
          const t = f.ultBanner.t;
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, t / 6, (ULT_BANNER_FRAMES - t) / 14));
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "bold 40px Bangers, Impact, sans-serif";
          ctx.lineWidth = 6;
          ctx.strokeStyle = "#000";
          ctx.strokeText(f.ultBanner.name, STAGE_W / 2, STAGE_H / 2 - 150);
          ctx.fillStyle = f.color;
          ctx.fillText(f.ultBanner.name, STAGE_W / 2, STAGE_H / 2 - 150);
          ctx.restore();
        }
      }
      // a reversal: REVERSE! pops up in the reverser's colour, under the ultimate's name (fighter.js reverseMove)
      if (!cine) {
        for (const f of [activeFighter(teamP1), activeFighter(teamP2)]) {
          if (!f?.reverseFlash) {
            continue;
          }
          const t = f.reverseFlash.t;
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, t / 4, (REVERSE_FLASH_FRAMES - t) / 12));
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "bold 46px Bangers, Impact, sans-serif";
          ctx.lineWidth = 6;
          ctx.strokeStyle = "#000";
          ctx.strokeText("REVERSE!", STAGE_W / 2, STAGE_H / 2 - 96);
          ctx.fillStyle = f.color;
          ctx.fillText("REVERSE!", STAGE_W / 2, STAGE_H / 2 - 96);
          ctx.restore();
        }
      }
      // Satellite Hijack: LASER READY and the shots left, while a fighter's laser is armed (fighter.js placeHack)
      for (const [team, x] of [[teamP1, STAGE_W * 0.25], [teamP2, STAGE_W * 0.75]]) {
        const f = activeFighter(team);
        if (!f?.laser || f.laser.charges <= 0 || f.ko) {
          continue;
        }
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 26px Bangers, Impact, sans-serif";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#000";
        const label = `LASER READY \xD7${f.laser.charges}`;
        ctx.strokeText(label, x, STAGE_H / 2 - 110);
        ctx.fillStyle = "hsl(195, 95%, 65%)";
        ctx.fillText(label, x, STAGE_H / 2 - 110);
        ctx.restore();
      }
      if (cine) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 64px Bangers, Impact, sans-serif";
        ctx.lineWidth = 8;
        ctx.strokeStyle = "#000";
        const cineTitle = cine.a.move?.egoDrain ? "EGO DRAIN!" : cine.a.move?.openMic ? "OPEN MIC!" : cine.a.move?.crashTest ? "CRASH TEST!" : cine.a.move?.bassWhip ? "BASSLINE DOMINANCE!" : cine.a.move?.southernDraw ? "SOUTHERN DRAW!" : "ULTIMATE!";
        const wobble = Math.sin(cine.n / 3) * 4;
        ctx.strokeText(cineTitle, STAGE_W / 2 + wobble, STAGE_H / 2 - 80);
        ctx.fillStyle = cine.n % 6 < 3 ? "hsl(48,100%,60%)" : "hsl(26,100%,58%)";
        ctx.fillText(cineTitle, STAGE_W / 2 + wobble, STAGE_H / 2 - 80);
        ctx.restore();
      }
    };
    if (!training) {
      announceRound();
    }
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
      acc += elapsed * timeScale * slowmoScale(); // < 1 during the KO slow-motion and Arrow Retreat's aim
      slowmoTick(elapsed);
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
      canvas.removeEventListener("pointerdown", onCanvasTap);
      window.removeEventListener("keydown", onSkipKey);
      setMusicRate(1);
      setMusicDuck(1);
      setInputMgr(null);
      clearAllHandlers();
      resetParticles();
      resetSplashes();
      resetShake();
      resetHitstop();
      resetSupers();
    };
  }, [p1Roster, p2Roster, stageId]);
  return <div ref={wrapRef} className={isFs ? "game-shell is-fullscreen" : "game-shell relative w-full max-w-[1024px] mx-auto"} onPointerDown={() => unlockAudio()}>
    <canvas ref={canvasRef} width={STAGE_W} height={STAGE_H} className={isFs ? "game-canvas bg-night" : "game-canvas w-full h-auto border-4 border-ink rounded-md shadow-2xl bg-night"} style={{ imageRendering: "pixelated" }} />
    {/* one small pause button, bottom centre between the touch clusters; menu, sound, full screen and hitboxes live in the pause screen */}
    {!paused && <button type="button" onClick={togglePause} aria-label="Pause" title="Pause (P / Esc)" className="absolute bg-ink text-electric-yellow border-2 border-hot-pink neon-edge rounded-full px-3 py-1 font-display text-sm hover:bg-hot-pink hover:text-ink transition-colors shadow-lg" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", zIndex: 120, opacity: 0.8, bottom: "calc(env(safe-area-inset-bottom) + 0.6rem)" /* inline, because .neon-edge sets position: relative and would push the button out of the stage */ }}>
      II
    </button>}
    {matchMenu && <MatchEndMenu menu={matchMenu} sel={matchSel} setSel={setMatchSel} onRematch={() => rematchRef.current?.()} onSelect={() => onExit?.()} />}
    {paused && (() => {
        const roster = Array.from(/* @__PURE__ */ new Set([...p1Roster, ...training ? [] : p2Roster]));
        const shown = roster[Math.min(moveTab, roster.length - 1)];
                const rows = [];
        rows.push(["Class", classStats(shown).label, classStats(shown).perk]);
        ["stand", "crouch", "air"].forEach((pos) => ["light", "heavy", "kick"].forEach((btn) => {
          const m = getMove(shown, pos, btn);
          const key = { light: "A", heavy: "B", kick: "X" }[btn];
          const prefix = pos === "stand" ? "" : pos === "crouch" ? "\u2193 + " : "Air ";
          rows.push([`${prefix}${key}`, MOVE_NAMES[m.anim] ?? m.anim, `S${m.startup} A${m.active} R${m.recovery} \xB7 ${m.damage} dmg`]);
        }));
        const specials = SPECIALS[shown] ?? {};
        const jumpIns = JUMPINS[shown];
        if (jumpIns) {
          ["light", "kick", "heavy"].forEach((btn) => {
            const j = jumpIns[btn];
            if (j) {
              rows.push([`\u2191 + ${btn === "kick" ? "X" : btn === "light" ? "A" : "B"}`, MOVE_NAMES[j.anim] ?? j.anim, `S${j.startup} A${j.active} R${j.recovery} \xB7 ${j.damage} dmg`]);
            }
          });
        }
        ["light", "kick", "heavy"].forEach((btn) => {
          const b = BACK_SPECIALS[shown]?.[btn];
          if (b) {
            rows.push([`\u2193 \u2190 + ${btn === "kick" ? "X" : btn === "light" ? "A" : "B"}`, MOVE_NAMES[b.anim] ?? b.anim, b.proj ? `Ranged \xB7 ${b.proj.dmg} dmg \xB7 reels them in` : `S${b.startup} A${b.active} R${b.recovery} \xB7 ${b.damage} dmg`]);
          }
        });
        ["light", "kick", "heavy"].forEach((btn) => {
          const s = specials[btn];
          if (s) {
            rows.push([`\u2193 \u2192 + ${btn === "kick" ? "X" : btn === "light" ? "A" : "B"}`, MOVE_NAMES[s.anim] ?? s.anim, s.proj ? `Ranged \xB7 ${s.proj.dmg} dmg` : `S${s.startup} A${s.active} R${s.recovery} \xB7 ${s.damage} dmg`]);
          }
        });
        rows.push(["\u2192 + Y", "Carry", "walk with them, then pick a toss:"]);
        rows.push(["  then A", "Shove", "quick push away \xB7 8 dmg"]);
        rows.push(["  then B", "Power Slam", "high launch \xB7 16 dmg"]);
        rows.push(["  then X", "Punt", "kick them across the floor \xB7 12 dmg"]);
        rows.push(["  then Y", "Toss Behind", "throw them behind you \xB7 12 dmg"]);
        rows.push(["\u2190 + Y", "Throw", "over the shoulder \xB7 14 dmg"]);
        rows.push(["Q / L", shown === "JT" ? "Holy Light" : shown === "Johnny" ? "Smoko" : shown === "Amber" ? "Best in Show" : shown === "Stan Lee" ? "Drum Roll" : shown === "Bird" ? "Wall of Death" : "Ultimate", shown === "JT" ? "tap \xB7 aim with stick \xB7 40%" : "tap \xB7 full groove \xB7 40%"]);
        rows.push(["Hold Q / L", "Groove Heal", "hold 1.5 s \xB7 full groove \xB7 heals half of lost health"]);
        return <div data-pause="1" className="fixed inset-0 z-[60] h-[100dvh] bg-ink/95 text-paper font-punk flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
          <div className="flex flex-wrap items-center gap-2 py-2 border-b-2 border-hot-pink shrink-0 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
            <h2 className="font-display text-xl sm:text-3xl text-hot-pink tracking-widest mr-2">
              PAUSED
            </h2>
            <div className="flex flex-wrap gap-1 flex-1">
              {roster.map((id, idx) => <button key={id} type="button" onClick={() => setMoveTab(idx)} className={"px-2 py-0.5 border-2 text-[11px] " + (idx === moveTab ? "bg-white text-ink border-white" : "border-hot-pink text-hot-pink")}>
          {id.toUpperCase()}
        </button>)}
            </div>
            {aiOpponent && !training && <span className="font-display text-sm" style={{ display: "inline-flex", alignItems: "center", gap: "0.3em", border: "2px solid hsl(var(--hot-pink))", padding: "0 0.4em", letterSpacing: "0.05em" }}>
          <span style={{ color: "hsl(var(--hot-pink))" }}>CPU</span>
          <DifficultyPicker compact />
        </span>}
            {training && <button type="button" onClick={() => {
              TRAINING.dummyOn = !TRAINING.dummyOn;
              bumpUi((n) => n + 1);
            }} className="inline-flex items-center gap-1 border-2 border-acid-green text-acid-green px-2 py-0.5 font-display text-sm">
              DUMMY: {TRAINING.dummyOn ? "ON" : "OFF"}
            </button>}
            {training && TRAINING.dummyOn && <button type="button" onClick={() => {
              TRAINING.mode = TRAINING.mode === "teach" ? "fight" : "teach";
              bumpUi((n) => n + 1);
            }} className="inline-flex items-center gap-1 border-2 border-electric-yellow text-electric-yellow px-2 py-0.5 font-display text-sm">
              MODE: {TRAINING.mode === "teach" ? "TEACH" : "FIGHT"}
            </button>}
            <button type="button" onClick={togglePause} className="bg-electric-yellow text-ink font-display px-3 py-0.5 border-2 border-ink text-sm">
              RESUME
            </button>
            <button type="button" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"} className="inline-flex items-center gap-1 border-2 border-hot-pink neon-edge text-electric-yellow px-2 py-0.5 font-display text-sm">
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {muted ? "SOUND OFF" : "SOUND ON"}
            </button>
            <button type="button" onClick={toggleFullscreen} className="inline-flex items-center gap-1 border-2 border-hot-pink neon-edge text-electric-yellow px-2 py-0.5 font-display text-sm">
              {isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              {isFs ? "EXIT FULL SCREEN" : "FULL SCREEN"}
            </button>
            <button type="button" onClick={() => toggleDebug()} className={"inline-flex items-center gap-1 border-2 px-2 py-0.5 font-display text-sm " + (debugOn ? "bg-hot-pink text-ink border-hot-pink" : "border-hot-pink neon-edge text-electric-yellow")}>
              <Bug className="w-4 h-4" />
              {debugOn ? "HITBOXES ON" : "HITBOXES"}
            </button>
            {stageHasHazards(stageId) && <button type="button" onClick={() => {
              hazardsOnRef.current = !hazardsOnRef.current;
              bumpUi((n) => n + 1);
            }} className={"inline-flex items-center gap-1 border-2 px-2 py-0.5 font-display text-sm " + (hazardsOnRef.current ? "border-hot-pink neon-edge text-electric-yellow" : "bg-hot-pink text-ink border-hot-pink")}>
              HAZARDS: {hazardsOnRef.current ? "ON" : "OFF"}
            </button>}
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
    <div className="hidden [@media(pointer:coarse)]:block">
      {!paused && !padOn && !spectate && <MobileGamepad input={inputMgr} />}
    </div>
  </div>;
}

// shown after a best-of-three ends: rematch with the same teams, or go pick new fighters
function MatchEndMenu({ menu, sel, setSel, onRematch, onSelect }) {
  const choose = (i) => i === 0 ? onRematch() : onSelect();
  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowUp", "ArrowDown", "KeyW", "KeyS"].includes(e.code)) {
        e.preventDefault();
        setSel((v) => v === 0 ? 1 : 0);
      } else if (["Enter", "Space", "KeyF", "KeyJ", "KeyG", "KeyK"].includes(e.code)) {
        e.preventDefault();
        choose(sel);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel]);
  const btn = (i, label) => <button type="button" onClick={() => choose(i)} onPointerEnter={() => setSel(i)} className={sel === i ? "neon-edge" : undefined} style={{ width: "min(320px, 70%)", padding: "12px 0", fontFamily: "Bangers, Impact, sans-serif", fontSize: 30, letterSpacing: 2, whiteSpace: "nowrap", borderRadius: 6, border: "4px solid hsl(330,95%,62%)", background: sel === i ? "hsl(330,95%,62%)" : "rgba(10,8,20,0.92)", color: sel === i ? "#0a0814" : "hsl(330,95%,62%)", transform: sel === i ? "scale(1.06)" : "none", transition: "transform 0.1s", cursor: "pointer" }}>
      {label}
    </button>;
  return <div style={{ position: "absolute", inset: 0, zIndex: 40, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "rgba(8,6,18,0.78)" }}>
    <div style={{ fontFamily: "Bangers, Impact, sans-serif", fontSize: "clamp(34px, 6vw, 60px)", color: "hsl(52,100%,55%)", textShadow: "4px 4px 0 #000", letterSpacing: 2 }}>{menu.side} WINS THE MATCH</div>
    <div style={{ fontFamily: "Bangers, Impact, sans-serif", fontSize: 28, color: "rgba(245,240,225,0.85)", marginTop: -10 }}>{menu.score}</div>
    {btn(0, "REMATCH")}
    {btn(1, "CHARACTER SELECT")}
  </div>;
}
