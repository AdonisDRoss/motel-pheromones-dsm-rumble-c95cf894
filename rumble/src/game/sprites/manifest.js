import jtCard from "../../assets/cards/jt-card.jpg";
import donnyCard from "../../assets/cards/donny-card.jpg";
import hewCard from "../../assets/cards/hew-card.jpg";
import dummyCard from "../../assets/cards/dummy-card.jpg";
import birdCard from "../../assets/cards/bird-card.jpg";
import amberCard from "../../assets/cards/amber-card.jpg";
import stanCard from "../../assets/cards/stanlee-card.jpg";
import jacksonCard from "../../assets/cards/jackson-card.jpg";
import gregCard from "../../assets/cards/greg-card.jpg";
import johnnyCard from "../../assets/cards/johnny-card.jpg";
import factionMP from "../../assets/factions/motel-pheromones.jpg";
import factionLM from "../../assets/factions/lmnop.jpg";

export const CARD_ART = { JT: jtCard, Donny: donnyCard, Hew: hewCard, Jackson: jacksonCard, Greg: gregCard, Johnny: johnnyCard, Dummy: dummyCard, Bird: birdCard, Amber: amberCard, "Stan Lee": stanCard };

export const FIGHTER_ANIMS = { JT: {}, Donny: {}, Hew: {}, Jackson: {}, Greg: {}, Johnny: {}, Bird: {}, Amber: {}, "Stan Lee": {} };

export const TEAM_FACTIONS = { P1: { name: "MOTEL PHEROMONES", art: factionMP }, P2: { name: "LMNOP", art: factionLM } };

const customMeta = /* @__PURE__ */ new Map();

const listeners = /* @__PURE__ */ new Set();

export function listCustomFighters() {
  return Array.from(customMeta.values());
}

export function isCustomFighter(id) {
  return customMeta.has(id);
}

export function onCustomFightersChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
