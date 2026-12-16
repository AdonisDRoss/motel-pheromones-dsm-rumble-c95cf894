import { LEFTYS_STAGE } from "./Stage_02_LeftysRooftop";
import { LMNOP_STAGE } from "./Stage_03_Lmnop";
import { COOP_STAGE } from "./Stage_04_ChickenCoop";
import { ARENA_STAGE } from "./Stage_05_Arena";
import { BRIDGE_STAGE } from "./Stage_06_Bridge";
import { BASEMENT_STAGE } from "./Stage_07_Basement";
import { DOJO_STAGE } from "./Stage_08_Dojo";
import { CRESTWOOD_STAGE } from "./Stage_09_Crestwood";
import { INDOOR_BAR_STAGE } from "./Stage_11_IndoorBar";
import { PAWN_SHOP_STAGE } from "./Stage_12_PawnShop";
import { SKYWALK_STAGE } from "./Stage_15_Skywalk";
import { TRAIN_STAGE } from "./Stage_16_TrainDowntown";
import { CUM_AND_STAY_STAGE } from "./Stage_17_CumAndStay";
import { RIVERBOAT_STAGE } from "./Stage_18_Riverboat";
import { BOGGS_STAGE } from "./Stage_20_Boggs";
import { STADIUM_STAGE } from "./Stage_21_Stadium";
import stadiumThumb from "../../assets/stages/stadium-thumb.jpg";
import boggsThumb from "../../assets/stages/boggs-thumb.jpg";
import cumAndStayThumb from "../../assets/stages/cum-and-stay-thumb.jpg";
import trainThumb from "../../assets/stages/train-thumb.jpg";
import riverboatThumb from "../../assets/stages/riverboat-thumb.jpg";
import indoorBarThumb from "../../assets/stages/indoor-bar-thumb.jpg";
import pawnShopThumb from "../../assets/stages/pawn-shop-thumb.jpg";
import skywalkThumb from "../../assets/stages/skywalk-thumb.jpg";
import crestwoodThumb from "../../assets/stages/crestwood-thumb.jpg";
import dojoThumb from "../../assets/stages/dojo-thumb.jpg";
import basementThumb from "../../assets/stages/basement-thumb.jpg";
import arenaThumb from "../../assets/stages/arena-thumb.jpg";
import bridgeThumb from "../../assets/stages/bridge-thumb.jpg";
import coopThumb from "../../assets/stages/coop-thumb.jpg";
import { setStage } from "./current";
import leftysThumb from "../../assets/stages/leftys-thumb.jpg";
import { ROOFTOP_STAGE } from "./Stage_19_Rooftop";
import rooftopThumb from "../../assets/stages/rooftop-thumb.jpg";
import lmnopThumb from "../../assets/stages/lmnop-thumb.jpg";

export const STAGES = [
  { ...LEFTYS_STAGE, thumb: leftysThumb, blurb: "Out front of Lefty's Live Music. Falling sign, steam vent, live wire." },
  { ...ROOFTOP_STAGE, thumb: rooftopThumb, blurb: "The roof above downtown. An AC blower launches you into the air, and a live wire lies across the deck." },
  { ...LMNOP_STAGE, thumb: lmnopThumb, blurb: "DIY warehouse venue + print shop. Watch the carousel press and the flash dryer." },
  { ...CUM_AND_STAY_STAGE, thumb: cumAndStayThumb, blurb: "Gas station forecourt at night, the lot in front of the store wide open. Every 40 seconds the pump guy drops his cigarette and a fireball rolls across the lot." },
  { ...COOP_STAGE, thumb: coopThumb, blurb: "Skate shed punk venue. Look out for the skater dropping in off the half pipe." },
  { ...ARENA_STAGE, thumb: arenaThumb, blurb: "Boxing gym ring. Start in the ring; get knocked off the ropes and you drop to the gym floor." },
  { ...BRIDGE_STAGE, thumb: bridgeThumb, blurb: "Rider Way Bridge over the river. Watch the cyclist come across the deck, and don't go over the rail." },
  { ...BASEMENT_STAGE, thumb: basementThumb, blurb: "Basement house party. Watch the bonfire flare up on the backyard deck, and the live PA cable on the floor." },
  { ...DOJO_STAGE, thumb: dojoThumb, blurb: "Quiet training hall: tatami floor, shoji screens and a garden view. No hazards." },
  { ...CRESTWOOD_STAGE, thumb: crestwoodThumb, blurb: "Crestwood Studios recording room: drum kit, mixing desk and the EXIT door on the left wall." },
  { ...INDOOR_BAR_STAGE, thumb: indoorBarThumb, blurb: "Lefty's inside: the bar with its stools and jukebox. The bartender throws bottles from behind the counter, two at a time. Junk comes down off the shelf when someone gets knocked around the stools." },
  { ...PAWN_SHOP_STAGE, thumb: pawnShopThumb, blurb: "The pawn shop: Stan behind the sales counter, guitars and TVs on the walls. The fridge door swings out. Knock someone up into the ceiling and they break through the floor into the apartment above, where sludge drips from the beams." },
  { ...SKYWALK_STAGE, thumb: skywalkThumb, blurb: "Des Moines skywalk at dusk, the city lit up through the glass. Jackson's stage. Watch the vending machine and the sparking ceiling wire." },
  { ...TRAIN_STAGE, thumb: trainThumb, blurb: "On the roof of a train running through downtown Des Moines, over a river, from dusk into the night. Neon warning signs rise above the roof every few screens: don't jump as one comes up. Mind the gaps between the cars. A storm rolls in about a minute into each round." },
  { ...STADIUM_STAGE, thumb: stadiumThumb, blurb: "Don Yeti's stadium: a sold-out arena and a wall of pyro. Three fire jets in the floor sputter, then blast a column of flame, one at a time. Keep moving." },
  { ...BOGGS_STAGE, thumb: boggsThumb, blurb: "The Tavern: the back room with the band on the little stage. Watch the mosh pit in front of the stage: touch a fan and you drop to a knee while the pit keeps going round." },
  { ...RIVERBOAT_STAGE, thumb: riverboatThumb, blurb:"A steamboat deck on the Des Moines River at night, under the downtown skyline. The paddle wheel at the right edge never stops and gives no warning: stay off the deck in front of it, or a paddle will knock you toward the middle." },
];

export function selectStage(id) {
  const def = STAGES.find((s) => s.id === id) ?? STAGES[0];
  setStage(def);
  return def;
}

selectStage("leftys");
