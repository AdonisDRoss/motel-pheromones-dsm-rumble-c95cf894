// Victory scenes: the room an arcade winner ends up in, and who else is in it.
//
// Sizing: every room is drawn at its own proportions (the frame takes the room's aspect ratio, nothing is stretched),
// and every figure is sized from one rule so the people and the rooms agree. The camera sits at counter-top height, so
// the horizon is HORIZON percent down the room. A person whose feet are on line F (percent down the room) is
// PERSON_K * (F - HORIZON) percent of the room tall. Things further back have a larger F, so they draw smaller, the way
// they would in a real room. Change HORIZON or PERSON_K and every scene moves together.
import roomBirdNeon from "../assets/victory/room-bird-neon.webp";
import roomZachRain from "../assets/victory/room-zach-rain.webp";
import roomHewRoad from "../assets/victory/room-hew-road.webp";
import roomStanPawnshop from "../assets/victory/room-stan-pawnshop.webp";
import roomJtStudio from "../assets/victory/room-jt-studio.webp";
import roomDonnyBar from "../assets/victory/room-donny-bar.webp";
import roomJacksonHallway from "../assets/victory/room-jackson-hallway.webp";
import roomLmnop from "../assets/stages/lmnop-warehouse.jpg";
import carZach from "../assets/victory/car-zach.webp";
import pawnbrokerStan from "../assets/victory/pawnbroker-stan.webp";
import bartenderDonny from "../assets/victory/bartender-donny.webp";
import arSuitJackson from "../assets/victory/ar-suit-jackson.webp";
import arRedhairJackson from "../assets/victory/ar-redhair-jackson.webp";
import patronSuit from "../assets/stages/leftys-patron-suit.webp";
import patronRedpunk from "../assets/stages/leftys-patron-redpunk.webp";
import patronCamo from "../assets/stages/leftys-patron-camo.webp";

export const HORIZON = 50;
export const PERSON_K = 1.8;
export const personPct = (feet) => PERSON_K * (feet - HORIZON);

// where the winner and anyone standing beside them has their feet, and how tall that is (percent of the room)
export const STANDING_LINE = 86;
export const STANDING_HEIGHT = personPct(STANDING_LINE);

const COUNTER_TOP = 50; // the pawn counter's top edge: the pawnbroker is cut off here
const BROKER_FEET = 62; // he stands at the counter's base, behind it
const BAR_TOP = 52; // the bar's top edge: the bartender is cut off here
const BAR_FEET = 64; // she stands behind the bar's front
const HEAD_TO_WAIST = 0.44; // share of a standing person's height from the top of the head down to the waist
// strict perspective puts someone behind a counter at about a tenth of the room's height, too small to read on screen.
// Figures behind a counter are scaled up by this. Set it to 1 for strict perspective.
const BEHIND_SCALE = 2;

export const SIGN_TEXT = ["NOW LEAVING", "DES MOINES"];

// figure kinds: winner = the player's own victory pose (plays its strip); still = one image; cycle = a pixel strip
// (`frames` across, `fw` x `fh` each); sign = the highway sign. x is the centre, bottom is where the feet (or the cut) sit.
const SCENES = {
  JT: {
    title: "CRESTWOOD STUDIOS",
    room: { src: roomJtStudio, w: 1200, h: 675 },
    figures: [{ kind: "winner", x: 32 }],
  },
  Hew: {
    title: "OUT OF TOWN",
    room: { src: roomHewRoad, w: 1200, h: 675 },
    figures: [
      { kind: "winner", x: 30 },
      { kind: "sign", x: 78, bottom: 70, height: personPct(70) * 0.9 },
    ],
    // the send-off: Des Moines in the mirror, then the ride out. A silent 16:9 MP4 at docs/clips/hew-leave.mp4 (any
    // missing or broken file is skipped). It plays over the room after the still and stays on its last frame.
    clip: { src: "clips/hew-leave.mp4" },
  },
  Donny: {
    title: "THE BAR",
    room: { src: roomDonnyBar, w: 1200, h: 675 },
    figures: [
      { kind: "still", src: bartenderDonny, x: 56, bottom: BAR_TOP, height: personPct(BAR_FEET) * HEAD_TO_WAIST * BEHIND_SCALE },
      { kind: "winner", x: 28 },
    ],
  },
  Stan: {
    title: "THE PAWN SHOP",
    room: { src: roomStanPawnshop, w: 1200, h: 675 },
    figures: [
      { kind: "still", src: pawnbrokerStan, x: 52, bottom: COUNTER_TOP, height: personPct(BROKER_FEET) * HEAD_TO_WAIST * BEHIND_SCALE },
      { kind: "winner", x: 26 },
    ],
  },
  Jackson: {
    title: "INDY RECORDS",
    room: { src: roomJacksonHallway, w: 1200, h: 675 },
    figures: [
      { kind: "still", src: arSuitJackson, x: 20, bottom: STANDING_LINE, height: STANDING_HEIGHT, pixel: true },
      { kind: "winner", x: 50 },
      { kind: "still", src: arRedhairJackson, x: 80, bottom: STANDING_LINE, height: STANDING_HEIGHT, pixel: true },
    ],
  },
  Bird: {
    title: "NEON STREET",
    room: { src: roomBirdNeon, w: 1200, h: 515 },
    figures: [
      { kind: "cycle", src: patronSuit, frames: 4, fw: 104, fh: 97, x: 12, bottom: STANDING_LINE, height: STANDING_HEIGHT, pixel: true },
      { kind: "cycle", src: patronRedpunk, frames: 4, fw: 105, fh: 86, x: 76, bottom: STANDING_LINE, height: STANDING_HEIGHT, pixel: true },
      { kind: "cycle", src: patronCamo, frames: 4, fw: 107, fh: 96, x: 90, bottom: STANDING_LINE, height: STANDING_HEIGHT, pixel: true },
      { kind: "winner", x: 44 },
    ],
  },
  Zach: {
    title: "ROAD TRIP",
    room: { src: roomZachRain, w: 1200, h: 514 },
    figures: [
      // an SUV is about 0.9 of a person's height (1.6 m against 1.8 m)
      { kind: "still", src: carZach, x: 72, bottom: STANDING_LINE, height: STANDING_HEIGHT * 0.9 },
      { kind: "winner", x: 18 },
    ],
  },
  LMNOP: {
    title: "LMNOP",
    room: { src: roomLmnop, w: 1600, h: 600 },
    figures: [{ kind: "winner", x: 50 }],
  },
};

// which room each winner gets. Anyone without one of their own (Greg, Amber, Johnny, Dummy, the boss) ends up at LMNOP with the crew.
const ROOM_FOR = { JT: "JT", Hew: "Hew", Donny: "Donny", Jackson: "Jackson", Bird: "Bird", Zach: "Zach", "Stan Lee": "Stan" };

export function sceneFor(player) {
  return SCENES[ROOM_FOR[player] ?? "LMNOP"];
}
