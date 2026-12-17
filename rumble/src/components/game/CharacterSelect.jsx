import { CLASS_BY_FIGHTER, CLASS_STATS } from "../../game/classes";
import { sfxAnnounce } from "../../game/audio/sfx";
import { useState, useEffect } from "react";
import { Trash2 } from "./icons";
import { ImportFighterDialog } from "./ImportFighterDialog";
import { deleteCustomFighter } from "../../game/sprites/customFightersStore";
import { isGamepadConnected } from "../../game/gamepad";
import { isBossHidden } from "../../game/bosses";
import { isNinjaHidden } from "../../game/gauntlet";
import { CARD_ART, TEAM_FACTIONS, isCustomFighter, listCustomFighters, onCustomFightersChange } from "../../game/sprites/manifest";

export const BUILTIN_FIGHTERS = ["JT", "Hew", "Donny", "Jackson", "Greg", "Johnny", "Bird", "Amber", "Stan Lee", "Dummy", "Zach", "Phil", "J.E.D.", "Trent", "Sam", "Buddy Harley", "Don Yeti", "Halvorsen", "Ninja", "Ronny"];
// shown greyed out and not pickable until their sprite sets are in. Halvorsen is not in here: he is hidden until beaten
// in arcade (bosses.js), then he is a normal pick.
// Fighters shown as COMING SOON on the select screen (none now: Don Yeti was unlocked)
// Ronny stays locked until his sprites are in: remove him from this set to unlock him
export const LOCKED_FIGHTERS = new Set(["Ronny"]);

function cardArtFor(id) {
  return CARD_ART[id] ?? "";
}

function labelFor(id) {
  return BUILTIN_FIGHTERS.includes(id) ? id : listCustomFighters().find((custom) => custom.id === id)?.name ?? id;
}

