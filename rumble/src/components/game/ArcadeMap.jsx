import { useEffect, useState } from "react";
import { MAP_VENUES, VENUES, SECRET_VENUE, RONNY_VENUE } from "../../game/arcade";
import { PORTRAIT_ART } from "../../game/sprites/manifest";
import mapArt from "../../assets/stages/arcade-map.jpg";
import skywalkIcon from "../../assets/venues/skywalk.webp";
import cumIcon from "../../assets/venues/cum-and-stay.webp";
import houseIcon from "../../assets/venues/house-party.webp";
import dojoIcon from "../../assets/venues/dojo.webp";
import barIcon from "../../assets/venues/lefty-inside.webp";
import churchIcon from "../../assets/venues/crestwood-outside.webp";
import alleyIcon from "../../assets/venues/lefty-alley.webp";
import liveIcon from "../../assets/venues/lefty-live.webp";
import rooftopIcon from "../../assets/venues/trent-rooftop.webp";
import gymIcon from "../../assets/venues/gym.webp";
import lmnopIcon from "../../assets/venues/lmnop.webp";
import coopIcon from "../../assets/venues/coop.webp";
import studioIcon from "../../assets/venues/crestwood-studio.webp";
import pawnIcon from "../../assets/venues/pawn-shop.webp";
import trainIcon from "../../assets/venues/train.webp";
import bridgeIcon from "../../assets/venues/bridge.webp";
import riverboatIcon from "../../assets/venues/riverboat.webp";
import boggsIcon from "../../assets/venues/boggs.webp";
import stadiumIcon from "../../assets/venues/stadium.webp";

// venue icons, by venue id. Every venue has one now; a venue without one would keep its dot.
const VENUE_ICONS = {
  boggs: boggsIcon,
  stadium: stadiumIcon,
  skywalk: skywalkIcon,
  cum: cumIcon,
  basement: houseIcon,
  dojo: dojoIcon,
  bar: barIcon,
  "crestwood-outside": churchIcon,
  alley: alleyIcon,
  leftys: liveIcon,
  rooftop: rooftopIcon,
  gym: gymIcon,
  lmnop: lmnopIcon,
  coop: coopIcon,
  crestwood: studioIcon,
  pawn: pawnIcon,
  train: trainIcon,
  bridge: bridgeIcon,
  riverboat: riverboatIcon,
};

// The arcade map: the player's trail across Des Moines, one venue per fight.
// Each venue holds the next opponent's face square, waiting. The player's face square travels to that venue, and FIGHT
// (or A / Enter) only works once it has arrived. A win starts the trip from the venue just left; a lose, or the first
// fight, starts where the player already is (the first trip starts at the highway shield, START).
// status: "map" (next fight ahead), "win" (just won, moving on), "lose" (retry the same fight), "clear" (ladder finished).

// where the tour starts: the I-80 shield at the bottom of the map (percentages, like the venues)
const START = { x: 52, y: 90 };
const TRAVEL_MS = 1200;
const PLAYER_DX = -26; // the two squares sit side by side above their venue
const OPPONENT_DX = 26;

// the palette's hot pink and electric yellow, set inline so the frame color never depends on the utility classes
const PINK = "hsl(330 95% 58%)";
const YELLOW = "hsl(52 100% 55%)";

function FaceSquare({ id, pt, dx, color, travel }) {
  const url = PORTRAIT_ART[id];
  return (
    <div
      className="absolute z-10 overflow-hidden shadow-lg"
      style={{
        width: 44,
        height: 44,
        borderWidth: 3,
        borderStyle: "solid",
        borderColor: color,
        background: "#141414",
        left: `${pt.x}%`,
        top: `${pt.y}%`,
        transform: `translate(calc(-50% + ${dx}px), calc(-100% - 12px))`,
        transition: travel ? `left ${TRAVEL_MS}ms ease-in-out, top ${TRAVEL_MS}ms ease-in-out` : undefined,
      }}
    >
      {url ? (
        <img src={url} alt="" draggable={false} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center font-display text-xs text-paper">{id.slice(0, 2).toUpperCase()}</div>
      )}
    </div>
  );
}

