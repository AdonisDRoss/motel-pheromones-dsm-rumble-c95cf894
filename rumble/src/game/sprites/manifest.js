import jtCard from "../../assets/cards/jt-card.jpg";
import donnyCard from "../../assets/cards/donny-card.jpg";
import hewCard from "../../assets/cards/hew-card.jpg";
import dummyCard from "../../assets/cards/dummy-card.jpg";
import zachCard from "../../assets/cards/zach-card.jpg";
import philCard from "../../assets/cards/phil-card.jpg";
import jedCard from "../../assets/cards/jed-card.jpg";
import trentCard from "../../assets/cards/trent-card.jpg";
import samCard from "../../assets/cards/sam-card.jpg";
import donYetiCard from "../../assets/cards/don-yeti-card.jpg";
import buddyCard from "../../assets/cards/buddy-harley-card.jpg";
import birdCard from "../../assets/cards/bird-card.jpg";
import amberCard from "../../assets/cards/amber-card.jpg";
import stanCard from "../../assets/cards/stanlee-card.jpg";
import jacksonCard from "../../assets/cards/jackson-card.jpg";
import gregCard from "../../assets/cards/greg-card.jpg";
import johnnyCard from "../../assets/cards/johnny-card.jpg";
import halvorsenCard from "../../assets/cards/halvorsen-card.jpg";
import ninjaCard from "../../assets/cards/ninja-card.jpg";
import jtFace from "../../assets/portraits/jt.jpg";
import donnyFace from "../../assets/portraits/donny.jpg";
import hewFace from "../../assets/portraits/hew.jpg";
import jacksonFace from "../../assets/portraits/jackson.jpg";
import gregFace from "../../assets/portraits/greg.jpg";
import johnnyFace from "../../assets/portraits/johnny.jpg";
import zachFace from "../../assets/portraits/zach.jpg";
import amberFace from "../../assets/portraits/amber.jpg";
import stanFace from "../../assets/portraits/stan.jpg";
import birdFace from "../../assets/portraits/bird.jpg";
import dummyFace from "../../assets/portraits/dummy.jpg";
import buddyFace from "../../assets/portraits/buddy.jpg";
import halvorsenFace from "../../assets/portraits/halvorsen.jpg";
import ninjaFace from "../../assets/portraits/ninja.jpg";
import whiteNinjaFace from "../../assets/portraits/white-ninja.jpg";
import jedFace from "../../assets/portraits/jed.jpg";
import trentFace from "../../assets/portraits/trent.jpg";
import samFace from "../../assets/portraits/sam.jpg";
import donYetiFace from "../../assets/portraits/don-yeti.jpg";
import ronnyFace from "../../assets/portraits/ronny.jpg";
import ronnyCard from "../../assets/cards/ronny-card.jpg";
import factionMP from "../../assets/factions/motel-pheromones.jpg";
import factionLM from "../../assets/factions/lmnop.jpg";

export const CARD_ART = { Ronny: ronnyCard, JT: jtCard, Donny: donnyCard, Hew: hewCard, Jackson: jacksonCard, Greg: gregCard, Johnny: johnnyCard, Dummy: dummyCard, Zach: zachCard, Phil: philCard, "J.E.D.": jedCard, Trent: trentCard, Sam: samCard, "Buddy Harley": buddyCard, "Don Yeti": donYetiCard, Bird: birdCard, Amber: amberCard, "Stan Lee": stanCard, Halvorsen: halvorsenCard, Ninja: ninjaCard };

// square face crops from the cards, drawn next to the health bars
export const PORTRAIT_ART = { Ronny: ronnyFace, "White Ninja": whiteNinjaFace, "J.E.D.": jedFace, Phil: philCard, Trent: trentFace, Sam: samFace, "Don Yeti": donYetiFace, JT: jtFace,Donny: donnyFace, Hew: hewFace, Jackson: jacksonFace, Greg: gregFace, Johnny: johnnyFace, Amber: amberFace, "Stan Lee": stanFace, Bird: birdFace, Dummy: dummyFace, Zach: zachFace, "Buddy Harley": buddyFace, Halvorsen: halvorsenFace, Ninja: ninjaFace };

export const FIGHTER_ANIMS = { JT: {}, Donny: {}, Hew: {}, Jackson: {}, Greg: {}, Johnny: {}, Bird: {}, Amber: {}, "Stan Lee": {}, Zach: {} };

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
