import { GameCanvas } from "@/components/game/GameCanvas";

const Index = () => {
  return (
    <main className="min-h-screen bg-paper text-ink flex flex-col items-center justify-start py-6 px-4">
      <header className="w-full max-w-[1024px] mb-4 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-4xl md:text-6xl leading-none">
            <span className="text-hot-pink">MOTEL</span>{" "}
            <span className="text-ink">PHEROMONES</span>{" "}
            <span className="text-electric-yellow text-stroke-ink">RUMBLE</span>
          </h1>
          <p className="font-punk text-sm md:text-base text-ink/70 mt-1">
            Session 1 — Movement &amp; Attacks · Stage: Lefty's Block
          </p>
        </div>
        <div className="font-punk text-xs md:text-sm bg-ink text-paper px-3 py-2 rounded">
          Click the canvas, then mash buttons.
        </div>
      </header>

      <GameCanvas />

      <section className="w-full max-w-[1024px] mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 font-punk text-sm">
        <div className="border-2 border-ink rounded p-3 bg-electric-yellow/30">
          <div className="font-display text-xl text-hot-pink">PLAYER 1 — JT</div>
          <div>Move: <b>A / D</b> · Jump: <b>W</b> (double-jump in air) · Drop platform: <b>S</b> · Jab: <b>F</b></div>
        </div>
        <div className="border-2 border-ink rounded p-3 bg-hot-pink/20">
          <div className="font-display text-xl text-sky-blast">PLAYER 2 — BIRD</div>
          <div>Move: <b>← / →</b> · Jump: <b>↑</b> (double-jump in air) · Drop platform: <b>↓</b> · Jab: <b>J</b></div>
        </div>
      </section>

      <footer className="w-full max-w-[1024px] mt-3 text-center font-punk text-xs text-ink/60">
        Hew is the training dummy — slap him around. Knockback scales with damage %.
      </footer>
    </main>
  );
};

export default Index;
