import { useEffect, useState } from "react";
import { FighterId } from "@/game/types";
import {
  CARD_ART,
  TEAM_FACTIONS,
  listCustomFighters,
  onCustomFightersChange,
  isCustomFighter,
} from "@/game/sprites/manifest";
import { deleteCustomFighter } from "@/game/sprites/customFightersStore";
import { ImportFighterDialog } from "./ImportFighterDialog";
import { Plus, Trash2 } from "lucide-react";
import type { Roster } from "./GameCanvas";

const BUILTIN_FIGHTERS: FighterId[] = ["JT", "Hew", "Donny", "Bird", "Amber", "Stan Lee"];

// Resolve a card image for either a builtin FighterId or a custom id.
function cardArtFor(id: string): string {
  return (CARD_ART as Record<string, string>)[id] ?? "";
}
function labelFor(id: string): string {
  if ((BUILTIN_FIGHTERS as string[]).includes(id)) return id;
  const meta = listCustomFighters().find((c) => c.id === id);
  return meta?.name ?? id;
}

interface CharacterSelectProps {
  onConfirm: (p1: Roster, p2: Roster) => void;
  onBack: () => void;
  /** Number of fighters per side. "1v1" = 1, "3v3" = 3. Defaults to 3v3. */
  mode?: "1v1" | "3v3";
}

type Side = "P1" | "P2";

