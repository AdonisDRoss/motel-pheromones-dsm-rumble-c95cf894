// Victory scenes: the room an arcade winner ends up in, and who else is in it.
//
// Sizing: every room is drawn at its own proportions (the frame takes the room's aspect ratio, nothing is stretched),
// and every figure is sized from one rule so the people and the rooms agree. The camera sits at counter-top height, so
// the horizon is HORIZON percent down the room. A person whose feet are on line F (percent down the room) is
// PERSON_K * (F - HORIZON) percent of the room tall. Things further back have a larger F, so they draw smaller, the way
// they would in a real room. Change HORIZON or PERSON_K and every scene moves together.
import roomBirdCoop from "../assets/victory/room-bird-coop.webp";
import roomZachRain from "../assets/victory/room-zach-rain.webp";
import roomHewRoad from "../assets/victory/room-hew-road.webp";
import roomStanPawnshop from "../assets/victory/room-stan-pawnshop.webp";
import roomJtStudio from "../assets/victory/room-jt-studio.webp";
import roomDonnyBar from "../assets/victory/room-donny-bar.webp";
import roomHalvorsenOffice from "../assets/victory/room-halvorsen-office.webp";
import roomJacksonHallway from "../assets/victory/room-jackson-hallway.webp";
import roomBuddyDiner from "../assets/victory/room-buddy-diner.webp";
import roomJedVenue from "../assets/victory/room-jed-venue.webp";
import roomSamTavern from "../assets/victory/room-sam-tavern.webp";
import roomDonField from "../assets/victory/room-don-field.webp";
import roomTrentStudio from "../assets/victory/room-trent-studio.webp";
import roomLmnop from "../assets/stages/lmnop-warehouse.jpg";
import roomDojo from "../assets/stages/dojo-bg.webp";
import carZach from "../assets/victory/car-zach.webp";
import pawnbrokerStan from "../assets/victory/pawnbroker-stan.webp";
import bartenderDonny from "../assets/victory/bartender-donny.webp";
import arSuitJackson from "../assets/victory/ar-suit-jackson.webp";
import arRedhairJackson from "../assets/victory/ar-redhair-jackson.webp";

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
const BAR_SCALE = 1.6; // the bartender sits a little smaller than the pawnbroker's BEHIND_SCALE gives her
// Zach and Dummy draw at full body scale from 128 px art, so in the arena they come out about 14% bigger than the rest of the
// roster (the others work out to 0.84 to 0.90 of them). Their scenes bring them down to that fighter size.
const FIGHTER_SIZE = 0.88;
const ZACH_SCALE = 0.75 * FIGHTER_SIZE; // Zach stands at 75% of a standing winner, at his fighter size; the car is scaled with him (see below)
const CAR_HEIGHT = 0.9; // an SUV is about 0.9 of a person's height (1.6 m against 1.8 m)
const FLOOR_LINE = 95; // the LMNOP crew stand on the warehouse floor in front of the stage, not on the stage
const DOJO_FEET = 74; // Dummy stands alone on the tatami, a little in front of the far edge of the floor
const CREW = ["Greg", "Amber", "Johnny"]; // the LMNOP crew: all three are in the LMNOP scene whoever wins
const OUTSIDE_SCALE = 0.6; // an LMNOP winner who is not in the crew (a fighter with no room of their own) stands at 60% of a crew member's height

export const SIGN_TEXT = ["NOW LEAVING", "DES MOINES"];