// solo: only this player's side is picked here (online play: the other side picks on their own device)
export function CharacterSelect({ onConfirm, onBack, mode = "3v3", training = false, spectate = false, solo = false, opponent = null }) {
  const PICKS = mode === "1v1" ? 1 : 3;
  // the side that is already filled and cannot be changed: the training dummy, or the opponent a solo mode fights (the gauntlet's ninja)
  const fixedP2 = training ? "Dummy" : opponent;
  const [p1, setP1] = useState([]);
  const [p2, setP2] = useState(fixedP2 ? [fixedP2] : []);
  const [active, setActive] = useState("P1");
  const [importOpen, setImportOpen] = useState(false);
  const [customs, setCustoms] = useState(() => listCustomFighters());
  useEffect(() => {
    const refresh = () => setCustoms(listCustomFighters());
    refresh();
    return onCustomFightersChange(refresh);
  }, []);
  const allFighters = [...BUILTIN_FIGHTERS, ...customs.map((cf) => cf.id)].filter((id) => !isBossHidden(id) && !isNinjaHidden(id));
  const ready = p1.length === PICKS && (solo || p2.length === PICKS);
  // keyboard / controller cursor over the fighter grid (3 columns)
  const [cur, setCur] = useState(0);
  const [showCur, setShowCur] = useState(isGamepadConnected());
  const cursorId = allFighters[Math.min(cur, allFighters.length - 1)];
  const shownCursor = showCur ? cursorId : null;
  const toggle = (id) => {
    if (LOCKED_FIGHTERS.has(id)) {
      return;
    }
    if (fixedP2 && active === "P2") {
      return;
    }
    const cur = active === "P1" ? p1 : p2;
    const set = active === "P1" ? setP1 : setP2;
    if (cur.includes(id)) {
      set(cur.filter((x) => x !== id));
      return;
    }
    if (!(cur.length >= PICKS)) {
      set([...cur, id]);
      if (cur.length + 1 === PICKS) {
        sfxAnnounce(active === "P1" ? "player-one" : "player-two"); // team locked in
      }
      if (!solo && cur.length + 1 === PICKS && (active === "P1" ? p2 : p1).length < PICKS) {
        setActive(active === "P1" ? "P2" : "P1");
      }
    }
  };
  const reset = () => {
    setP1([]);
    setP2(fixedP2 ? [fixedP2] : []);
    setActive("P1");
  };
  const start = () => {
    if (ready) {
      onConfirm(p1, solo ? null : p2);
    }
  };
  const undo = () => {
    // B / Esc takes back the last pick; with nothing picked it goes back to the title
    const mine = active === "P1" ? p1 : p2;
    const other = active === "P1" ? p2 : p1;
    const lockedOther = fixedP2 && active === "P1";
    if (mine.length && !(fixedP2 && active === "P2")) {
      (active === "P1" ? setP1 : setP2)(mine.slice(0, -1));
    } else if (other.length && !lockedOther && !(fixedP2 && active === "P1")) {
      setActive(active === "P1" ? "P2" : "P1");
      (active === "P1" ? setP2 : setP1)(other.slice(0, -1));
    } else {
      onBack();
    }
  };
  useEffect(() => {
    const onKey = (e) => {
      if (importOpen) {
        return;
      }
      const n = allFighters.length;
      const nav = ["ArrowLeft", "KeyA", "ArrowRight", "KeyD", "ArrowUp", "KeyW", "ArrowDown", "KeyS"].includes(e.code);
      if (nav && !showCur) {
        setShowCur(true); // first press just shows the cursor
        return;
      }
      if (["ArrowLeft", "KeyA"].includes(e.code)) {
        setCur((c) => Math.max(0, c - 1));
      } else if (["ArrowRight", "KeyD"].includes(e.code)) {
        setCur((c) => Math.min(n - 1, c + 1));
      } else if (["ArrowUp", "KeyW"].includes(e.code)) {
        setCur((c) => c - 3 >= 0 ? c - 3 : c);
      } else if (["ArrowDown", "KeyS"].includes(e.code)) {
        setCur((c) => c + 3 < n ? c + 3 : c);
      } else if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code)) {
        e.preventDefault();
        if (ready) {
          start();
        } else if (showCur) {
          toggle(cursorId);
        } else {
          setShowCur(true);
        }
      } else if (["Escape", "Backspace", "KeyG", "KeyK"].includes(e.code)) {
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const removeCustom = async (id) => {
    setP1((p) => p.filter((x) => x !== id));
    if (!training) {
      setP2((p) => p.filter((x) => x !== id));
      try {
        await deleteCustomFighter(id);
      }
      catch {
      }
    }
  };
  return <div className={`
      relative w-full bg-night text-paper overflow-hidden flex flex-col
      max-w-[1024px] mx-auto aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
      [@media(pointer:coarse)]:max-w-none [@media(pointer:coarse)]:mx-0
      [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
      [@media(pointer:coarse)]:w-[100dvw] [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
    `} style={{ paddingLeft: "env(safe-area-inset-left)", paddingRight: "env(safe-area-inset-right)", paddingTop: "env(safe-area-inset-top)" }}>
    <div className="shrink-0 flex items-center justify-between px-3 sm:px-4 py-1.5 sm:py-2 bg-ink/80 border-b-2 border-hot-pink neon-edge [@media(pointer:coarse)_and_(orientation:landscape)]:px-2 [@media(pointer:coarse)_and_(orientation:landscape)]:py-0.5 [@media(pointer:coarse)_and_(orientation:landscape)]:border-b">
      <button type="button" onClick={onBack} className="font-display text-sm text-electric-yellow hover:text-hot-pink [@media(pointer:coarse)_and_(orientation:landscape)]:text-xs">
        ◀ TITLE
      </button>
      <div className="font-display text-base sm:text-2xl text-paper [@media(pointer:coarse)_and_(orientation:landscape)]:text-sm">
        {spectate ? mode === "1v1" ? "PICK BOTH FIGHTERS" : "PICK BOTH CREWS" : mode === "1v1" ? "PICK YOUR FIGHTER" : "PICK YOUR CREW"}
        <span className="ml-2 font-punk text-xs text-electric-yellow">
          {spectate ? `CPU VS CPU \xB7 ${mode.toUpperCase()}` : mode.toUpperCase()}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={reset} className="font-punk text-xs text-paper/70 hover:text-paper underline [@media(pointer:coarse)_and_(orientation:landscape)]:text-[10px]">
          reset
        </button>
      </div>
    </div>
    <div className="flex-1 min-h-0 grid gap-2 p-2 sm:p-3 grid-cols-[1fr_auto_1fr] [@media(pointer:coarse)_and_(orientation:landscape)]:hidden">
      <TeamPanel side="P1" picks={p1} slots={PICKS} active={active === "P1"} onClick={() => setActive("P1")} />
      <CenterColumn cursorId={shownCursor} active={active} p1={p1} p2={p2} allFighters={allFighters} onRemoveCustom={removeCustom} onToggle={toggle} onStart={start} ready={ready} />
      <TeamPanel side="P2" picks={p2} slots={PICKS} active={active === "P2"} onClick={() => !solo && setActive("P2")} />
    </div>
    <div className="hidden [@media(pointer:coarse)_and_(orientation:landscape)]:grid flex-1 min-h-0 grid-cols-[96px_1fr_96px] gap-1 p-1">
      <CompactTeam side="P1" picks={p1} slots={PICKS} active={active === "P1"} onClick={() => setActive("P1")} />
      <div className="relative min-w-0 min-h-0 flex flex-col">
        <div className="shrink-0 font-punk text-[9px] text-paper/70 text-center leading-none py-0.5">
          {"Selecting "}
          <span className="text-electric-yellow font-display text-[11px]">
            {active}
          </span>
        </div>
        <div className="flex-1 min-h-0 grid grid-cols-3 gap-1 px-1 pb-1 overflow-y-auto auto-rows-[1fr]">
          {allFighters.map((id) => <FighterCard key={id} id={id} locked={LOCKED_FIGHTERS.has(id)} inP1={p1.includes(id)} inP2={p2.includes(id)} selected={active === "P1" && p1.includes(id) || active === "P2" && p2.includes(id)} cursor={shownCursor === id} onClick={() => toggle(id)} onRemove={isCustomFighter(id) ? () => removeCustom(id) : undefined} variant="landscape" />)}
        </div>
        <button type="button" onClick={start} disabled={!ready} className={["absolute right-1 font-display text-sm border-2 border-ink rounded px-3 py-1 transition-transform z-10", ready ? "bg-electric-yellow text-ink shadow-[3px_3px_0_hsl(var(--hot-pink))] active:translate-x-0.5 active:translate-y-0.5" : "bg-paper/30 text-paper/50"].join(" ")} style={{ bottom: "calc(env(safe-area-inset-bottom) + 0.25rem)" }}>
          {ready ? "FIGHT!" : `PICK ${(solo ? PICKS - p1.length : PICKS * 2 - p1.length - p2.length)}`}
        </button>
      </div>
      <CompactTeam side="P2" picks={p2} slots={PICKS} active={active === "P2"} onClick={() => !solo && setActive("P2")} />
    </div>
    <div className="hidden [@media(pointer:coarse)_and_(orientation:portrait)]:flex flex-1 min-h-0 flex-col gap-1.5 p-2">
      <div className="grid grid-cols-2 gap-1.5 shrink-0">
        <TeamPanel side="P1" picks={p1} slots={PICKS} active={active === "P1"} onClick={() => setActive("P1")} compact={true} />
        <TeamPanel side="P2" picks={p2} slots={PICKS} active={active === "P2"} onClick={() => !solo && setActive("P2")} compact={true} />
      </div>
      <div className="font-punk text-xs text-paper/70 text-center shrink-0">
        {"Selecting: "}
        <span className="text-electric-yellow font-display text-base">
          {active}
        </span>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="grid grid-cols-3 gap-1.5">
          {allFighters.map((id) => <FighterCard key={id} id={id} locked={LOCKED_FIGHTERS.has(id)} inP1={p1.includes(id)} inP2={p2.includes(id)} selected={active === "P1" && p1.includes(id) || active === "P2" && p2.includes(id)} cursor={shownCursor === id} onClick={() => toggle(id)} onRemove={isCustomFighter(id) ? () => removeCustom(id) : undefined} variant="portrait" />)}
        </div>
      </div>
      <div className="shrink-0 flex items-center justify-center" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.25rem)" }}>
        <button type="button" onClick={start} disabled={!ready} className={["font-display text-xl border-4 border-ink rounded px-6 py-2 transition-transform w-full max-w-md", ready ? "bg-electric-yellow text-ink shadow-[4px_4px_0_hsl(var(--hot-pink))] active:translate-x-0.5 active:translate-y-0.5" : "bg-paper/20 text-paper/40"].join(" ")}>
          {ready ? "FIGHT!" : `PICK ${(solo ? PICKS - p1.length : PICKS * 2 - p1.length - p2.length)} MORE`}
        </button>
      </div>
    </div>
    <ImportFighterDialog open={importOpen} onOpenChange={setImportOpen} />
  </div>;
}

function CenterColumn({ cursorId, active, p1, p2, allFighters, onToggle, onRemoveCustom, onStart, ready }) {
  return <div className="flex flex-col items-center justify-start min-w-0">
    <div className="font-punk text-xs text-paper/70 mb-1">
      {"Selecting: "}
      <span className="text-electric-yellow font-display text-base">
        {active}
      </span>
    </div>
    <div className="grid grid-cols-3 gap-2 max-h-[60vh] overflow-y-auto">
      {allFighters.map((id) => <FighterCard key={id} id={id} locked={LOCKED_FIGHTERS.has(id)} inP1={p1.includes(id)} inP2={p2.includes(id)} selected={active === "P1" && p1.includes(id) || active === "P2" && p2.includes(id)} cursor={cursorId === id} onClick={() => onToggle(id)} onRemove={isCustomFighter(id) ? () => onRemoveCustom(id) : undefined} variant="desktop" />)}
    </div>
    <button type="button" onClick={onStart} disabled={!ready} className={["mt-3 font-display text-2xl border-4 border-ink rounded px-6 py-2 transition-transform", ready ? "bg-electric-yellow text-ink shadow-[5px_5px_0_hsl(var(--hot-pink))] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_hsl(var(--hot-pink))]" : "bg-paper/20 text-paper/40 cursor-not-allowed"].join(" ")}>
      FIGHT!
    </button>
  </div>;
}

function FighterCard({ id, inP1, inP2, selected, cursor, onClick, onRemove, variant, locked = false }) {
  const dims = variant === "desktop" ? "w-24 h-32" : variant === "portrait" ? "w-full aspect-[3/4]" : "w-full h-full min-h-0 min-w-0";
  const label = labelFor(id);
  const isCustom = isCustomFighter(id);
  return <div className={`relative ${dims}`} style={cursor ? { outline: "3px solid #fff", outlineOffset: 2, borderRadius: 4 } : undefined}>
    <button type="button" onClick={onClick} disabled={locked} aria-disabled={locked} style={locked ? { filter: "grayscale(1) brightness(0.5)", cursor: "not-allowed" } : undefined} className={["relative w-full h-full rounded border-2 overflow-hidden transition-transform", locked ? "border-ink" : selected ? "border-electric-yellow shadow-[0_0_0_3px_hsl(var(--hot-pink))] -translate-y-0.5" : "border-ink hover:border-hot-pink"].join(" ")}>
      {cardArtFor(id) ? <img src={cardArtFor(id)} alt={label} className="w-full h-full object-cover object-top" /> : <div className="w-full h-full bg-night flex items-center justify-center font-display text-paper/40 text-xs">
    ?
  </div>}
      <div className="absolute inset-x-0 bottom-0 bg-ink/80 font-display text-[9px] sm:text-xs text-paper py-0.5 text-center truncate px-1">
        {label.toUpperCase()}
      </div>
      {(inP1 || inP2) && <div className={`absolute top-0.5 right-0.5 font-display text-[9px] px-1 rounded ${inP1 ? "bg-hot-pink text-paper" : "bg-sky-blast text-ink"}`}>
    {inP1 ? "P1" : "P2"}
  </div>}
      {locked && <div style={{ position: "absolute", left: 0, right: 0, top: "40%", textAlign: "center", fontFamily: "Bangers, Impact, sans-serif", fontSize: 12, letterSpacing: 1, color: "#fff", background: "rgba(0,0,0,0.7)", padding: "2px 0" }}>
    COMING SOON
  </div>}
      {!isCustom && CLASS_BY_FIGHTER[id] && <div className="absolute top-0.5 left-0.5 font-display text-[8px] sm:text-[10px] px-1 rounded text-ink" style={{ background: { light: "#7cf9ff", mid: "#ffe14d", heavy: "#ff7a4d" }[CLASS_BY_FIGHTER[id]] }}>
    {CLASS_STATS[CLASS_BY_FIGHTER[id]].label}
  </div>}
      {isCustom && <div className="absolute top-0.5 left-0.5 font-display text-[8px] px-1 rounded bg-electric-yellow text-ink">
    CUSTOM
  </div>}
    </button>
    {isCustom && onRemove && <button type="button" onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }} className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-ink/90 border border-paper/40 flex items-center justify-center text-paper/80 hover:text-hot-pink hover:border-hot-pink" title="Delete custom fighter">
    <Trash2 className="w-3 h-3" />
  </button>}
  </div>;
}

