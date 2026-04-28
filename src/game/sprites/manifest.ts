import { FighterId } from "../types";

// Per-anim metadata. Sheets are horizontal strips: cell = (sheetW/frames) x sheetH.
// `dur` is frames-per-cell at 60fps tick.
export interface AnimDef {
  url: string;
  frames: number;
  dur: number;
  loop: boolean;
}

export type AnimKey = "idle" | "walk" | "jump" | "hurt";

export type FighterAnimSet = Partial<Record<AnimKey, AnimDef>>;

// Vite resolves these to hashed asset URLs at build time.
import jtIdle from "@/assets/sprites/jt/idle.png";
import jtWalk from "@/assets/sprites/jt/walk.png";
import jtJump from "@/assets/sprites/jt/jump.png";
import jtHurt from "@/assets/sprites/jt/hurt.png";

// Card art (used for select screen + hurt/jump fallbacks)
import jtCard from "@/assets/sprites/jt-card.png";
import donnyCard from "@/assets/sprites/donny-card.png";
import hewCard from "@/assets/sprites/hew-card.png";
import birdCard from "@/assets/sprites/bird-card.png";
import amberCard from "@/assets/sprites/amber-card.png";
import stanCard from "@/assets/sprites/stanlee-card.png";

export const CARD_ART: Record<FighterId, string> = {
  JT: jtCard,
  Donny: donnyCard,
  Hew: hewCard,
  Bird: birdCard,
  Amber: amberCard,
  "Stan Lee": stanCard,
};

// Only fighters with VERIFIED, properly-segmented sprite strips are listed here.
// Anyone missing falls back to the capsule renderer — never to mismatched/wrong art.
// JT: hand-authored 4/6/3/2 frame strips at 2064x512 / 2064x512 / 1584x672 / 1376x768.
// Donny/Hew/Bird/Amber/Stan Lee: no validated strip sheet yet → capsule fallback.
export const FIGHTER_ANIMS: Record<FighterId, FighterAnimSet> = {
  JT: {
    idle: { url: jtIdle, frames: 4, dur: 10, loop: true },
    walk: { url: jtWalk, frames: 6, dur: 6, loop: true },
    jump: { url: jtJump, frames: 3, dur: 8, loop: false },
    hurt: { url: jtHurt, frames: 2, dur: 6, loop: false },
  },
  Donny: {},
  Hew: {},
  Bird: {},
  Amber: {},
  "Stan Lee": {},
};

// Stage + faction art
import leftysBg from "@/assets/stage/leftys-block-canvas.png";
import factionMP from "@/assets/factions/motel-pheromones.jpeg";
import factionLM from "@/assets/factions/lmnop.jpeg";

export const STAGE_ART = { leftys: leftysBg };
export const FACTION_ART = { motelPheromones: factionMP, lmnop: factionLM };

export const TEAM_FACTIONS: Record<"P1" | "P2", { name: string; art: string }> = {
  P1: { name: "MOTEL PHEROMONES", art: factionMP },
  P2: { name: "LMNOP", art: factionLM },
};