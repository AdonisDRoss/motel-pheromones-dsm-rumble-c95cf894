import { Link, useParams } from "react-router-dom";
import { FIGHTERS } from "@/game/characters/data";
import { FighterCard } from "@/components/characters/FighterCard";
import { MovesList } from "@/components/characters/MovesList";
import { Button } from "@/components/ui/button";

export default function CharacterDetail() {
  const { id } = useParams<{ id: string }>();
  // Match case-insensitively
  const fighter = Object.values(FIGHTERS).find(
    (f) => f.id.toLowerCase() === (id ?? "").toLowerCase(),
  );

  if (!fighter) {
    return (
      <div className="min-h-screen bg-[hsl(var(--night))] text-white p-6">
        <div className="max-w-3xl mx-auto">
          <p>Fighter not found.</p>
          <Link to="/characters">
            <Button variant="secondary" className="mt-4">Back to roster</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--night))] text-[hsl(var(--paper))] p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/characters">
            <Button variant="secondary" size="sm">← Roster</Button>
          </Link>
          <Link to="/">
            <Button size="sm" style={{ background: `hsl(${fighter.theme.primary})` }}>
              Play as {fighter.name}
            </Button>
          </Link>
        </div>

        <FighterCard fighter={fighter} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className="rounded-xl border-2 p-5 bg-black/40"
            style={{ borderColor: `hsl(${fighter.theme.secondary} / 0.5)` }}
          >
            <div
              className="text-xs font-black tracking-[0.2em] uppercase mb-3"
              style={{ color: `hsl(${fighter.theme.secondary})` }}
            >
              Bio
            </div>
            <p className="text-sm text-white/85 leading-relaxed">{fighter.bio}</p>
          </div>

          <div
            className="rounded-xl border-2 p-5 bg-black/40"
            style={{ borderColor: `hsl(${fighter.theme.primary} / 0.5)` }}
          >
            <MovesList fighter={fighter} />
          </div>
        </div>
      </div>
    </div>
  );
}