// figure kinds: winner = the player's own victory pose (plays its strip, `scale` shrinks it); member = a named fighter's
// victory pose at its own feet line (the LMNOP crew); still = one image; cycle = a pixel strip (`frames` across, `fw` x
// `fh` each); sign = the highway sign. x is the centre, bottom is where the feet (or the cut) sit. A scene can also have a
// `ride`: a bike that crosses the room and ends the scene.
const SCENES = {
  JT: {
    title: "CRESTWOOD STUDIOS",
    room: { src: roomJtStudio, w: 1200, h: 675 },
    figures: [{ kind: "winner", x: 32 }],
    // the drive clip (docs/clips/jt-drive.mp4, silent, 3 s), after his sprite in the studio: JT drives a white pickup through the
    // wheat fields at sunset, tapping the wheel with his sticks. The clip is 1280x720 and covers the room.
    clip: { src: "clips/jt-drive.mp4" },
  },
  Hew: {
    title: "OUT OF TOWN",
    room: { src: roomHewRoad, w: 1200, h: 675 },
    // Hew stands on the road in his victory pose, with the highway sign, and that still holds first. Then the leave-town
    // clip (docs/clips/hew-leave.mp4, silent, 10 s) plays over the room: Hew rides off past the NOW LEAVING DES MOINES sign.
    // (The code bike ride, `ride: { sprite: "Hew", anim: "hewBike", ... }`, is no longer on this scene; the Ride component
    // is still there if the scene needs it again.)
    figures: [
      { kind: "winner", x: 36 },
      { kind: "sign", x: 78, bottom: 70, height: personPct(70) * 0.9 },
    ],
    clip: { src: "clips/hew-leave.mp4" },
  },
  Donny: {
    // the bar first, with Donny's sprite (as before), then the boxcar clip: he hops the freight at sunset as the train rolls
    title: "THE BAR",
    room: { src: roomDonnyBar, w: 1200, h: 675 },
    figures: [
      { kind: "still", src: bartenderDonny, x: 56, bottom: BAR_TOP, height: personPct(BAR_FEET) * HEAD_TO_WAIST * BAR_SCALE },
      { kind: "winner", x: 28 },
    ],
    // the boxcar clip (docs/clips/donny-boxcar.mp4, silent, 3 s), after the sprite scene. It is cut to the bar room's frame.
    clip: { src: "clips/donny-boxcar.mp4" },
  },
  Stan: {
    title: "THE PAWN SHOP",
    room: { src: roomStanPawnshop, w: 1200, h: 675 },
    figures: [
      { kind: "still", src: pawnbrokerStan, x: 52, bottom: COUNTER_TOP, height: personPct(BROKER_FEET) * HEAD_TO_WAIST * BEHIND_SCALE },
      { kind: "winner", x: 26 },
    ],
    // the fridge clip (docs/clips/stan-fridge.mp4, silent, 9 s), after the still: Stan sneaks to the fridge at night, takes a
    // brownie, the light comes on and he looks up nervous. It fades to black at the end.
    clip: { src: "clips/stan-fridge.mp4" },
  },
  Jackson: {
    title: "INDY RECORDS",
    room: { src: roomJacksonHallway, w: 1200, h: 675 },
    figures: [
      { kind: "still", src: arSuitJackson, x: 20, bottom: STANDING_LINE, height: STANDING_HEIGHT, pixel: true },
      { kind: "winner", x: 50 },
      { kind: "still", src: arRedhairJackson, x: 80, bottom: STANDING_LINE, height: STANDING_HEIGHT, pixel: true },
    ],
    // the gold record clip (docs/clips/jackson-office.mp4, silent, 9 s), after the still: the friends clap in the office, the
    // suit man brings out the gold record plaque, and Jackson's push-in with confetti fades to black.
    clip: { src: "clips/jackson-office.mp4" },
  },
  Bird: {
    title: "THE CHICKEN COOP",
    room: { src: roomBirdCoop, w: 1010, h: 670 },
    figures: [], // Bird is in the still itself: up on the half-pipe deck, so no sprite is drawn over it
    // the coop show clip (docs/clips/bird-coop.mp4, silent, 3 s), after the still: Bird on the ramp in his shades with a beer
    // and the money bag by his boot, the band playing and the crowd bobbing. The still is the clip's first frame.
    clip: { src: "clips/bird-coop.mp4" },
  },
  Zach: {
    title: "ROAD TRIP",
    room: { src: roomZachRain, w: 1200, h: 514 },
    figures: [
      // the car keeps its size against Zach (CAR_HEIGHT of a person), so it shrinks with him
      // the car has a SOLD sign on the windshield (drawn in code over the sprite, see SoldCar in VictoryScene.jsx)
      { kind: "still", src: carZach, x: 72, bottom: STANDING_LINE, height: STANDING_HEIGHT * ZACH_SCALE * CAR_HEIGHT, sold: true },
      { kind: "winner", x: 18, scale: ZACH_SCALE },
    ],
    // the plane clip (docs/clips/zach-plane.mp4, silent, 3 s), after the still: Zach in the window seat looks out at Seattle,
    // then the picture fades to black.
    clip: { src: "clips/zach-plane.mp4" },
  },
  LMNOP: {
    title: "LMNOP",
    room: { src: roomLmnop, w: 1600, h: 600 },
    figures: [], // filled in by lmnopFigures(), since the crew is always there
    // no clip here: each winner's own ending is added in sceneFor (see LMNOP_CLIP)
  },
  Dummy: {
    // Dummy finishes training alone in the dojo and says so (his victory line is "Training complete.")
    title: "THE DOJO",
    room: { src: roomDojo, w: 1672, h: 941 },
    figures: [{ kind: "winner", x: 50, bottom: DOJO_FEET, height: personPct(DOJO_FEET) * FIGHTER_SIZE }],
    // the tube man clip (docs/clips/dummy-tubeman.mp4, silent, 3 s), after the dojo sprite: a red inflatable from the car lot
    // across the road waves at Dummy through the garden window, and Dummy bows back. The clip is 1280x720 and covers the room.
    clip: { src: "clips/dummy-tubeman.mp4" },
  },
  Halvorsen: {
    // the final boss's own room: his office over Des Moines, the venues on the street below all shut up
    title: "THE OFFICE",
    room: { src: roomHalvorsenOffice, w: 1280, h: 720 },
    // his sprite stands at the window first (the still is the office with no one in it), then the office clip
    // (docs/clips/halvorsen-office.mp4, silent, 3 s): the rain drifts past the glass, the neon outside flickers out, and the
    // street shuffles on. The sprite is pixel art, so it is drawn without smoothing. His feet (93) are on the carpet in front
    // of the window sill, not on the glass, and he is drawn at 1.2 times a standing winner, the same as the boss in game.
    figures: [{ kind: "winner", x: 42, bottom: 93, height: personPct(93), pixel: true }],
    clip: { src: "clips/halvorsen-office.mp4" },
  },
  Buddy: {
    // Buddy's own ending: the diner. The still is the first frame of the clip (Buddy by the window booth), so no sprite is
    // drawn over it. The clip (docs/clips/buddy-ending.mp4, silent, 9 s, 10 fps, three shots in this order): he goes to the
    // jukebox and the notes float up; he sits down in the booth; the picture pulls back through the window to the DINER sign
    // and the city at night. It holds on its last frame.
    title: "THE DINER",
    room: { src: roomBuddyDiner, w: 1280, h: 720 },
    figures: [], // Buddy is in the clip itself
    clip: { src: "clips/buddy-ending.mp4" },
  },
  Jed: {
    // J.E.D.'s own ending: the venue. The still is the first frame of the clip (the van at the curb outside the club), so no
    // sprite is drawn over it. The clip (docs/clips/jed-ending.mp4, silent, 9 s, 10 fps, three shots in this order): he gets
    // out of the van and the cans spill, he walks in from the curb, and the camera tilts up from the SOLD OUT SHOW marquee
    // into the night sky and fades to black. The story crawls over the room.
    title: "SOLD OUT SHOW",
    room: { src: roomJedVenue, w: 1280, h: 720 },
    figures: [], // J.E.D. is in the clip itself
    clip: { src: "clips/jed-ending.mp4" },
  },
  Sam: {
    // Sam's own ending: the Tavern. The still is the first frame of the clip (Sam at the bar), so no sprite is drawn over it.
    // The clip (docs/clips/sam-ending.mp4, silent, 10 s, 10 fps, three shots): he sits at the bar with the band gone, taps the
    // bar with his sticks as a bottle is set down, then walks the empty room and taps one last beat. The story crawls over the room.
    title: "THE TAVERN",
    room: { src: roomSamTavern, w: 1280, h: 720 },
    figures: [], // Sam is in the clip itself
    clip: { src: "clips/sam-ending.mp4" },
  },
  "Don Yeti": {
    // Don Yeti's own ending: a country field at sunset. The still is the first frame of the clip, so no sprite is drawn over it.
    // The clip (docs/clips/don-ending.mp4, silent, 8.4 s, 10 fps) is the 8-frame loop of him playing on the stump with the circle
    // of women listening, played three times, on a blurred copy of the art so it fills the 16:9 room. The story crawls over the room.
    title: "THE FIELD",
    room: { src: roomDonField, w: 1280, h: 720 },
    figures: [], // Don is in the clip itself
    clip: { src: "clips/don-ending.mp4" },
  },
  Trent: {
    // Trent's own ending: the rehearsal room. The still is the first frame of the clip (Trent with the bass in the back room), so no
    // sprite is drawn over it. The clip (docs/clips/trent-ending.mp4, silent, 9 s, 10 fps, three shots): he holds the bass by the
    // neck, the Slow Retreat plan at the whiteboard, then he walks to the door under the streetlight. The story crawls over the room.
    title: "THE REHEARSAL ROOM",
    room: { src: roomTrentStudio, w: 1280, h: 720 },
    figures: [], // Trent is in the clip itself
    clip: { src: "clips/trent-ending.mp4" },
  },
};

