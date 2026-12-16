// What each winner did after the tournament. The victory scene shows it as a crawl: the text scrolls up under the room
// and stops on the last line. Each entry is a list of paragraphs. These are first drafts; edit them here.
const STORIES = {
  JT: [
    "Three days after the tournament, JT was back behind the kit at Crestwood Studios. No speech, no parade. He counted the band in four times, the same way he counted every song.",
    "The first take was the keeper. The engineer asked what got into him. JT said faith over fear, and hit the kick hard enough to rattle the glass.",
    "When the session wrapped, JT threw his sticks on the seat of a white pickup and drove out past the wheat fields with the window down, tapping the wheel the whole way.",
  ],
  Hew: [
    "Hew took the prize money and filled the bike's tank before the crowd had cleared out. He didn't stay for the photos.",
    "He rode out of Des Moines with the skyline in his mirror and the low E still ringing in his chest. Somewhere past the city limits he stopped looking back. The road was the only groove he needed.",
  ],
  Donny: [
    "Donny didn't stay for the last call. He grabbed the Les Paul, hopped a freight at the edge of town, and pulled the boxcar door half shut behind him.",
    "Somewhere past the grain elevators he sat in the open door and watched the sun go down over the fields. The train rolled on, and he played one slow song for nobody but the tracks.",
  ],
  "Stan Lee": [
    "Stan walked the trophy into the pawn shop. He didn't want the money for himself. He wanted a better kit and a van big enough to tour alone.",
    "The pawnbroker looked the cup over, looked at Stan, and counted out the cash. Mass times velocity, Stan said, and went shopping for cymbals.",
  ],
  Jackson: [
    "Jackson had a plan, and the tournament was step two. Two days after the win, two men from Indy Records were waiting in the hallway.",
    "He read every line of the contract before he signed. Practice, show up, get paid. He shook their hands like a rehearsal he had already done.",
  ],
  Bird: [
    "The friends Bird got thrown out of Lefty's with came back for the victory party, and they took over the sidewalk on Neon Street one shove at a time.",
    "Bird climbed on a crate and called it the greatest night of his life. Then he helped the friend who had landed face-first back up. Loser. He bought him a drink.",
  ],
  Zach: [
    "Zach called home first. Then he loaded the green SUV with the band's gear, a thermos and his cardigan, and pointed it at the next town.",
    "The rain followed them down the highway. The band sang along to the radio, badly, all the way to the next gig. Teen spirit could wait.",
  ],
  Greg: [
    "Greg had the winner's shirts printed before the crowd left the warehouse: a skull on black, a crown on white, and a name on the back that nobody had to ask for.",
    "He didn't say much at the party. He handed out the shirts, nodded at the stage, and waited for Johnny to finish tuning. It was a rush order, and he was on time.",
  ],
  Amber: [
    "Amber made the trophy herself. She had been making it since the first round, just in case, and she set it on the stage before anyone else could.",
    "The crew cheered and Johnny played the first song. Greg printed a shirt with her name on the back. She stitched a patch onto somebody's jacket and told them to stay put.",
  ],
  Johnny: [
    "Johnny won and went straight to the stage at LMNOP. He played a solo that ran six minutes, and the crew stood on the floor below him and roared.",
    "After the last note he signed a dozen T-shirts and tossed his pick into the crowd. Make noise. Break faces. Victory lap.",
  ],
  Halvorsen: [
    "Halvorsen had the closure notices printed the morning after the tournament. A sign went up on every door that had ever put on a show: the bar, the skate shed, the studio, the pawn shop, the marquee.",
    "From his office window he watched the street go quiet, the people on the benches with their heads down. He straightened his coat, turned away from the glass, and went back to the map on his wall.",
  ],
  Dummy: [
    "Everyone else went out to celebrate. Dummy went back to the dojo, turned on the lights over the tatami, and ran the drills once more.",
    "He didn't need a crowd. Through the garden window a red inflatable from the car lot across the road was waving at him in the wind. Dummy bowed. The inflatable bowed back, and he kept bowing until the lights clicked off.",
  ],

  Phil: [
    "Phil didn't go back to the warehouse after the tournament. He drove out to a gravel lot past the edge of town, where some friends had already built a fire and dragged over a couple of coolers.",
    "He sat down on an old tire and picked out something slow, with a chorus everybody half-knew. The friends sang it back at him, a little off-key. Nobody asked about the tournament.",
    "Then a girl with curly hair and a red flannel shirt walked in from the dark and sat on the log beside him. Phil looked over and smiled, and kept playing. When the song ended he tipped his head back, and the city lights glowed at the edge of the sky.",
  ],

  "Buddy Harley": [
    "Buddy didn't wait around for the trophy. He pulled his trench coat tight, pushed his glasses up his nose, and headed for the diner on the edge of town with his guitar on his back.",
    "He dropped a coin in the jukebox. The notes floated up over the counter, and the regulars turned around to listen. Buddy slid into the window booth and let the song play out.",
    "Outside the glass, the city lit up at night, and the DINER sign buzzed over the parking lot. Buddy ordered a black coffee and sketched a line of code on a napkin, grinning at the bug he had finally found.",
  ],

  "J.E.D.": [
    "J.E.D. walked out of the tournament with a bruised jaw and a bigger mouth. He didn't go home. He went back to the basement with the hand-painted sign on the door and played until the landlord kicked everyone out.",
    "Word spread the way it does in punk. A loud, rude guitarist who laughed at his own jokes and spilled beer on the front row. Kids started wearing his shirts, and the bands who opened for him started covering his riffs.",
    "The rooms got bigger. Then the clubs stopped fitting the crowds, and the marquees started reading SOLD OUT. He kept the same gold Les Paul and the same scowl, and he never once said thanks for the cheering. He didn't need to.",
    "Years later, the kids who first saw him in that basement still tell the story. J.E.D. made punk loud again, and he never sold out the sign on the door. Raise hell. Spill beer. Smack gear. Let me be free.",
  ],
  Sam: [
    "The band packed up the amps while Sam stayed at the bar with one cold bottle in front of him. The tournament was over, and the room was quiet enough to hear the lamps hum.",
    "He picked up his sticks and tapped a slow beat on the wood, the same easy nod he gave every song. The bartender slid over a fresh bottle, and Sam didn't look up. He never needed a crowd to keep time.",
    "When the lights went down he walked the empty floor past the stacked chairs and the glowing jukebox, and stopped in the middle of the room. He had seen every show in town. This was the one he wanted to remember.",
    "The next Friday the Tavern was packed again, and a kid in the front row was tapping his sticks on his knees. Sam caught his eye and gave him the nod. Keep time. Keep the house. The rest takes care of itself.",
  ],

  Trent: [
    "Trent didn't celebrate after the tournament. He tuned the bass in the back room with the amp humming behind him, one hand on the neck, checking every string before the next gig.",
    "The Slow Retreat gathered around the table with their coffee. Trent stood at the whiteboard and walked them through the plan one bar at a time, and when he tapped the last line nobody asked him to explain it twice.",
    "When the session ended he carried the bass to the door, switched off the light, and looked out at the empty street under the one streetlight. The city was quiet, and the next gig was already on the calendar.",
    "Years later the crew still tells the story of the quiet bass player who never rushed a song. Stay loyal. Stay sharp. The groove is always there if you wait for it.",
  ],
};

const DEFAULT_STORY = [
  "The tournament is over, and the winner heads out with a story nobody believes at first. The crowd knows better by morning.",
];

export function storyFor(player) {
  return STORIES[player] ?? DEFAULT_STORY;
}
