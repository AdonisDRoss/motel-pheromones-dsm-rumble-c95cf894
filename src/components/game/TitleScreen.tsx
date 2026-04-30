import factionMP from "@/assets/factions/motel-pheromones.jpeg";
import factionLM from "@/assets/factions/lmnop.jpeg";

type Mode = "1v1" | "3v3";

interface TitleScreenProps {
  onStart: (mode: Mode) => void;
  onControls?: () => void;
}

export function TitleScreen({ onStart, onControls }: TitleScreenProps) {
  return (
    <div
      className="
        relative w-full max-w-[1024px] mx-auto bg-night text-paper overflow-hidden flex flex-col items-center justify-center
        aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
        [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:w-screen [@media(pointer:coarse)]:max-w-none
        [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
        [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
      "
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {/* Faction art collage in the background */}
      <div className="absolute inset-0 grid grid-cols-2 opacity-40">
        <img src={factionMP} alt="" className="w-full h-full object-cover" />
        <img src={factionLM} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-night/40 via-transparent to-night" />

      <div
        className="relative text-center px-6 py-6 [@media(pointer:coarse)]:py-2"
        style={{
          paddingLeft: "calc(env(safe-area-inset-left) + 1.5rem)",
          paddingRight: "calc(env(safe-area-inset-right) + 1.5rem)",
        }}
      >
        <h1 className="font-display leading-none text-4xl sm:text-6xl md:text-8xl landscape:[@media(pointer:coarse)]:text-3xl">
          <span className="text-hot-pink">MOTEL</span>{" "}
          <span className="text-paper">PHEROMONES</span>
        </h1>
        <h2 className="font-display text-electric-yellow text-5xl sm:text-7xl md:text-9xl mt-2 landscape:[@media(pointer:coarse)]:text-4xl landscape:[@media(pointer:coarse)]:mt-1 [text-shadow:_4px_4px_0_hsl(var(--ink))]">
          RUMBLE
        </h2>
        <p className="font-punk text-xs sm:text-sm md:text-base mt-3 text-paper/80 landscape:[@media(pointer:coarse)]:hidden">
          Tag-team brawler · Lefty's Block
        </p>

        <div className="mt-4 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 landscape:[@media(pointer:coarse)]:mt-2 landscape:[@media(pointer:coarse)]:gap-2">
          <button
            type="button"
            onClick={() => onStart("3v3")}
            className="font-display text-xl sm:text-3xl md:text-4xl bg-electric-yellow text-ink border-4 border-ink rounded px-6 sm:px-8 py-2 sm:py-3 shadow-[6px_6px_0_hsl(var(--hot-pink))] hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0_hsl(var(--hot-pink))] transition-transform"
          >
            3v3 RUMBLE
          </button>
          <button
            type="button"
            onClick={() => onStart("1v1")}
            className="font-display text-xl sm:text-3xl md:text-4xl bg-hot-pink text-paper border-4 border-ink rounded px-6 sm:px-8 py-2 sm:py-3 shadow-[6px_6px_0_hsl(var(--electric-yellow))] hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0_hsl(var(--electric-yellow))] transition-transform"
          >
            1v1 DUEL
          </button>
        </div>

        {onControls && (
          <div className="mt-3">
            <button
              type="button"
              onClick={onControls}
              className="font-display text-base sm:text-lg text-paper border-2 border-paper/60 rounded px-4 py-1 hover:bg-paper hover:text-ink transition-colors"
            >
              CONTROLS
            </button>
          </div>
        )}

        <p className="font-punk text-xs mt-4 sm:mt-6 text-paper/60 [@media(pointer:coarse)]:hidden">
          Pick your crews → mash buttons → win the block.
        </p>
      </div>
    </div>
  );
}