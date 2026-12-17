import { useState, useEffect } from "react";
import titleArt from "../../assets/title.jpg";
import { getSettings, onSettingsChange, toggleVoice } from "../../game/settings";

// the PRESS START gate shows once per page load (a controller only starts sending input after a press on the page)
let gateDone = false;

export function TitleScreen({ onStart, onControls, onOptions, onMulti, onArcade, onGauntlet }) {
  // SPECTATE opens a second menu: CPU vs CPU as a 3v3 or a 1v1
  const [sub, setSub] = useState(null);
  const [selected, setSelected] = useState(0);
  const [started, setStarted] = useState(gateDone);
  // the VOICE selector on the main menu: it shows the current choice and flips it
  const [voice, setVoice] = useState(() => getSettings().voice);
  useEffect(() => onSettingsChange((next) => setVoice(next.voice)), []);
  const start = () => {
    gateDone = true;
    setStarted(true);
  };
  const back = (n) => () => {
    setSub(null);
    setSelected(n);
  };
  const items = sub === "multi" ? [{ label: "SAME SCREEN 1V1", run: () => onMulti("local1v1") }, { label: "SAME SCREEN 3V3", run: () => onMulti("local3v3") }, { label: "HOST A ROOM", run: () => onMulti("host") }, { label: "JOIN A ROOM", run: () => onMulti("join") }, { label: "\u25C0 BACK", run: back(2) }] : sub === "spectate" ? [{ label: "3V3 RUMBLE", run: () => onStart("3v3", true) }, { label: "1V1 DUEL", run: () => onStart("1v1", true) }, ...onGauntlet ? [{ label: "GAUNTLET", run: () => onGauntlet(true) }] : [], { label: "\u25C0 BACK", run: () => {
      setSub(null);
      setSelected(3);
    } }] : [{ label: "3V3 RUMBLE", run: () => onStart("3v3") }, { label: "1V1 DUEL", run: () => onStart("1v1") }, ...onArcade ? [{ label: "ARCADE", run: onArcade }] : [], ...onGauntlet ? [{ label: "GAUNTLET", run: () => onGauntlet(false) }] : [], ...onMulti ? [{ label: "MULTIPLAYER", run: () => {
      setSub("multi");
      setSelected(0);
    } }] : [], { label: "SPECTATE", run: () => {
      setSub("spectate");
      setSelected(0);
    } }, { label: "TRAINING", run: () => onStart("training") }, { label: `VOICE: ${voice ? "ON" : "OFF"}`, run: toggleVoice, toggle: toggleVoice }, ...onOptions ? [{ label: "OPTIONS", run: onOptions }] : [], ...onControls ? [{ label: "CONTROLS", run: onControls }] : []];
  useEffect(() => {
    const onKey = (e) => {
      if (!started) {
        // any press (keyboard, controller button through gamepad.js, or a tap) starts the title, and does not pick a menu item
        e.preventDefault();
        start();
        return;
      }
      if (["ArrowDown", "KeyS"].includes(e.code)) {
        setSelected((n) => (n + 1) % items.length);
      } else if (["ArrowUp", "KeyW"].includes(e.code)) {
        setSelected((n) => (n + items.length - 1) % items.length);
      } else if (sub && ["Escape", "Backspace"].includes(e.code)) {
        setSelected(sub === "multi" ? 2 : 3);
        setSub(null);
      } else if (["ArrowLeft", "KeyA", "ArrowRight", "KeyD"].includes(e.code) && items[selected]?.toggle) {
        // left / right flip a selector row (VOICE) in place
        e.preventDefault();
        items[selected].toggle();
      } else if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code)) {
        e.preventDefault();
        items[selected].run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return <div className={`
      relative w-full max-w-[1024px] mx-auto bg-ink text-paper overflow-hidden
      aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
      [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:w-screen [@media(pointer:coarse)]:max-w-none
      [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
      [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
    `}>
    <img src={titleArt} alt="Motel Pheromones DSM Rumble" className="absolute inset-0 w-full h-full object-cover" />
    {!started && <div onClick={start} style={{ position: "absolute", inset: 0, zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: "12%", background: "rgba(0,0,0,0.3)", cursor: "pointer" }}>
      <span className="font-display text-2xl sm:text-4xl tracking-widest text-electric-yellow animate-pulse" style={{ textShadow: "3px 3px 0 #000" }}>PRESS START</span>
      <span className="font-display text-xs sm:text-sm tracking-widest text-paper/80 mt-2" style={{ textShadow: "2px 2px 0 #000" }}>ANY BUTTON · ENTER · TAP</span>
    </div>}
    <div className="absolute flex flex-col gap-1 sm:gap-2" style={{ left: "6%", bottom: "min(12%, 4vh)" }}>
      {sub === "multi" && <div className="font-punk text-sm sm:text-lg text-electric-yellow tracking-widest" style={{ textShadow: "2px 2px 0 #000" }}>
          MULTIPLAYER
        </div>}
      {sub === "spectate" && <div className="font-punk text-sm sm:text-lg text-electric-yellow tracking-widest" style={{ textShadow: "2px 2px 0 #000" }}>
          SPECTATE · CPU VS CPU
        </div>}
      {items.map((item, index) => {
          const isSelected = index === selected;
          return <button key={item.label} type="button" onMouseEnter={() => setSelected(index)} onPointerDown={() => setSelected(index)} onClick={item.run} className={["font-display text-left tracking-widest transition-colors", "text-xl sm:text-3xl landscape:[@media(pointer:coarse)]:text-xl", isSelected ? "text-white" : "text-hot-pink"].join(" ")} style={{ fontSize: "min(30px, 4.7vh)", lineHeight: 1.12, textShadow: isSelected ? "0 0 10px hsl(var(--hot-pink)), 0 0 22px hsl(var(--hot-pink)), 2px 2px 0 #000" : "2px 2px 0 #000" }}>
            <span className="inline-block w-[1.1em]">
              {isSelected ? "\u25B6" : ""}
            </span>
            {item.label}
          </button>;
        })}
    </div>
  </div>;
}
