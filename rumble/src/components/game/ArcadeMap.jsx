import { useEffect } from "react";
import { VENUES } from "../../game/arcade";

// The arcade map: the player's trail across Des Moines, one venue per fight.
// status: "map" (next fight ahead), "win" (just won, moving on), "lose" (retry the same fight), "clear" (ladder finished).
export function ArcadeMap({ player, ladder, index, status, onFight, onQuit }) {
  const current = ladder[index];
  const venueNow = current?.venue ?? VENUES[0];
  const cleared = status === "clear";

  useEffect(() => {
    const onKey = (e) => {
      if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code) && !cleared) {
        e.preventDefault();
        onFight();
      } else if (["Escape", "KeyB"].includes(e.code)) {
        e.preventDefault();
        onQuit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cleared, onFight, onQuit]);

  const banner = {
    win: `VICTORY. Next stop: ${venueNow.name}`,
    lose: "GAME OVER. Try the same fight again",
    clear: `ARCADE CLEAR. ${player} beat the whole roster`,
  }[status];

  return (
    <div className="w-full max-w-[1024px] mx-auto flex flex-col gap-3 p-3 text-paper">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl text-hot-pink">DES MOINES TOUR</h2>
        <span className="font-display text-sm text-electric-yellow">FIGHT {Math.min(index + 1, ladder.length)} / {ladder.length}</span>
      </div>

      {banner && <div className="font-display text-lg text-center bg-ink/80 border-2 border-electric-yellow py-1">{banner}</div>}

      <div className="relative w-full aspect-video rounded border-4 border-ink overflow-hidden" style={{ background: "linear-gradient(160deg, #1a1030, #0b0814 60%, #1f0f1a)" }}>
        {/* map art goes here once it is ready; until then this is a placeholder */}
        <div className="absolute inset-0 flex items-center justify-center font-display text-paper/20 text-xl">[ Des Moines map art ]</div>

        {VENUES.map((v) => {
          const here = v.id === venueNow.id;
          return (
            <div key={v.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${v.x}%`, top: `${v.y}%` }}>
              <div className={`mx-auto w-4 h-4 rounded-full border-2 ${here ? "bg-hot-pink border-paper animate-pulse" : "bg-ink border-paper/60"}`} />
              <div className={`font-display text-[11px] sm:text-xs whitespace-nowrap px-1 ${here ? "text-electric-yellow" : "text-paper/70"}`}>{v.name}</div>
              {here && <div className="font-display text-[10px] text-hot-pink">{player.toUpperCase()}</div>}
            </div>
          );
        })}
      </div>

      {!cleared && current && (
        <div className="font-display text-base text-center">
          NEXT: <span className="text-hot-pink">{current.opponent.toUpperCase()}</span> at <span className="text-electric-yellow">{venueNow.name}</span>
        </div>
      )}

      <div className="flex justify-center gap-4">
        {!cleared && (
          <button type="button" onClick={onFight} className="border-2 border-hot-pink bg-hot-pink text-ink px-6 py-2 font-display text-lg hover:bg-ink hover:text-hot-pink">
            {status === "lose" ? "RETRY" : "FIGHT"}
          </button>
        )}
        <button type="button" onClick={onQuit} className="border-2 border-paper/60 text-paper px-6 py-2 font-display text-lg hover:border-hot-pink hover:text-hot-pink">
          {cleared ? "BACK TO TITLE" : "QUIT TO TITLE"}
        </button>
      </div>
    </div>
  );
}