export function ArcadeMap({ player, ladder, index, status, onFight, onQuit }) {
  const current = ladder[index];
  // the hidden fights (Don Yeti at the Stadium, then Ronny) are hidden, pin and fight count, until the player reaches them
  const hiddenVenueIds = [SECRET_VENUE.id, RONNY_VENUE.id];
  const venueShown = (v) => {
    if (!hiddenVenueIds.includes(v.id)) {
      return true;
    }
    const i = ladder.findIndex((f) => f.secret && f.venue.id === v.id);
    return i >= 0 && index >= i;
  };
  const fightTotal = ladder.length - ladder.filter((f, i) => f.secret && index < i).length;
  const venueNow = current?.venue ?? VENUES[0];
  const cleared = status === "clear";
  const fromVenue = status === "win" && index > 0 ? ladder[index - 1].venue : status === "lose" ? venueNow : null;
  const fromPt = fromVenue ?? START;
  const startedHere = fromVenue?.id === venueNow.id;
  const [go, setGo] = useState(false);
  const [arrived, setArrived] = useState(startedHere);
  const ready = arrived && !cleared;

  // the player's square sets off after a beat, and FIGHT unlocks when it has reached the venue
  useEffect(() => {
    if (cleared || startedHere) {
      return undefined;
    }
    const a = setTimeout(() => setGo(true), 200);
    const b = setTimeout(() => setArrived(true), 200 + TRAVEL_MS + 100);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [cleared, startedHere]);

  useEffect(() => {
    const onKey = (e) => {
      if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code) && ready) {
        e.preventDefault();
        onFight();
      } else if (["Escape", "KeyB"].includes(e.code)) {
        e.preventDefault();
        onQuit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready, onFight, onQuit]);

  const banner = {
    win: current?.secret ? `A NEW CHALLENGER APPROACHES. Next stop: ${venueNow.name}` : `VICTORY. Next stop: ${venueNow.name}`,
    lose: "GAME OVER. Try the same fight again",
    clear: `ARCADE CLEAR. ${player} beat the ladder`,
  }[status];

  return (
    // arcade-map* classes: on a short landscape phone the map sits on the left and the text and buttons on the right
    <div className="arcade-map w-full mx-auto flex flex-col gap-3 p-3 text-paper" style={{ maxWidth: 820 }}>
      <div className="arcade-map-head flex items-center justify-between">
        <h2 className="font-display text-3xl text-hot-pink">DES MOINES TOUR</h2>
        <span className="font-display text-sm text-electric-yellow">FIGHT {Math.min(index + 1, fightTotal)} / {fightTotal}</span>
      </div>

      {banner && <div className="arcade-map-banner font-display text-lg text-center bg-ink/80 border-2 border-hot-pink neon-edge py-1">{banner}</div>}

      {/* the 16:9 ratio is set inline: the aspect-video class is not in this build's CSS, which left the map box 8px tall */}
      <div className="arcade-map-board relative w-full rounded border-4 border-ink overflow-hidden" style={{ aspectRatio: "16 / 9", background: "linear-gradient(160deg, #1a1030, #0b0814 60%, #1f0f1a)" }}>
        <img src={mapArt} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />

        {!fromVenue && !cleared && (
          <div className="absolute -translate-x-1/2 -translate-y-1/2 font-display text-[10px] text-paper px-1" style={{ left: `${START.x}%`, top: `${START.y}%`, background: "rgba(8,8,8,0.7)" }}>START</div>
        )}

        {MAP_VENUES.filter(venueShown).map((v) => {
          const here = v.id === venueNow.id;
          const icon = VENUE_ICONS[v.id];
          return (
            <div key={v.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${v.x}%`, top: `${v.y}%` }}>
              {icon ? (
                <img src={icon} alt="" draggable={false} className={`mx-auto ${here ? "animate-pulse" : ""}`} style={{ width: "clamp(26px, 2.6vw, 34px)", height: "auto", filter: here ? `drop-shadow(0 0 2px rgba(0,0,0,0.9)) drop-shadow(0 0 5px ${PINK})` : "drop-shadow(0 0 2px rgba(0,0,0,0.9))" }} />
              ) : (
                <div className={`mx-auto w-4 h-4 rounded-full border-2 ${here ? "bg-hot-pink border-paper animate-pulse" : "bg-ink border-paper/60"}`} />
              )}
              <div className={`font-display text-[11px] sm:text-xs whitespace-nowrap px-1 ${here ? "text-electric-yellow" : "text-paper/70"}`}>{v.name}</div>
            </div>
          );
        })}

        {current && <FaceSquare id={current.opponent} pt={venueNow} dx={OPPONENT_DX} color={YELLOW} />}
        {!cleared && <FaceSquare id={player} pt={go ? venueNow : fromPt} dx={PLAYER_DX} color={PINK} travel={!startedHere} />}
      </div>

      {!cleared && (
        <div className="arcade-map-info flex flex-col gap-3">
          {current && (
            <div className="font-display text-base text-center">
              NEXT: <span className="text-hot-pink">{current.opponent.toUpperCase()}</span> at <span className="text-electric-yellow">{venueNow.name}</span>
            </div>
          )}
          <div className="font-display text-xs text-center text-paper/70">{arrived ? "PRESS A (OR ENTER) TO FIGHT" : "ON THE WAY..."}</div>
        </div>
      )}

      <div className="arcade-map-buttons flex justify-center gap-4">
        {!cleared && (
          <button type="button" disabled={!arrived} onClick={onFight} className="border-2 border-hot-pink bg-hot-pink text-ink px-6 py-2 font-display text-lg hover:bg-ink hover:text-hot-pink" style={{ opacity: arrived ? 1 : 0.4 }}>
            {status === "lose" ? "RETRY" : "FIGHT"}
          </button>
        )}
        <button type="button" onClick={onQuit} className="border-2 border-paper/60 text-paper px-6 py-2 font-display text-lg hover:border-hot-pink hover:text-hot-pink">
          {cleared ? "BACK TO TITLE" : "QUIT TO TITLE"}
        </button>
      </div>
    </div>
  );
}
