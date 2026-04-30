import { FighterId } from "../types";

// Per-anim metadata. Sheets are horizontal strips: cell = (sheetW/frames) x sheetH.
// `dur` is frames-per-cell at 60fps tick.
export interface AnimDef {
  url: string;
  frames: number;
  dur: number;
  loop: boolean;
}

// Canonical animation keys — match the Lefty's Block sprite-sheet template
// (20 rows, 128×128 cells, anchor bottom-center, face-right).
export type AnimKey =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "jumpStart"      // pre-jump windup / takeoff (vy < 0, just left ground)
  | "jumpAir"        // airborne loop (apex / falling without attack)
  | "jumpLand"       // landing recovery (just touched ground from a jump)
  | "jumpKick"       // airborne kick
  | "jumpAttack"     // airborne light/heavy attack
  | "crouch"
  | "crouchEnter"
  | "crouchIdle"
  | "crouchExit"
  | "lightAttack"
  | "lightAttack2"   // 2nd hit of light combo
  | "lightAttack3"   // 3rd hit of light combo
  | "heavyAttack"
  | "kick"
  | "sweep"          // crouching kick (down + kick)
  | "block"          // back+grab held
  | "dash"           // forward dash
  | "hitLight"       // light flinch (alias for "hurt", plays on jab hits)
  | "hitHeavy"       // big stagger (heavy/kick hits)
  | "knockdown"      // KO'd / falling after a fatal hit
  | "getUp"          // post-tag-in invuln window
  | "tagIn"          // rush-in entry
  | "tagOut"         // exit when swapped out
  | "tauntB"         // alt taunt
  | "special1"   // Power Chord Slash slot
  | "special2"   // Mic Scream slot
  | "special3"   // Stage Dive slot
  | "encoreDash"
  | "encoreFollowup"
  | "hurt"
  | "down"
  | "taunt"
  | "victory";

// Default frame counts, mirrored from the template rows.
export const ANIM_FRAME_COUNT: Record<AnimKey, number> = {
  idle: 4, walk: 6, run: 6, jump: 3,
  jumpStart: 2, jumpAir: 2, jumpLand: 2, jumpKick: 2, jumpAttack: 3,
  crouch: 2, crouchEnter: 2, crouchIdle: 2, crouchExit: 2,
  lightAttack: 3, heavyAttack: 3, kick: 3,
  lightAttack2: 4, lightAttack3: 4, sweep: 3, block: 2, dash: 3,
  hitLight: 2, hitHeavy: 3, knockdown: 3, getUp: 3, tagIn: 3, tagOut: 3, tauntB: 2,
  special1: 10, special2: 10, special3: 10,
  encoreDash: 10, encoreFollowup: 10,
  hurt: 2, down: 2, taunt: 2, victory: 3,
};

export type FighterAnimSet = Partial<Record<AnimKey, AnimDef>>;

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
  // JT's full animation set is sliced from the 22-row mega-sheet at app
  // boot (see loadJtAnims) and merged into this object.
  JT: {},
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

// ---------------------------------------------------------------------------
// Custom fighter runtime registry
// Imported fighters live here at runtime. They are NOT part of the FighterId
// union (TS-side), but the engine reads CARD_ART / FIGHTER_ANIMS by string
// at runtime, so registering a new id here makes them fully playable.
// ---------------------------------------------------------------------------
const cardArtMutable = CARD_ART as Record<string, string>;
const animsMutable = FIGHTER_ANIMS as Record<string, FighterAnimSet>;

export interface CustomFighterMeta {
  id: string;
  name: string;
  faction?: string;
  bio?: string;
  playstyle?: string;
  weapon?: string;
  power: number;
  speed: number;
  defense: number;
  range: number;
  meterGain: number;
}

const customMeta = new Map<string, CustomFighterMeta>();
const listeners = new Set<() => void>();

export function registerCustomFighter(opts: {
  meta: CustomFighterMeta;
  cardArtUrl: string;
  anims: FighterAnimSet;
}) {
  cardArtMutable[opts.meta.id] = opts.cardArtUrl;
  animsMutable[opts.meta.id] = opts.anims;
  customMeta.set(opts.meta.id, opts.meta);
  listeners.forEach((l) => l());
}

export function unregisterCustomFighter(id: string) {
  delete cardArtMutable[id];
  delete animsMutable[id];
  customMeta.delete(id);
  listeners.forEach((l) => l());
}

export function listCustomFighters(): CustomFighterMeta[] {
  return Array.from(customMeta.values());
}

export function isCustomFighter(id: string): boolean {
  return customMeta.has(id);
}

export function onCustomFightersChange(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}