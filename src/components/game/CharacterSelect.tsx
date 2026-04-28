import { useMemo, useState } from "react";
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
    <div className="relative w-full max-w-[1024px] mx-auto aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl bg-night text-paper overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-ink/80 border-b-2 border-electric-yellow">
        <button
          type="button"
          onClick={onBack}
          className="font-display text-sm text-electric-yellow hover:text-hot-pink"
        >
          ◀ TITLE
        </button>
        <div className="font-display text-2xl text-paper">PICK YOUR CREW</div>
        <button
          type="button"
          onClick={reset}
          className="font-punk text-xs text-paper/70 hover:text-paper underline"
        >
          reset
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 grid grid-cols-[1fr_auto_1fr] gap-2 p-3 min-h-0">
        <TeamPanel side="P1" picks={p1} active={active === "P1"} onClick={() => setActive("P1")} />

        {/* Roster grid */}
        <div className="flex flex-col items-center justify-start min-w-0">
          <div className="font-punk text-xs text-paper/70 mb-1">
            Selecting: <span className="text-electric-yellow font-display text-base">{active}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {ALL_FIGHTERS.map((id) => {
              const inP1 = p1.includes(id);
              const inP2 = p2.includes(id);
              const sel = (active === "P1" && inP1) || (active === "P2" && inP2);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggle(id)}
                  className={[
                    "relative w-24 h-32 rounded border-2 overflow-hidden transition-transform",
                    sel
                      ? "border-electric-yellow shadow-[0_0_0_3px_hsl(var(--hot-pink))] -translate-y-1"
                      : "border-ink hover:border-hot-pink",
                  ].join(" ")}
                >
                  <img src={CARD_ART[id]} alt={id} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-ink/80 font-display text-xs text-paper py-0.5 text-center">
                    {id.toUpperCase()}
                  </div>
                  {(inP1 || inP2) && (
                    <div
                      className={`absolute top-1 right-1 font-display text-[10px] px-1 rounded ${
                        inP1 ? "bg-hot-pink text-paper" : "bg-sky-blast text-ink"
                      }`}
                    >
                      {inP1 ? "P1" : "P2"}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={start}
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

        <TeamPanel side="P2" picks={p2} active={active === "P2"} onClick={() => setActive("P2")} />
      </div>
    </div>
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
        "relative flex flex-col items-stretch text-left rounded border-2 overflow-hidden p-2 min-w-0",
        active ? `border-electric-yellow` : "border-ink/60",
      ].join(" ")}
    >
      <div className="flex items-center gap-2 mb-2">
        <img src={faction.art} alt="" className="w-10 h-10 object-cover rounded border-2 border-ink" />
        <div>
          <div className={`font-display text-base text-${accent} leading-none`}>{side}</div>
          <div className="font-punk text-[10px] text-paper/70 leading-tight">{faction.name}</div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {[0, 1, 2].map((i) => {
          const id = picks[i];
          return (
            <div
              key={i}
              className="aspect-[3/4] rounded border-2 border-ink/40 bg-night/40 overflow-hidden flex items-end justify-center"
            >
              {id ? (
                <div className="relative w-full h-full">
                  <img src={CARD_ART[id]} alt={id} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-ink/80 text-paper font-display text-[10px] text-center py-0.5">
                    {id.toUpperCase()}
                  </div>
                </div>
              ) : (
                <div className="font-display text-2xl text-paper/30 pb-3">?</div>
              )}
            </div>
          );
        })}
      </div>
    </button>
  );
}