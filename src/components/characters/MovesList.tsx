import type { FighterCardData } from "@/game/characters/data";

const BTN_COLOR: Record<string, string> = {
  X: "200 90% 60%",   // sky-blast
  Y: "52 100% 55%",   // electric-yellow
  A: "90 80% 55%",    // acid-green
  B: "12 75% 55%",    // brick-orange
};

/**
 * Combo commands list — reusable in pause menu, character card, story intros.
 */
export function MovesList({ fighter }: { fighter: FighterCardData }) {
  return (
    <div className="space-y-1.5">
      <div
        className="text-xs font-black tracking-[0.2em] uppercase mb-2"
        style={{ color: `hsl(${fighter.theme.primary})` }}
      >
        Combo Commands
      </div>
      {fighter.combos.map((c) => (
        <div
          key={c.name}
          className="flex items-center justify-between gap-3 px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 transition-colors"
        >
          <span className="text-xs font-bold uppercase text-white/85 tracking-wide">
            {c.name}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-white/70">{c.inputs}</span>
            {c.button && (
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black text-black"
                style={{ background: `hsl(${BTN_COLOR[c.button] ?? "0 0% 80%"})` }}
              >
                {c.button}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}