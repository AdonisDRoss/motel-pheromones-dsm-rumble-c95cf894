// What each fighter says after they hit the floor and taunt, before the round starts.
// One line is picked at random, never the same line twice in a row for the same fighter.
export const INTRO_LINES = {
  // bassist of The Slow Retreat: smart, productive, loyal to the crew, plans everything
  Trent: [
    "Slow retreat, fast results. Let's get to work.",
    "I've got a plan, a bass, and a crew that has my back. Let's go.",
    "Stay loose and stay loyal. The groove's ready when you are.",
  ],
  // smooth-talking front man: charming, clever, always performing
  Donny: [
    "Ladies and gentlemen, the headliner has arrived. Try to keep up.",
    "Sit back, sweetheart. The show's about to start and I'm the star.",
    "Let's make tonight unforgettable. For me, anyway.",
  ],
  // Donny's evil twin, the Republic's sleazy corporate man: as smooth as Donny, but everything is a transaction, and he floats above the rules
  Ronny: [
    "Ronny, the Republic. Every venue in this town answers to me. Your cover charge is past due.",
    "Donny sings for the crowd. I sign for the building. Sit down and sign here.",
    "Tonight's pay-to-play. Your bruises are the cover charge, and I take them in cash.",
    "Let's go. I've got a meeting in five, and I'd rather not walk to it.",
  ],
  // biker bassist: laid back, deep in the groove
  Hew: [
    "Let the low end hit first, then the fists. Let's ride.",
    "Slow and steady, brother. Find the pocket with me.",
    "Feel that rumble? That's the road coming to meet you.",
  ],
  // drummer: faithful, serious, few words
  JT: [
    "Faith over fear. Let's go.",
    "Clean and steady. Let's do this.",
    "One, two, three, four. Let's go.",
  ],
  // rhythm guitarist: technical, organized, career-driven, sure of himself
  Jackson: [
    "Clean hands, clean strokes. Let's see if you can keep up.",
    "This one was on my calendar. Right on time.",
    "Warm-up's over. Time to work.",
  ],
  // LMNOP bassist and screen printer: shy, quiet, tough
  Greg: [
    "...Hey. Don't worry, I'll be quick.",
    "I'm just here to get the job done. Sorry in advance.",
    "Heh... yeah. Okay, let's go.",
  ],
  // LMNOP lead guitar: quick-witted, crude, cocky shredder
  Johnny: [
    "Turn it up. Tonight I'm playing the loudest solo you've ever heard.",
    "Let's shred, you're the warm-up act.",
    "Hope you brought your A game. Mine's already tuned.",
  ],
  // LMNOP strategist, mom and craft queen: sharp, funny, prepared
  Amber: [
    "I packed snacks, a first aid kit, and a backup plan. Let's go.",
    "Stand up straight. I didn't raise you to lose to a stranger.",
    "I already measured you. Twice.",
  ],
  // Lone Wolf drummer: smart, witty, loyal, built like a kick drum
  "Stan Lee": [
    "Drummer's ready. Let's make some noise.",
    "Mass times velocity. Let's test the math.",
    "Stand back, I'm about to hit the floor.",
  ],
  // Joint Pain frontman: loud, crude, metal to the bone
  Bird: [
    "Horns up! Show me what you got.",
    "I'm gonna make you scream louder than my amp.",
    "Ready to get slammed? Yeah, me too.",
  ],
  // the crash test dummy: says almost nothing
  Dummy: [
    "...",
    "*creak*",
    "Test subject ready. Impact in three.",
  ],
  // grunge kid from Des Moines: happy just to be here, corny quips
  Zach: [
    "Hi, I'm Zach! Be gentle... kidding, let's rock!",
    "Come as you are! Honestly, I'm not sure what I'm doing either.",
    "I'm just happy to be here, you know? Let's go!",
  ],
  // computer programmer and guitarist: nerdy, computer-smart, talks like a 1950s rock 'n' roll kid
  // cocky Led Zeppelin fanatic: a poet and a lover, extremely talented and he knows it
  "Don Yeti": [
    "Roses are red, my guitar is tuned. You're about to be a verse in a song.",
    "I've been playing since before you could spell \"riff\". Try to keep up, darling.",
    "Ramble on, friend. This one's going to be a classic.",
  ],
  "Buddy Harley": [
    "Hello, world! Gee, it's swell to finally meet you, daddy-o.",
    "I coded every move I've got. Ones and zeros, cat. It's the bee's knees.",
    "Keen. Let's run this round and see if you throw any bugs.",
  ],
  // early 2000s punk: nice, loves a party, a loyal friend, giggles ("heh heh")
  Phil: [
    "Heh heh, hey! Phil's here, dude. Let's party!",
    "Sup, my dude! Ha, I'm so stoked, let's rock this place!",
    "We're cool, right? Heh heh. Just don't touch my guitar, okay?",
    "Yo! Nobody's leaving this show till the amps blow. Let's go!",
    "I've got your back, always. Heh. Now let's get this party started!",
  ],
};

const FALLBACK = ["Let's go.", "Round one, let's get it."];

const lastPick = {};

export function pickIntroLine(id) {
  const lines = INTRO_LINES[id] ?? FALLBACK;
  let i = Math.floor(Math.random() * lines.length);
  if (lines.length > 1 && i === lastPick[id]) {
    i = (i + 1) % lines.length;
  }
  lastPick[id] = i;
  return lines[i];
}