// each LMNOP winner has their own ending, played after the crew's still (the still is the same for all three). Amber's is
// docs/clips/amber-plane.mp4 (silent, 8.4 s): she and Greg toast, the son's paper airplane hits the camera, the camera falls
// and the picture fades to black. Johnny's is docs/clips/johnny-leave.mp4 (silent, 10 s): he drives off down 104th Street.
// Greg's is docs/clips/greg-band.mp4 (silent, 8.9 s): the band on stage in three shots, the crowd cheering. These are module
// constants on purpose: VictoryScene keys its clip timer on the clip object, so it must keep the same identity across renders.
const LMNOP_CLIP = {
  Amber: { src: "clips/amber-plane.mp4" },
  Johnny: { src: "clips/johnny-leave.mp4" },
  Greg: { src: "clips/greg-band.mp4" },
  // Phil's ending clip (docs/clips/phil-ending.mp4, silent, 9 s): the bonfire at the lot, the girl walks up and sits beside him,
  // he smiles, and the camera tilts up into the night sky over the city. He is not in the crew, so the figure is drawn small and
  // hidden under the clip once it starts.
  Phil: { src: "clips/phil-ending.mp4" },
};

// the LMNOP crew all stand on the floor, evenly spaced. A winner from outside the crew (a fighter with no room of their own) stands with them.
function lmnopFigures(player) {
  const names = CREW.includes(player) ? CREW : [...CREW, player];
  return names.map((name, i) => ({
    kind: "member",
    name,
    x: (100 * (i + 1)) / (names.length + 1),
    bottom: FLOOR_LINE,
    // a winner from outside the crew is drawn smaller, since their victory art is wider, so the four fit across the floor
    height: CREW.includes(name) ? STANDING_HEIGHT : STANDING_HEIGHT * OUTSIDE_SCALE,
  }));
}

// which room each winner gets. Greg, Amber and Johnny (and anyone else without one of their own) end up at LMNOP with the
// crew. Dummy has the dojo to himself. Halvorsen, the final boss, has his office.
const ROOM_FOR = { JT: "JT", Hew: "Hew", Donny: "Donny", Jackson: "Jackson", Bird: "Bird", Zach: "Zach", "Stan Lee": "Stan", Dummy: "Dummy", Halvorsen: "Halvorsen", "Buddy Harley": "Buddy", "J.E.D.": "Jed", Sam: "Sam", Trent: "Trent", "Don Yeti": "Don Yeti" };

export function sceneFor(player) {
  const key = ROOM_FOR[player] ?? "LMNOP";
  if (key === "LMNOP") {
    const clip = LMNOP_CLIP[player];
    return { ...SCENES.LMNOP, figures: lmnopFigures(player), ...(clip ? { clip } : {}) };
  }
  return SCENES[key];
}
