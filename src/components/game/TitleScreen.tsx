import factionMP from "@/assets/factions/motel-pheromones.jpeg";
import factionLM from "@/assets/factions/lmnop.jpeg";

interface TitleScreenProps {
  onStart: () => void;
}

export function TitleScreen({ onStart }: TitleScreenProps) {
  return (
    <div className="relative w-full max-w-[1024px] mx-auto aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl bg-night text-paper overflow-hidden flex flex-col items-center justify-center">
      {/* Faction art collage in the background */}
      <div className="absolute inset-0 grid grid-cols-2 opacity-40">
        <img src={factionMP} alt="" className="w-full h-full object-cover" />
        <img src={factionLM} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-night/40 via-transparent to-night" />

      <div className="relative text-center px-6">
        <h1 className="font-display leading-none text-6xl md:text-8xl">
          <span className="text-hot-pink">MOTEL</span>{" "}
          <span className="text-paper">PHEROMONES</span>
        </h1>
        <h2 className="font-display text-electric-yellow text-7xl md:text-9xl mt-2 [text-shadow:_4px_4px_0_hsl(var(--ink))]">
          RUMBLE
        </h2>
        <p className="font-punk text-sm md:text-base mt-4 text-paper/80">
          3v3 tag-team brawler · Lefty's Block
        </p>

        <button
          type="button"
          onClick={onStart}
          className="mt-8 font-display text-3xl md:text-4xl bg-electric-yellow text-ink border-4 border-ink rounded px-8 py-3 shadow-[6px_6px_0_hsl(var(--hot-pink))] hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0_hsl(var(--hot-pink))] transition-transform"
        >
          PRESS START
        </button>

        <p className="font-punk text-xs mt-6 text-paper/60">
          Pick your crews → mash buttons → win the block.
        </p>
      </div>
    </div>
  );
}