function TeamPanel({ side, picks, slots, active, onClick, compact }) {
  const faction = TEAM_FACTIONS[side];
  const accent = side === "P1" ? "hot-pink" : "sky-blast";
  const slotIdxs = Array.from({ length: slots }, (_, i) => i);
  const cols = slots === 1 ? "grid-cols-1" : "grid-cols-3";
  return <button type="button" onClick={onClick} className={["relative flex flex-col items-stretch text-left rounded border-2 overflow-hidden p-2 min-w-0", compact ? "p-1.5" : "", active ? "border-hot-pink neon-edge" : "border-ink/60"].join(" ")}>
    <div className={`flex items-center gap-2 ${compact ? "mb-1" : "mb-2"}`}>
      <img src={faction.art} alt="" className={`object-cover rounded border-2 border-ink ${compact ? "w-7 h-7" : "w-10 h-10"}`} />
      <div>
        <div className={`font-display ${compact ? "text-sm" : "text-base"} text-${accent} leading-none`}>
          {side}
        </div>
        <div className={`font-punk ${compact ? "text-[9px]" : "text-[10px]"} text-paper/70 leading-tight`}>
          {faction.name}
        </div>
      </div>
    </div>
    <div className={`grid ${cols} ${compact ? "gap-0.5" : "gap-1"}`}>
      {slotIdxs.map((i) => {
          const id = picks[i];
          return <div key={i} className="aspect-[3/4] rounded border border-ink/40 bg-night/40 overflow-hidden flex items-end justify-center">
            {id ? <div className="relative w-full h-full">
            <img src={cardArtFor(id)} alt={labelFor(id)} className={`w-full h-full ${slotIdxs.length === 1 ? "object-contain" : "object-cover object-top"}`} />
            <div className="absolute inset-x-0 bottom-0 bg-ink/80 text-paper font-display text-[8px] text-center">
              {labelFor(id).toUpperCase()}
            </div>
          </div> : <div className="font-display text-base text-paper/30 pb-1">
            ?
          </div>}
          </div>;
        })}
    </div>
  </button>;
}

