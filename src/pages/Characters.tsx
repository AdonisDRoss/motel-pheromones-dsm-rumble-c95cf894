import { Link } from "react-router-dom";
import { listFighters } from "@/game/characters/data";
import { FighterCard } from "@/components/characters/FighterCard";

export default function Characters() {
  const fighters = listFighters();
  return (
    <div className="min-h-screen bg-[hsl(var(--night))] text-[hsl(var(--paper))] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="border-b-2 border-[hsl(var(--hot-pink))] pb-4">
          <h1 className="text-4xl font-black tracking-tight">
            <span className="text-[hsl(var(--hot-pink))]">LEFTY'S BLOCK</span>{" "}
            <span className="text-[hsl(var(--electric-yellow))]">ROSTER</span>
          </h1>
          <p className="text-sm text-white/60 mt-1">
            Fighters of Lefty's Block. Click any card for full moveset.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {fighters.map((f) => (
            <Link key={f.id} to={`/characters/${f.id.toLowerCase()}`}>
              <FighterCard fighter={f} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}