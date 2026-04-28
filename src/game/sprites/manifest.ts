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

import donnyIdle from "@/assets/sprites/donny/idle.png";
import hewIdle from "@/assets/sprites/hew/idle.png";
import birdIdle from "@/assets/sprites/bird/idle.png";
import amberIdle from "@/assets/sprites/amber/idle.png";
import stanIdle from "@/assets/sprites/stanlee/idle.png";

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

// Single-frame placeholder anims for fighters without strip art yet —
// we just use the idle splash as a 1-frame "strip".
const single = (url: string): AnimDef => ({ url, frames: 1, dur: 60, loop: true });

export const FIGHTER_ANIMS: Record<FighterId, FighterAnimSet> = {
  JT: {
    idle: { url: jtIdle, frames: 4, dur: 10, loop: true },
    walk: { url: jtWalk, frames: 6, dur: 6, loop: true },
    jump: { url: jtJump, frames: 3, dur: 8, loop: false },
    hurt: { url: jtHurt, frames: 2, dur: 6, loop: false },
  },
  Donny: { idle: single(donnyIdle) },
  Hew: { idle: single(hewIdle) },
  Bird: { idle: single(birdIdle) },
  Amber: { idle: single(amberIdle) },
  "Stan Lee": { idle: single(stanIdle) },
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