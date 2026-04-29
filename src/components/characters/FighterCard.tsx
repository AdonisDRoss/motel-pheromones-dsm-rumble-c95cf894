import { useState } from "react";
import type { FighterCardData } from "@/game/characters/data";
import { AnimatedSprite } from "./AnimatedSprite";
import { cn } from "@/lib/utils";

interface Props {
  fighter: FighterCardData;
  variant?: "select" | "versus" | "compact";
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Reusable fighter card. Same component drives roster, versus, story intros,
 * and pause-menu moves list (via `variant`).
 */
export function FighterCard({
  fighter,
  variant = "select",
  selected,
  onClick,
  className,
}: Props) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const t = fighter.theme;

  if (variant === "compact") {
    return (
      <button
        onClick={onClick}
        className={cn(
          "group relative overflow-hidden rounded-lg border-2 transition-all",
          "bg-black/60 backdrop-blur",
          selected ? "scale-105" : "hover:scale-[1.03]",
          className,
        )}
        style={{
          borderColor: selected
            ? `hsl(${t.accent})`
            : `hsl(${t.primary} / 0.5)`,
          boxShadow: selected ? `0 0 24px hsl(${t.accent} / 0.6)` : undefined,
        }}
      >
        <img
          src={fighter.portrait}
          alt={fighter.name}
          className="w-full aspect-square object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-2">
          <div className="text-xs font-black tracking-wide text-white">
            {fighter.name}
          </div>
        </div>
      </button>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative overflow-hidden rounded-2xl border-4 bg-[hsl(var(--night))] text-[hsl(var(--paper))]",
        "shadow-2xl",
        onClick && "cursor-pointer hover-scale",
        className,
      )}
      style={{
        borderColor: `hsl(${t.primary})`,
        boxShadow: `0 20px 60px -10px hsl(${t.primary} / 0.5)`,
      }}
    >
      {/* Atmospheric portrait background */}
      <div className="relative">
        {!portraitFailed ? (
          <img
            src={fighter.portrait}
            alt={fighter.name}
            onError={() => setPortraitFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-40 blur-sm scale-110"
          />
        ) : null}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 30% 40%, hsl(${t.primary} / 0.45), transparent 60%), linear-gradient(135deg, hsl(${t.secondary} / 0.4), transparent)`,
          }}
        />

        <div className="relative grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 p-5">
          {/* Hero portrait + animated idle */}
          <div className="relative">
            <div
              className="relative aspect-[3/4] rounded-xl overflow-hidden border-2"
              style={{ borderColor: `hsl(${t.accent} / 0.6)` }}
            >
              {!portraitFailed ? (
                <img
                  src={fighter.portrait}
                  alt={fighter.name}
                  onError={() => setPortraitFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-6xl font-black"
                  style={{ background: `hsl(${t.primary} / 0.3)` }}
                >
                  {fighter.name[0]}
                </div>
              )}
              {/* Animated idle sprite — front-and-center bottom */}
              <div className="absolute inset-x-0 bottom-0 flex justify-center pointer-events-none">
                <AnimatedSprite
                  fighterId={fighter.id}
                  anim="idle"
                  size={140}
                />
              </div>
            </div>
          </div>

          {/* Right column: name, faction, stats, passive */}
          <div className="flex flex-col gap-3 min-w-0">
            <div>
              <div
                className="text-5xl font-black leading-none tracking-tight"
                style={{ color: `hsl(${t.primary})` }}
              >
                {fighter.name}
              </div>
              <div className="text-sm uppercase tracking-[0.2em] text-white/70 mt-1">
                {fighter.title}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Tag label="Faction" value={fighter.faction} color={t.secondary} />
              <Tag label="Power Up" value={fighter.powerUp} color={t.accent} />
              {fighter.weapon && (
                <Tag label="Weapon" value={fighter.weapon} color={t.primary} />
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-1.5 mt-1">
              <Stat label="POWER" value={fighter.stats.power} color={t.primary} />
              <Stat label="SPEED" value={fighter.stats.speed} color={t.accent} />
              <Stat label="DEFENSE" value={fighter.stats.defense} color={t.secondary} />
              <Stat label="TECHNIQUE" value={fighter.stats.technique} color={t.accent} />
              <Stat label="RANGE" value={fighter.stats.range} color={t.primary} />
            </div>

            {/* Passive */}
            <div
              className="rounded-lg border p-3 mt-1"
              style={{
                borderColor: `hsl(${t.secondary} / 0.5)`,
                background: `hsl(${t.secondary} / 0.12)`,
              }}
            >
              <div
                className="text-[10px] tracking-[0.2em] uppercase mb-1"
                style={{ color: `hsl(${t.secondary})` }}
              >
                Passive · {fighter.passive.name}
              </div>
              <div className="text-xs text-white/80">
                {fighter.passive.description}
              </div>
            </div>
          </div>
        </div>

        {/* Quote bar */}
        <div
          className="relative px-5 py-3 border-t-2 italic font-bold"
          style={{
            borderColor: `hsl(${t.accent})`,
            background: `linear-gradient(90deg, hsl(${t.primary} / 0.25), hsl(${t.secondary} / 0.25))`,
            color: `hsl(${t.accent})`,
          }}
        >
          "{fighter.quote}"
        </div>
      </div>
    </div>
  );
}

function Tag({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div
      className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border"
      style={{
        borderColor: `hsl(${color} / 0.5)`,
        background: `hsl(${color} / 0.15)`,
        color: `hsl(${color})`,
      }}
    >
      <span className="opacity-60 mr-1">{label}:</span>
      {value}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="text-[10px] tracking-widest text-white/60 w-20">{label}</div>
      <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${(value / 10) * 100}%`,
            background: `linear-gradient(90deg, hsl(${color}), hsl(${color} / 0.6))`,
            boxShadow: `0 0 8px hsl(${color} / 0.6)`,
          }}
        />
      </div>
      <div className="text-xs font-bold tabular-nums w-6 text-right" style={{ color: `hsl(${color})` }}>
        {value}
      </div>
    </div>
  );
}