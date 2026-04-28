import { useState } from "react";
import { FighterId } from "@/game/types";
import { CARD_ART, TEAM_FACTIONS } from "@/game/sprites/manifest";
import type { Roster } from "./GameCanvas";

const ALL_FIGHTERS: FighterId[] = ["JT", "Hew", "Donny", "Bird", "Amber", "Stan Lee"];

interface CharacterSelectProps {
  onConfirm: (p1: Roster, p2: Roster) => void;
  onBack: () => void;
}

type Side = "P1" | "P2";

export function CharacterSelect({ onConfirm, onBack }: CharacterSelectProps) {
  const [p1, setP1] = useState<FighterId[]>([]);
  const [p2, setP2] = useState<FighterId[]>([]);
  const [active, setActive] = useState<Side>("P1");

  const ready = p1.length === 3 && p2.length === 3;

  const toggle = (id: FighterId) => {
    const cur = active === "P1" ? p1 : p2;
    const set = active === "P1" ? setP1 : setP2;
    if (cur.includes(id)) {
      set(cur.filter((x) => x !== id));
      return;
    }
    if (cur.length >= 3) return;
    set([...cur, id]);
    // Auto-flip to the other side once this side fills
    if (cur.length + 1 === 3) {
      const other = active === "P1" ? p2 : p1;
      if (other.length < 3) setActive(active === "P1" ? "P2" : "P1");
    }
  };

  const reset = () => {
    setP1([]); setP2([]); setActive("P1");
  };

  const start = () => {
    if (!ready) return;
    onConfirm(p1 as Roster, p2 as Roster);
  };

  return (
    <div
      className="
        relative w-full max-w-[1024px] mx-auto bg-night text-paper overflow-hidden flex flex-col
        aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
        [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:max-w-none
        [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
        [@media(pointer:coarse)]:w-screen [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
      "
    >
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-3 sm:px-4 py-1.5 sm:py-2 bg-ink/80 border-b-2 border-electric-yellow">
        <button
          type="button"
          onClick={onBack}
          className="font-display text-sm text-electric-yellow hover:text-hot-pink"
        >
          ◀ TITLE
        </button>
        <div className="font-display text-base sm:text-2xl text-paper">PICK YOUR CREW</div>
        <button
          type="button"
          onClick={reset}
          className="font-punk text-xs text-paper/70 hover:text-paper underline"
        >
          reset
        </button>
      </div>

      {/* Body — desktop: 3 cols (P1 | grid | P2). Mobile: stacked, scrollable middle, sticky bottom Fight button. */}
      <div className="flex-1 min-h-0 grid gap-2 p-2 sm:p-3 grid-cols-[1fr_auto_1fr] [@media(pointer:coarse)]:grid-cols-1 [@media(pointer:coarse)]:gap-1.5">
        <TeamPanel side="P1" picks={p1} active={active === "P1"} onClick={() => setActive("P1")} />

        {/* Roster grid (middle column on desktop, scrollable middle row on mobile) */}
        <div className="flex flex-col items-center justify-start min-w-0 min-h-0 [@media(pointer:coarse)]:order-2">
          <div className="font-punk text-xs text-paper/70 mb-1 shrink-0">
            Selecting: <span className="text-electric-yellow font-display text-base">{active}</span>
          </div>
          {/* Desktop grid */}
          <div className="grid grid-cols-3 gap-2 [@media(pointer:coarse)]:hidden">
            {ALL_FIGHTERS.map((id) => (
              <FighterCard
                key={id}
                id={id}
                inP1={p1.includes(id)}
                inP2={p2.includes(id)}
                selected={(active === "P1" && p1.includes(id)) || (active === "P2" && p2.includes(id))}
                onClick={() => toggle(id)}
                size="lg"
              />
            ))}
          </div>
          {/* Mobile: horizontal scrolling strip */}
          <div className="hidden [@media(pointer:coarse)]:flex gap-1.5 overflow-x-auto px-1 pb-1 w-full snap-x">
            {ALL_FIGHTERS.map((id) => (
              <FighterCard
                key={id}
                id={id}
                inP1={p1.includes(id)}
                inP2={p2.includes(id)}
                selected={(active === "P1" && p1.includes(id)) || (active === "P2" && p2.includes(id))}
                onClick={() => toggle(id)}
                size="sm"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={start}
            disabled={!ready}
            className={[
              "mt-3 font-display text-2xl border-4 border-ink rounded px-6 py-2 transition-transform",
              "[@media(pointer:coarse)]:hidden",
              ready
                ? "bg-electric-yellow text-ink shadow-[5px_5px_0_hsl(var(--hot-pink))] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_hsl(var(--hot-pink))]"
                : "bg-paper/20 text-paper/40 cursor-not-allowed",
            ].join(" ")}
          >
            FIGHT!
          </button>
        </div>

        <TeamPanel side="P2" picks={p2} active={active === "P2"} onClick={() => setActive("P2")} />
      </div>

      {/* Mobile sticky FIGHT bar — always visible above safe-area */}
      <div
        className="hidden [@media(pointer:coarse)]:flex shrink-0 items-center justify-center gap-2 px-3 py-2 bg-ink/95 border-t-2 border-electric-yellow"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.5rem)" }}
      >
        <button
          type="button"
          onClick={start}
          disabled={!ready}
          className={[
            "font-display text-xl border-4 border-ink rounded px-6 py-2 transition-transform w-full max-w-md",
            ready
              ? "bg-electric-yellow text-ink shadow-[4px_4px_0_hsl(var(--hot-pink))] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_hsl(var(--hot-pink))]"
              : "bg-paper/20 text-paper/40",
          ].join(" ")}
        >
          {ready ? "FIGHT!" : `PICK ${6 - p1.length - p2.length} MORE`}
        </button>
      </div>
    </div>
  );
}

function FighterCard({
  id, inP1, inP2, selected, onClick, size,
}: {
  id: FighterId;
  inP1: boolean;
  inP2: boolean;
  selected: boolean;
  onClick: () => void;
  size: "sm" | "lg";
}) {
  const dims =
    size === "lg"
      ? "w-24 h-32"
      : "w-16 h-20 shrink-0 snap-start";
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "relative rounded border-2 overflow-hidden transition-transform",
        dims,
        selected
          ? "border-electric-yellow shadow-[0_0_0_3px_hsl(var(--hot-pink))] -translate-y-1"
          : "border-ink hover:border-hot-pink",
      ].join(" ")}
    >
      <img src={CARD_ART[id]} alt={id} className="w-full h-full object-cover" />
      <div className="absolute inset-x-0 bottom-0 bg-ink/80 font-display text-[10px] sm:text-xs text-paper py-0.5 text-center">
        {id.toUpperCase()}
      </div>
      {(inP1 || inP2) && (
        <div
          className={`absolute top-0.5 right-0.5 font-display text-[9px] sm:text-[10px] px-1 rounded ${
            inP1 ? "bg-hot-pink text-paper" : "bg-sky-blast text-ink"
          }`}
        >
          {inP1 ? "P1" : "P2"}
        </div>
      )}
    </button>
  );
}

function TeamPanel({
  side, picks, active, onClick,
}: { side: Side; picks: FighterId[]; active: boolean; onClick: () => void }) {
  const faction = TEAM_FACTIONS[side];
  const accent = side === "P1" ? "hot-pink" : "sky-blast";
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "relative flex flex-col items-stretch text-left rounded border-2 overflow-hidden p-2 min-w-0 [@media(pointer:coarse)]:p-1.5",
        active ? `border-electric-yellow` : "border-ink/60",
      ].join(" ")}
    >
      <div className="flex items-center gap-2 mb-2 [@media(pointer:coarse)]:mb-1">
        <img src={faction.art} alt="" className="w-10 h-10 [@media(pointer:coarse)]:w-7 [@media(pointer:coarse)]:h-7 object-cover rounded border-2 border-ink" />
        <div>
          <div className={`font-display text-base [@media(pointer:coarse)]:text-sm text-${accent} leading-none`}>{side}</div>
          <div className="font-punk text-[10px] [@media(pointer:coarse)]:text-[9px] text-paper/70 leading-tight">{faction.name}</div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1 [@media(pointer:coarse)]:gap-0.5">
        {[0, 1, 2].map((i) => {
          const id = picks[i];
          return (
            <div
              key={i}
              className="aspect-[3/4] rounded border-2 [@media(pointer:coarse)]:border border-ink/40 bg-night/40 overflow-hidden flex items-end justify-center"
            >
              {id ? (
                <div className="relative w-full h-full">
                  <img src={CARD_ART[id]} alt={id} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-ink/80 text-paper font-display text-[10px] [@media(pointer:coarse)]:text-[8px] text-center py-0.5 [@media(pointer:coarse)]:py-0">
                    {id.toUpperCase()}
                  </div>
                </div>
              ) : (
                <div className="font-display text-2xl [@media(pointer:coarse)]:text-base text-paper/30 pb-2">?</div>
              )}
            </div>
          );
        })}
      </div>
    </button>
  );
}