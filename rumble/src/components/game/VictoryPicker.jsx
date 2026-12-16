import { useEffect, useState } from "react";
import titleArt from "../../assets/title.jpg";

// TEST ONLY: lists the victory scenes so each one can be watched from the options screen without playing the whole arcade run.
// To remove: delete this file, the "VICTORY SCENES" row in OptionsScreen, and the victoryPicker and victory-preview branches in SceneController.
const SCENE_LIST = [
  { id: "JT", label: "JT", room: "Crestwood Studios" },
  { id: "Hew", label: "Hew", room: "Out of town, NOW LEAVING DES MOINES" },
  { id: "Donny", label: "Donny", room: "The bar, then the boxcar" },
  { id: "Stan Lee", label: "Stan", room: "The pawn shop" },
  { id: "Jackson", label: "Jackson", room: "Indy hallway" },
  { id: "Bird", label: "Bird", room: "Chicken coop" },
  { id: "Zach", label: "Zach", room: "Road trip" },
  { id: "Greg", label: "Greg", room: "LMNOP, the band" },
  { id: "Dummy", label: "Dummy", room: "The dojo" },
  { id: "Halvorsen", label: "Halvorsen", room: "Office over Des Moines" },
  { id: "Buddy Harley", label: "Buddy", room: "The diner, the jukebox" },
  { id: "Phil", label: "Phil", room: "The bonfire, the girl, the sky" },
  { id: "Sam", label: "Sam", room: "The Tavern" },
  { id: "Trent", label: "Trent", room: "The rehearsal room" },
  { id: "J.E.D.", label: "J.E.D.", room: "Sold out show" },
  { id: "Johnny", label: "Johnny", room: "LMNOP, leaving" },
  { id: "Amber", label: "Amber", room: "LMNOP, the toast" },
  { id: "Don Yeti", label: "Don Yeti", room: "The field at sunset" },
];
// the list is two columns: the scenes fill them left then right, and BACK spans the bottom

const PINK = "hsl(var(--hot-pink))";
const YELLOW = "hsl(var(--electric-yellow))";

export function VictoryPicker({ onPick, onBack }) {
  const [sel, setSel] = useState(0);
  // the last row is BACK
  const rows = [...SCENE_LIST, { id: null, label: "BACK", room: "" }];
  useEffect(() => {
    // the grid: rows of two (index 2r is the left column, 2r+1 the right); BACK is the last index and spans both columns
    const back = rows.length - 1;
    const onKey = (e) => {
      if (["ArrowDown", "KeyS"].includes(e.code)) {
        setSel((s) => (s === back ? 0 : s + 2 < back ? s + 2 : back));
      } else if (["ArrowUp", "KeyW"].includes(e.code)) {
        setSel((s) => (s === back ? back - 1 : s - 2 >= 0 ? s - 2 : back));
      } else if (["ArrowLeft", "KeyA", "ArrowRight", "KeyD"].includes(e.code)) {
        setSel((s) => (s === back ? s : (s ^ 1) < back ? s ^ 1 : s));
      } else if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code)) {
        e.preventDefault();
        const row = rows[sel];
        if (row.id === null) {
          onBack();
        } else {
          onPick(row.id);
        }
      } else if (["Escape", "Backspace", "KeyG", "KeyK"].includes(e.code)) {
        onBack();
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
    <img src={titleArt} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: "brightness(0.35) blur(2px)" }} />
    <div className="absolute inset-0 flex flex-col items-center justify-center font-display" style={{ gap: "clamp(0.4rem, 2vh, 1rem)", padding: "0 16px" }}>
      <h2 style={{ color: PINK, fontSize: "clamp(1.4rem, 5vh, 2.6rem)", letterSpacing: "0.15em", textShadow: "3px 3px 0 #000", margin: 0 }}>VICTORY SCENES</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: "clamp(0.6rem, 2vw, 1.2rem)", rowGap: "clamp(0.2rem, 1vh, 0.5rem)", width: "min(820px, 100%)", fontSize: "clamp(0.85rem, 2.9vh, 1.4rem)" }}>
        {rows.map((row, i) => (
          <div
            key={row.label}
            onMouseEnter={() => setSel(i)}
            onPointerDown={() => setSel(i)}
            onClick={() => (row.id === null ? onBack() : onPick(row.id))}
            style={{ gridColumn: row.id === null ? "1 / -1" : undefined, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1em", padding: "0.2em 0.6em", background: i === sel ? "rgba(255,255,255,0.08)" : "transparent", border: `2px solid ${i === sel ? PINK : "transparent"}`, cursor: "pointer", letterSpacing: "0.08em", textShadow: "2px 2px 0 #000" }}
          >
            <span style={{ color: i === sel ? "#fff" : PINK }}>{i === sel ? "▶ " : ""}{row.label}</span>
            {row.room && <span style={{ color: YELLOW, fontSize: "0.7em" }}>{row.room}</span>}
          </div>
        ))}
      </div>
      <p className="font-punk" style={{ color: "rgba(255,255,255,0.45)", fontSize: "clamp(0.7rem, 2vh, 0.9rem)", textAlign: "center", margin: 0 }}>
        {"↑↓←→"} choose · Enter watch · Esc back
      </p>
    </div>
  </div>;
}
