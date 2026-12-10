// What the winner says after the round. One line is picked at random,
// never the same line twice in a row for the same fighter.
export const VICTORY_LINES = {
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
  Dummy: [
    "...",
    "*creak*",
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
