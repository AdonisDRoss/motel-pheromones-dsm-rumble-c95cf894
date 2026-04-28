import { SceneController } from "@/components/game/SceneController";
import { useEffect, useState } from "react";

const Index = () => {
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const check = () => {
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(coarse && portrait);
    };
    check();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", check);
    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", check);
    };
  }, []);

  if (isPortrait) {
    return (
      <main className="fixed inset-0 bg-night text-paper flex flex-col items-center justify-center text-center p-6">
        <div className="font-display text-5xl text-electric-yellow text-stroke-ink mb-4 animate-pulse">
          ROTATE PHONE
        </div>
        <div className="font-punk text-base text-paper/80 max-w-xs">
          Motel Pheromones Rumble plays in landscape. Turn your phone sideways to start the brawl.
        </div>
        <div className="mt-6 text-6xl">📱↻</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper text-ink flex flex-col items-center justify-start py-6 px-4 [@media(pointer:coarse)]:p-0 [@media(pointer:coarse)]:bg-night">
      {/* Desktop header — hidden on touch devices to maximize play area */}
      <header className="w-full max-w-[1024px] mb-4 flex items-end justify-between gap-4 flex-wrap [@media(pointer:coarse)]:hidden">
        <div>
          <h1 className="font-display text-4xl md:text-6xl leading-none">
            <span className="text-hot-pink">MOTEL</span>{" "}
            <span className="text-ink">PHEROMONES</span>{" "}
            <span className="text-electric-yellow text-stroke-ink">RUMBLE</span>
          </h1>
          <p className="font-punk text-sm md:text-base text-ink/70 mt-1">
            Session 4 — Supers &amp; Combo Blow · Stage: Lefty's Block
          </p>
        </div>
        <div className="font-punk text-xs md:text-sm bg-ink text-paper px-3 py-2 rounded">
          Click the canvas, then mash buttons.
        </div>
      </header>

      {/* Mobile: full viewport, canvas fills landscape area */}
      <div className="w-full [@media(pointer:coarse)]:fixed [@media(pointer:coarse)]:inset-0 [@media(pointer:coarse)]:flex [@media(pointer:coarse)]:items-center [@media(pointer:coarse)]:justify-center">
        <SceneController />
      </div>

      <section className="w-full max-w-[1024px] mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 font-punk text-sm [@media(pointer:coarse)]:hidden">
        <div className="border-2 border-ink rounded p-3 bg-electric-yellow/30">
          <div className="font-display text-xl text-hot-pink">PLAYER 1 — JT / HEW / DONNY</div>
          <div>Move <b>A/D</b> · Jump <b>W</b> · Drop <b>S</b> · Jab <b>F</b> · Tag <b>H</b> · Super <b>G</b></div>
        </div>
        <div className="border-2 border-ink rounded p-3 bg-hot-pink/20">
          <div className="font-display text-xl text-sky-blast">PLAYER 2 — BIRD / AMBER / STAN LEE</div>
          <div>Move <b>←/→</b> · Jump <b>↑</b> · Drop <b>↓</b> · Jab <b>J</b> · Tag <b>L</b> · Super <b>K</b></div>
        </div>
      </section>

      <footer className="w-full max-w-[1024px] mt-3 text-center font-punk text-xs text-ink/60 [@media(pointer:coarse)]:hidden">
        3v3 tag team. Benched fighters slowly heal. KO all 3 to win the round.
      </footer>
    </main>
  );
};

export default Index;