export function CharacterSelect({ onConfirm, onBack, mode = "3v3" }: CharacterSelectProps) {
  const PICKS = mode === "1v1" ? 1 : 3;
  const [p1, setP1] = useState<string[]>([]);
  const [p2, setP2] = useState<string[]>([]);
  const [active, setActive] = useState<Side>("P1");
  const [importOpen, setImportOpen] = useState(false);
  const [customs, setCustoms] = useState(() => listCustomFighters());

  useEffect(() => {
    const refresh = () => setCustoms(listCustomFighters());
    refresh();
    return onCustomFightersChange(refresh);
  }, []);

  const allFighters: string[] = [...BUILTIN_FIGHTERS, ...customs.map((c) => c.id)];

  const ready = p1.length === PICKS && p2.length === PICKS;

  const toggle = (id: string) => {
    const cur = active === "P1" ? p1 : p2;
    const set = active === "P1" ? setP1 : setP2;
    if (cur.includes(id)) { set(cur.filter((x) => x !== id)); return; }
    if (cur.length >= PICKS) return;
    set([...cur, id]);
    if (cur.length + 1 === PICKS) {
      const other = active === "P1" ? p2 : p1;
      if (other.length < PICKS) setActive(active === "P1" ? "P2" : "P1");
    }
  };

  const reset = () => { setP1([]); setP2([]); setActive("P1"); };
  const start = () => { if (ready) onConfirm(p1 as Roster, p2 as Roster); };

  const removeCustom = async (id: string) => {
    setP1((p) => p.filter((x) => x !== id));
    setP2((p) => p.filter((x) => x !== id));
    try { await deleteCustomFighter(id); } catch { /* ignore */ }
  };

  return (
    <div
      className="
        relative w-full bg-night text-paper overflow-hidden flex flex-col
        max-w-[1024px] mx-auto aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
        [@media(pointer:coarse)]:max-w-none [@media(pointer:coarse)]:mx-0
        [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
        [@media(pointer:coarse)]:w-[100dvw] [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
      "
      style={{
        // Safe-area only takes effect inside fixed/dvh contexts; harmless on desktop.
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
        paddingTop: "env(safe-area-inset-top)",
      }}
    >
      {/* Header — heavily compressed on touch landscape */}
      <div className="shrink-0 flex items-center justify-between px-3 sm:px-4 py-1.5 sm:py-2 bg-ink/80 border-b-2 border-electric-yellow [@media(pointer:coarse)_and_(orientation:landscape)]:px-2 [@media(pointer:coarse)_and_(orientation:landscape)]:py-0.5 [@media(pointer:coarse)_and_(orientation:landscape)]:border-b">
        <button type="button" onClick={onBack} className="font-display text-sm text-electric-yellow hover:text-hot-pink [@media(pointer:coarse)_and_(orientation:landscape)]:text-xs">◀ TITLE</button>
        <div className="font-display text-base sm:text-2xl text-paper [@media(pointer:coarse)_and_(orientation:landscape)]:text-sm">
          {mode === "1v1" ? "PICK YOUR FIGHTER" : "PICK YOUR CREW"}
          <span className="ml-2 font-punk text-xs text-electric-yellow">{mode.toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="font-display text-xs text-electric-yellow hover:text-hot-pink flex items-center gap-1 border border-electric-yellow/60 rounded px-2 py-0.5 [@media(pointer:coarse)_and_(orientation:landscape)]:text-[10px] [@media(pointer:coarse)_and_(orientation:landscape)]:px-1"
            title="Import a custom fighter"
          >
            <Plus className="w-3 h-3" /> IMPORT
          </button>
          <button type="button" onClick={reset} className="font-punk text-xs text-paper/70 hover:text-paper underline [@media(pointer:coarse)_and_(orientation:landscape)]:text-[10px]">reset</button>
        </div>
      </div>

      {/* ===================== DESKTOP / PORTRAIT BODY ===================== */}
      <div className="flex-1 min-h-0 grid gap-2 p-2 sm:p-3 grid-cols-[1fr_auto_1fr] [@media(pointer:coarse)_and_(orientation:landscape)]:hidden">
        <TeamPanel side="P1" picks={p1} slots={PICKS} active={active === "P1"} onClick={() => setActive("P1")} />
        <CenterColumn
          active={active}
          p1={p1} p2={p2}
          allFighters={allFighters}
          onRemoveCustom={removeCustom}
          onToggle={toggle}
          onStart={start}
          ready={ready}
        />
        <TeamPanel side="P2" picks={p2} slots={PICKS} active={active === "P2"} onClick={() => setActive("P2")} />
      </div>

      {/* ===================== MOBILE LANDSCAPE BODY ===================== */}
      {/* Hard 3-col layout: [P1 rail | center | P2 rail]. Rails are fixed-width so the center
          can compute a dense 3x2 fighter grid. Fight button is absolutely pinned bottom-right. */}
      <div className="hidden [@media(pointer:coarse)_and_(orientation:landscape)]:grid flex-1 min-h-0 grid-cols-[96px_1fr_96px] gap-1 p-1">
        <CompactTeam side="P1" picks={p1} slots={PICKS} active={active === "P1"} onClick={() => setActive("P1")} />

        <div className="relative min-w-0 min-h-0 flex flex-col">
          {/* Selecting label — tiny */}
          <div className="shrink-0 font-punk text-[9px] text-paper/70 text-center leading-none py-0.5">
            Selecting <span className="text-electric-yellow font-display text-[11px]">{active}</span>
          </div>

          {/* 3x2 dense fighter grid filling all available space */}
          <div className="flex-1 min-h-0 grid grid-cols-3 gap-1 px-1 pb-1 overflow-y-auto auto-rows-[1fr]">
            {allFighters.map((id) => (
              <FighterCard
                key={id}
                id={id}
                inP1={p1.includes(id)}
                inP2={p2.includes(id)}
                selected={(active === "P1" && p1.includes(id)) || (active === "P2" && p2.includes(id))}
                onClick={() => toggle(id)}
                onRemove={isCustomFighter(id) ? () => removeCustom(id) : undefined}
                variant="landscape"
              />
            ))}
          </div>

          {/* Pinned Fight button — absolute, bottom-right, above safe area */}
          <button
            type="button"
            onClick={start}
            disabled={!ready}
            className={[
              "absolute right-1 font-display text-sm border-2 border-ink rounded px-3 py-1 transition-transform z-10",
              ready
                ? "bg-electric-yellow text-ink shadow-[3px_3px_0_hsl(var(--hot-pink))] active:translate-x-0.5 active:translate-y-0.5"
                : "bg-paper/30 text-paper/50",
            ].join(" ")}
            style={{ bottom: "calc(env(safe-area-inset-bottom) + 0.25rem)" }}
          >
            {ready ? "FIGHT!" : `PICK ${PICKS * 2 - p1.length - p2.length}`}
          </button>
        </div>

        <CompactTeam side="P2" picks={p2} slots={PICKS} active={active === "P2"} onClick={() => setActive("P2")} />
      </div>

      {/* ===================== MOBILE PORTRAIT BODY ===================== */}
      <div className="hidden [@media(pointer:coarse)_and_(orientation:portrait)]:flex flex-1 min-h-0 flex-col gap-1.5 p-2">
        <div className="grid grid-cols-2 gap-1.5 shrink-0">
          <TeamPanel side="P1" picks={p1} slots={PICKS} active={active === "P1"} onClick={() => setActive("P1")} compact />
          <TeamPanel side="P2" picks={p2} slots={PICKS} active={active === "P2"} onClick={() => setActive("P2")} compact />
        </div>
        <div className="font-punk text-xs text-paper/70 text-center shrink-0">
          Selecting: <span className="text-electric-yellow font-display text-base">{active}</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="grid grid-cols-3 gap-1.5">
            {allFighters.map((id) => (
              <FighterCard
                key={id}
                id={id}
                inP1={p1.includes(id)}
                inP2={p2.includes(id)}
                selected={(active === "P1" && p1.includes(id)) || (active === "P2" && p2.includes(id))}
                onClick={() => toggle(id)}
                onRemove={isCustomFighter(id) ? () => removeCustom(id) : undefined}
                variant="portrait"
              />
            ))}
          </div>
        </div>
        <div
          className="shrink-0 flex items-center justify-center"
          style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.25rem)" }}
        >
          <button
            type="button"
            onClick={start}
            disabled={!ready}
            className={[
              "font-display text-xl border-4 border-ink rounded px-6 py-2 transition-transform w-full max-w-md",
              ready
                ? "bg-electric-yellow text-ink shadow-[4px_4px_0_hsl(var(--hot-pink))] active:translate-x-0.5 active:translate-y-0.5"
                : "bg-paper/20 text-paper/40",
            ].join(" ")}
          >
            {ready ? "FIGHT!" : `PICK ${PICKS * 2 - p1.length - p2.length} MORE`}
          </button>
        </div>
      </div>

      <ImportFighterDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
}

// -------- Sub-components --------

function CenterColumn({
  active, p1, p2, allFighters, onToggle, onRemoveCustom, onStart, ready,
}: {
  active: Side;
  p1: string[]; p2: string[];
  allFighters: string[];
  onToggle: (id: string) => void;
  onRemoveCustom: (id: string) => void;
  onStart: () => void;
  ready: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-start min-w-0">
      <div className="font-punk text-xs text-paper/70 mb-1">
        Selecting: <span className="text-electric-yellow font-display text-base">{active}</span>
      </div>
      <div className="grid grid-cols-3 gap-2 max-h-[60vh] overflow-y-auto">
        {allFighters.map((id) => (
          <FighterCard
            key={id}
            id={id}
            inP1={p1.includes(id)}
            inP2={p2.includes(id)}
            selected={(active === "P1" && p1.includes(id)) || (active === "P2" && p2.includes(id))}
            onClick={() => onToggle(id)}
            onRemove={isCustomFighter(id) ? () => onRemoveCustom(id) : undefined}
            variant="desktop"
          />
        ))}
      </div>
      <button
        type="button"
        onClick={onStart}
        disabled={!ready}
        className={[
          "mt-3 font-display text-2xl border-4 border-ink rounded px-6 py-2 transition-transform",
          ready
            ? "bg-electric-yellow text-ink shadow-[5px_5px_0_hsl(var(--hot-pink))] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_hsl(var(--hot-pink))]"
            : "bg-paper/20 text-paper/40 cursor-not-allowed",
        ].join(" ")}
      >
        FIGHT!
      </button>
    </div>
  );
}

function FighterCard({
  id, inP1, inP2, selected, onClick, onRemove, variant,
}: {
  id: string;
  inP1: boolean; inP2: boolean;
  selected: boolean;
  onClick: () => void;
  onRemove?: () => void;
  variant: "desktop" | "portrait" | "landscape";
}) {
  const dims =
    variant === "desktop" ? "w-24 h-32"
    : variant === "portrait" ? "w-full aspect-[3/4]"
    : "w-full h-full min-h-0 min-w-0"; // landscape: fills its grid cell
  const label = labelFor(id);
  const isCustom = isCustomFighter(id);
  return (
    <div className={`relative ${dims}`}>
      <button
        type="button"
        onClick={onClick}
        className={[
          "relative w-full h-full rounded border-2 overflow-hidden transition-transform",
          selected
            ? "border-electric-yellow shadow-[0_0_0_3px_hsl(var(--hot-pink))] -translate-y-0.5"
            : "border-ink hover:border-hot-pink",
        ].join(" ")}
      >
        {cardArtFor(id) ? (
          <img src={cardArtFor(id)} alt={label} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-night flex items-center justify-center font-display text-paper/40 text-xs">
            ?
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-ink/80 font-display text-[9px] sm:text-xs text-paper py-0.5 text-center truncate px-1">
          {label.toUpperCase()}
        </div>
        {(inP1 || inP2) && (
          <div
            className={`absolute top-0.5 right-0.5 font-display text-[9px] px-1 rounded ${
              inP1 ? "bg-hot-pink text-paper" : "bg-sky-blast text-ink"
            }`}
          >
            {inP1 ? "P1" : "P2"}
          </div>
        )}
        {isCustom && (
          <div className="absolute top-0.5 left-0.5 font-display text-[8px] px-1 rounded bg-electric-yellow text-ink">
            CUSTOM
          </div>
        )}
      </button>
      {isCustom && onRemove && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-ink/90 border border-paper/40 flex items-center justify-center text-paper/80 hover:text-hot-pink hover:border-hot-pink"
          title="Delete custom fighter"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}

function TeamPanel({
  side, picks, slots, active, onClick, compact,
}: { side: Side; picks: string[]; slots: number; active: boolean; onClick: () => void; compact?: boolean }) {
  const faction = TEAM_FACTIONS[side];
  const accent = side === "P1" ? "hot-pink" : "sky-blast";
  const slotIdxs = Array.from({ length: slots }, (_, i) => i);
  const cols = slots === 1 ? "grid-cols-1" : "grid-cols-3";
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "relative flex flex-col items-stretch text-left rounded border-2 overflow-hidden p-2 min-w-0",
        compact ? "p-1.5" : "",
        active ? "border-electric-yellow" : "border-ink/60",
      ].join(" ")}
    >
      <div className={`flex items-center gap-2 ${compact ? "mb-1" : "mb-2"}`}>
        <img
          src={faction.art}
          alt=""
          className={`object-cover rounded border-2 border-ink ${compact ? "w-7 h-7" : "w-10 h-10"}`}
        />
        <div>
          <div className={`font-display ${compact ? "text-sm" : "text-base"} text-${accent} leading-none`}>{side}</div>
          <div className={`font-punk ${compact ? "text-[9px]" : "text-[10px]"} text-paper/70 leading-tight`}>{faction.name}</div>
        </div>
      </div>
      <div className={`grid ${cols} ${compact ? "gap-0.5" : "gap-1"}`}>
        {slotIdxs.map((i) => {
          const id = picks[i];
          return (
            <div
              key={i}
              className="aspect-[3/4] rounded border border-ink/40 bg-night/40 overflow-hidden flex items-end justify-center"
            >
              {id ? (
                <div className="relative w-full h-full">
                  <img src={cardArtFor(id)} alt={labelFor(id)} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-ink/80 text-paper font-display text-[8px] text-center">
                    {labelFor(id).toUpperCase()}
                  </div>
                </div>
              ) : (
                <div className="font-display text-base text-paper/30 pb-1">?</div>
              )}
            </div>
          );
        })}
      </div>
    </button>
  );
}

/** Tall narrow team column for landscape layout (left/right rails). */
function CompactTeam({
  side, picks, slots, active, onClick,
}: { side: Side; picks: string[]; slots: number; active: boolean; onClick: () => void }) {
  const faction = TEAM_FACTIONS[side];
  const accent = side === "P1" ? "hot-pink" : "sky-blast";
  const slotIdxs = Array.from({ length: slots }, (_, i) => i);
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "min-w-0 min-h-0 flex flex-col items-stretch text-left rounded border-2 overflow-hidden p-1 gap-1",
        active ? "border-electric-yellow" : "border-ink/60",
      ].join(" ")}
    >
      <div className="flex items-center gap-1">
        <img src={faction.art} alt="" className="w-5 h-5 object-cover rounded border border-ink" />
        <div className="min-w-0">
          <div className={`font-display text-xs text-${accent} leading-none`}>{side}</div>
          <div className="font-punk text-[8px] text-paper/70 leading-tight truncate">{faction.name}</div>
        </div>
      </div>
      <div className="flex flex-col gap-1 flex-1 min-h-0">
        {slotIdxs.map((i) => {
          const id = picks[i];
          return (
            <div
              key={i}
              className="flex-1 min-h-0 rounded border border-ink/40 bg-night/40 overflow-hidden relative"
            >
              {id ? (
                <>
                  <img src={cardArtFor(id)} alt={labelFor(id)} className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-ink/80 text-paper font-display text-[8px] text-center">
                    {labelFor(id).toUpperCase()}
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center font-display text-sm text-paper/30">?</div>
              )}
            </div>
          );
        })}
      </div>
    </button>
  );
}