function CompactTeam({ side, picks, slots, active, onClick }) {
  const faction = TEAM_FACTIONS[side];
  const accent = side === "P1" ? "hot-pink" : "sky-blast";
  const slotIdxs = Array.from({ length: slots }, (_, i) => i);
  return <button type="button" onClick={onClick} className={["min-w-0 min-h-0 flex flex-col items-stretch text-left rounded border-2 overflow-hidden p-1 gap-1", active ? "border-hot-pink neon-edge" : "border-ink/60"].join(" ")}>
    <div className="flex items-center gap-1">
      <img src={faction.art} alt="" className="w-5 h-5 object-cover rounded border border-ink" />
      <div className="min-w-0">
        <div className={`font-display text-xs text-${accent} leading-none`}>
          {side}
        </div>
        <div className="font-punk text-[8px] text-paper/70 leading-tight truncate">
          {faction.name}
        </div>
      </div>
    </div>
    <div className="flex flex-col gap-1 flex-1 min-h-0">
      {slotIdxs.map((i) => {
          const id = picks[i];
          return <div key={i} className="flex-1 min-h-0 rounded border border-ink/40 bg-night/40 overflow-hidden relative">
            {id ? <>
            <img src={cardArtFor(id)} alt={labelFor(id)} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-ink/80 text-paper font-display text-[8px] text-center">
              {labelFor(id).toUpperCase()}
            </div>
          </> : <div className="absolute inset-0 flex items-center justify-center font-display text-sm text-paper/30">
            ?
          </div>}
          </div>;
        })}
    </div>
  </button>;
}
