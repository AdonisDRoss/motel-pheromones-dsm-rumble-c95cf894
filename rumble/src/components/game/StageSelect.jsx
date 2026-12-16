import { useEffect, useRef, useState } from "react";
import { STAGES as ALL_STAGES } from "../../game/stages";
import { isBossBeaten } from "../../game/bosses";

// the Stadium (Don Yeti's level) stays off the list until he has been beaten in arcade
const STAGES = ALL_STAGES.filter((s) => !s.secret || isBossBeaten("Don Yeti"));

const DISPLAY = "Bangers, Impact, sans-serif";
const PINK = "hsl(330,95%,62%)";
const YELLOW = "hsl(52,100%,55%)";

// Level select, shown after the fighters are picked.
export function StageSelect({ onBack, onConfirm, initial = "leftys" }) {
  const [sel, setSel] = useState(Math.max(0, STAGES.findIndex((s) => s.id === initial)));
  // the level cards scroll sideways; the selected one is kept in view
  const rowRef = useRef(null);
  const cardRefs = useRef([]);
  useEffect(() => {
    const row = rowRef.current;
    const card = cardRefs.current[sel];
    if (!row || !card) {
      return;
    }
    const left = card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [sel]);
  // a mouse wheel moves along the row
  const onWheel = (e) => {
    const row = rowRef.current;
    if (row && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      row.scrollLeft += e.deltaY;
    }
  };
  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowLeft", "KeyA"].includes(e.code)) {
        setSel((v) => (v + STAGES.length - 1) % STAGES.length);
      } else if (["ArrowRight", "KeyD"].includes(e.code)) {
        setSel((v) => (v + 1) % STAGES.length);
      } else if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code)) {
        e.preventDefault();
        onConfirm(STAGES[sel].id);
      } else if (e.code === "Escape") {
        onBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel]);
  return <div className={`
      relative w-full bg-night text-paper overflow-hidden flex flex-col
      max-w-[1024px] mx-auto aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
      [@media(pointer:coarse)]:max-w-none [@media(pointer:coarse)]:mx-0
      [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
      [@media(pointer:coarse)]:w-[100dvw] [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
    `}>
    <div className="neon-edge" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 14px", borderBottom: `2px solid ${PINK}`, background: "rgba(10,8,20,0.8)" }}>
      <button type="button" onClick={onBack} style={{ fontFamily: DISPLAY, fontSize: 16, color: YELLOW, background: "none", border: "none", cursor: "pointer" }}>◀ FIGHTERS</button>
      <div style={{ fontFamily: DISPLAY, fontSize: "clamp(18px, 4.6vh, 26px)", letterSpacing: 1 }}>PICK YOUR STAGE</div>
      <div style={{ width: 80 }} />
    </div>
    <div ref={rowRef} onWheel={onWheel} style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", gap: "3%", alignItems: "center", justifyContent: "safe center", padding: "2% 4%", overflowX: "auto", overflowY: "hidden", scrollbarWidth: "thin", scrollbarColor: `${PINK} transparent` }}>
      {STAGES.map((s, i) => <button key={s.id} ref={(el) => { cardRefs.current[i] = el; }} type="button" className={sel === i ? "neon-edge" : undefined} onClick={() => sel === i ? onConfirm(s.id) : setSel(i)} onDoubleClick={() => onConfirm(s.id)} style={{ flex: "0 0 auto", width: "clamp(220px, 40vw, 400px)", background: "rgba(10,8,20,0.9)", border: `4px solid ${sel === i ? PINK : "rgba(245,240,225,0.25)"}`, borderRadius: 8, padding: 0, overflow: "hidden", cursor: "pointer", transform: sel === i ? "scale(1.04)" : "none", boxShadow: sel === i ? `0 0 0 3px ${PINK}` : "none", transition: "transform 0.12s", textAlign: "left" }}>
          <div style={{ position: "relative", width: "100%", height: "clamp(70px, 36vh, 248px)", overflow: "hidden" }}>
            <img src={s.thumb} alt={s.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: sel === i ? "none" : "saturate(0.5) brightness(0.7)" }} />
          </div>
          <div style={{ padding: "1vh 12px 1.4vh" }}>
            <div style={{ fontFamily: DISPLAY, fontSize: "clamp(16px, 4.6vh, 26px)", color: sel === i ? PINK : "hsl(45,25%,94%)", letterSpacing: 1 }}>{s.name}</div>
            <div style={{ fontFamily: "'Special Elite', monospace", fontSize: "clamp(9px, 2.2vh, 12px)", color: "rgba(245,240,225,0.8)", lineHeight: 1.35 }}>{s.blurb}</div>
          </div>
        </button>)}
    </div>
    <div style={{ display: "flex", justifyContent: "center", paddingBottom: "2%" }}>
      <button type="button" onClick={() => onConfirm(STAGES[sel].id)} style={{ fontFamily: DISPLAY, fontSize: "clamp(18px, 5vh, 28px)", padding: "0.6vh 34px", background: YELLOW, color: "#0a0814", border: "4px solid #0a0814", borderRadius: 6, cursor: "pointer", boxShadow: `4px 4px 0 ${PINK}` }}>FIGHT!</button>
    </div>
  </div>;
}
