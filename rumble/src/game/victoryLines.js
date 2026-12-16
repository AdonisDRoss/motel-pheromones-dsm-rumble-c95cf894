// What the winner says after the round. One line is picked at random,
// never the same line twice in a row for the same fighter.
export const VICTORY_LINES = {
  // bassist of The Slow Retreat: smart, productive, loyal to the crew, plans everything
  Trent: [
    "Every hit was planned. You just didn't see the plan.",
    "The Slow Retreat taught me to pick my moment. This was the moment.",
    "Good effort. Next time, bring a groove.",
    "Stay loyal, stay sharp. Same time next week.",
    "I don't rush the work. The work gets done anyway.",
  ],
  // smooth-talking front man: charming, clever, always performing
  Donny: [
    "Relax, darling. Every great show needs somebody to steal it.",
    "I'd call it close, but I never lie to my audience.",
    "You fought with passion. Pity passion can't carry a tune.",
    "Take a bow, sweetheart. You were a lovely opening act.",
    "I usually win them over with words. You just got the short version.",
  ],
  // biker bassist: laid back, deep in the groove, knows his stuff
  Hew: [
    "You're rushing the beat, brother. Sit back in the pocket.",
    "Low E rings at about 41 hertz. Your jaw just felt every one of 'em.",
    "Low end holds the whole thing together, man. You were all treble.",
    "Hundred thousand miles on two wheels. You ain't the roughest road I've been down.",
    "Feel that in your chest? That's just the groove, man.",
  ],
  // drummer: faithful, serious, few words, total confidence
  JT: [
    "Amen.",
    "Blessed. Not lucky.",
    "Faith over fear.",
    "Go in peace.",
    "I keep the beat. He keeps the time.",
  ],
  // rhythm guitarist: technical, organized, career-driven, totally sure of himself
  Jackson: [
    "Downstrokes, eighth notes, no wasted motion. That's the job.",
    "I had you penciled in for two minutes. You took ninety seconds.",
    "Tight is a choice. Sloppy is a habit.",
    "Practice, show up, get paid. You skipped step one.",
    "Comb's still in place. Can't say the same for you.",
  ],
  // LMNOP bassist and screen printer: shy, quiet, tough, good with his hands
  Greg: [
    "Oh... sorry. You okay? ...Good. Stay down.",
    "I'm not really a talker. I mostly just print shirts.",
    "Got a rush order waiting. Can I... go now?",
    "That's, uh... that's plastisol. It doesn't come out.",
    "...make noise, break faces. That's the, um... the motto.",
  ],
  // LMNOP lead guitar: quick-witted, crude, cocky shredder
  Johnny: [
    "Don't feel bad. Your mom said it was over fast too.",
    "That was a guitar solo. You were just the backing track.",
    "I'd sign your face, but it's already been autographed.",
    "Hold my cigarette. ...Never mind, I'm done.",
    "Make noise. Break faces. Get your ass kicked by a guy in a hoodie.",
  ],
  // LMNOP strategist: sharp, funny, a mom who makes the trophies and stitches the patches
  Amber: [
    "I've wrangled toddlers tougher than you. Before coffee.",
    "Measure twice, cut once. I only needed to measure once.",
    "I made the trophy. Did you really think I'd let somebody else win it?",
    "Cute plan. I had three, plus a backup sewn into the lining.",
    "Sit. Stay. I'll embroider your name on the participation ribbon.",
  ],
  // Lone Wolf drummer: smart, witty, loyal, built like a kick drum
  "Stan Lee": [
    "Four on the floor. You were the floor.",
    "I don't need a band. I just need somewhere to cause destruction.",
    "Physics, man. Mass times velocity. Mostly mass.",
    "You came at me off-tempo. Rookie mistake.",
    "Rolled in, rolled over, rolling out. Good night.",
  ],
  // Joint Pain frontman: crude, loud, metal to the bone, secretly a big softie
  Bird: [
    "Three chords and an attitude? Cute. Come back when you learn a fourth.",
    "That's what happens when you mosh at a punk show, sweetheart.",
    "Say your name... yeah, I already crossed it out.",
    "Get up, you're fine. ...You're fine, right? Good. Loser.",
    "Horns up, you're down. Hell yeah.",
  ],
  Dummy: ["Training complete."],
  // grunge kid from Des Moines: happy just to be here, corny Nirvana quips
  Zach: [
    "Grandma, can you take me home now? ...Kidding! I had the best time.",
    "Smells like teen spirit... and that's just my shirt after that fight.",
    "Come as you are! Honestly, I'm not sure what I'm doing either.",
    "Hey, that was awesome! I'm just happy to be here, you know?",
    "I'm gonna go find my cardigan. Teen spirit can wait.",
  ],
  // computer programmer and guitarist: nerdy, computer-smart, talks like a 1950s rock 'n' roll kid
  "Don Yeti": [
    "That one goes in the notebook, sweetheart. Chapter one: you, on the floor.",
    "Thank you, thank you. Please, hold your applause and your roses.",
    "Zeppelin never lost a round either. Good game, friend.",
    "Talented, cocky and right. You can't say I didn't warn you.",
  ],
  "Buddy Harley": [
    "Gee whiz, you hit a bug and crashed right on schedule, daddy-o.",
    "Hello, world, and goodbye, you. Dig it, that was a clean round.",
    "Want a rematch? Compile your moves first, cat. Jeepers.",
    "Peggy Sue got her revenge, and you never even saw the patch notes.",
    "Real swell fight, pal. Next time bring a better program.",
  ],
  // early 2000s punk: nice, loves a party, a loyal friend, giggles ("heh heh")
  Phil: [
    "Heh heh, dude, that was sick! Anybody got a beer for the winner?",
    "Aw, sorry, pal! Heh. We're still cool, right? Let's grab pizza after.",
    "Ha, you fought hard! That's what I like. Rock on, buddy.",
    "Whoa, total mosh pit in here! Heh heh, everybody good?",
    "Don't sweat it. I've got your back, always. Now let's party!",
  ],
  // Green Day-style punk from Iowa with southern roots: loud, rude, loves a drink and his friends
  "J.E.D.": [
    "Bless your heart, that was the saddest thing I've seen since my cousin's wedding.",
    "Hey! Get up, get up! Nobody lies down while my boys are still drinking.",
    "Y'all owe me a beer, and my buddies two. Pay up, losers.",
    "Sit down, sweetheart, you're blocking my bar and my good side.",
    "Iowa don't quit, and neither do I. Now shut up and let me celebrate with my friends.",
  ],
};

const FALLBACK = ["Who's next?", "That's how we do it at Lefty's.", "Stay down."];

const lastPick = {};

export function pickVictoryLine(id) {
  const lines = VICTORY_LINES[id] ?? FALLBACK;
  let i = Math.floor(Math.random() * lines.length);
  if (lines.length > 1 && i === lastPick[id]) {
    i = (i + 1) % lines.length;
  }
  lastPick[id] = i;
  return lines[i];
}
