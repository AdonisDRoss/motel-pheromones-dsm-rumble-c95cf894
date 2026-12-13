import { useEffect, useRef, useState } from "react";
import { CharacterSelect } from "./CharacterSelect";
import { MobileGamepad } from "./MobileGamepad";
import { getHost, guestInput, guestRoster, joinRoom, leaveRoom, onHost, setHostPlays, startHost } from "../../game/net";
import { playMusic } from "../../game/audio/music";
import { unlockAudio } from "../../game/audio/sfx";

const DISPLAY = "Bangers, Impact, sans-serif";
const PINK = "hsl(330,95%,62%)";
const YELLOW = "hsl(52,100%,55%)";
const BLUE = "hsl(200,95%,62%)";
const INK = "rgba(10,8,20,0.85)";

const FRAME_CLASS = `
  relative w-full bg-night text-paper overflow-hidden flex flex-col
  max-w-[1024px] mx-auto aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
  [@media(pointer:coarse)]:max-w-none [@media(pointer:coarse)]:mx-0
  [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
  [@media(pointer:coarse)]:w-[100dvw] [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
`;

function Header({ title, onBack, backLabel = "◀ BACK" }) {
  return <div className="neon-edge" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 14px", borderBottom: `2px solid ${PINK}`, background: INK }}>
    <button type="button" onClick={onBack} style={{ fontFamily: DISPLAY, fontSize: 16, color: YELLOW, background: "none", border: "none", cursor: "pointer" }}>{backLabel}</button>
    <div style={{ fontFamily: DISPLAY, fontSize: "clamp(18px, 4.6vh, 26px)", letterSpacing: 1 }}>{title}</div>
    <div style={{ width: 80 }} />
  </div>;
}

function Btn({ children, onClick, active, color = PINK, big }) {
  return <button type="button" onClick={onClick} style={{ fontFamily: DISPLAY, fontSize: big ? "clamp(20px, 5vh, 30px)" : "clamp(16px, 3.6vh, 22px)", letterSpacing: 1.5, color: active ? "#fff" : color, background: active ? color : "rgba(0,0,0,0.45)", border: `3px solid ${color}`, borderRadius: 8, padding: big ? "10px 22px" : "6px 16px", cursor: "pointer", boxShadow: active ? `0 0 14px ${color}` : "3px 3px 0 #000", textShadow: "2px 2px 0 #000" }}>
    {children}
  </button>;
}

const slotName = (s) => s === 1 ? "P1" : s === 2 ? "P2" : "SPARE";

// ------------------------------------------------------------------ HOST LOBBY
export function HostLobby({ onStart, onBack }) {
  const [snap, setSnap] = useState(null);
  const [sel, setSel] = useState(0);
  useEffect(() => {
    if (!getHost()) {
      startHost(() => {
      });
    }
    return onHost(setSnap);
  }, []);
  const items = [
    { label: "START 1V1", run: () => onStart("1v1") },
    { label: "START 3V3", run: () => onStart("3v3") },
    { label: `THIS SCREEN PLAYS P1: ${snap?.hostPlays === false ? "NO" : "YES"}`, run: () => setHostPlays(!(snap?.hostPlays !== false)) },
    { label: "◀ CLOSE ROOM", run: onBack }
  ];
  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowDown", "KeyS"].includes(e.code)) {
        setSel((n) => (n + 1) % items.length);
      } else if (["ArrowUp", "KeyW"].includes(e.code)) {
        setSel((n) => (n + items.length - 1) % items.length);
      } else if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code)) {
        e.preventDefault();
        items[sel].run();
      } else if (e.code === "Escape") {
        onBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const guests = snap?.guests ?? [];
  const p1 = snap?.hostPlays !== false ? "THIS SCREEN" : guests.find((g) => g.slot === 1);
  const p2 = guests.find((g) => g.slot === 2);
  const who = (g) => typeof g === "string" ? g : g ? `${g.name || "PHONE"} · ${g.role === "player" ? "PLAYING ON THEIR PHONE" : "CONTROLLER"}` : "WAITING…";
  return <div className={FRAME_CLASS}>
    <Header title="HOST A ROOM" onBack={onBack} />
    <div style={{ flex: 1, minHeight: 0, display: "flex", gap: "4%", padding: "2% 4%", alignItems: "stretch" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 10, background: INK, border: `3px solid ${PINK}`, borderRadius: 10, padding: 12 }}>
        <div style={{ fontFamily: DISPLAY, fontSize: "clamp(14px, 3vh, 18px)", color: YELLOW, letterSpacing: 2 }}>ROOM CODE</div>
        <div data-room-code={snap?.code ?? ""} style={{ fontFamily: DISPLAY, fontSize: "clamp(48px, 16vh, 110px)", letterSpacing: 12, color: "#fff", textShadow: `0 0 18px ${PINK}, 4px 4px 0 #000` }}>
          {snap?.status === "open" ? snap.code : snap?.status === "error" ? "----" : "…"}
        </div>
        <div style={{ fontSize: "clamp(11px, 2.4vh, 14px)", textAlign: "center", maxWidth: 360, opacity: 0.9 }}>
          {snap?.status === "error" ? <span style={{ color: PINK }}>{snap.error}. Check your connection and try again.</span> : "On another phone open the game, tap MULTIPLAYER → JOIN A ROOM and type this code. Works on Wi-Fi or mobile data."}
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
        {[["P1", p1, PINK], ["P2", p2, BLUE]].map(([s, g, c]) => <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, background: INK, border: `2px solid ${c}`, borderRadius: 8, padding: "6px 10px" }}>
            <span style={{ fontFamily: DISPLAY, fontSize: 22, color: c, width: 34 }}>{s}</span>
            <span style={{ fontSize: "clamp(11px, 2.4vh, 14px)", opacity: g ? 1 : 0.6 }}>{who(g)}</span>
          </div>)}
        {!p2 && <div style={{ fontSize: 12, opacity: 0.7 }}>No P2 yet? START works with a controller or keyboard too (P2 uses the arrow keys + J K U I).</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }}>
          {items.map((it, i) => <div key={it.label} onMouseEnter={() => setSel(i)}>
              <Btn onClick={it.run} active={sel === i} color={i === 3 ? YELLOW : PINK}>{it.label}</Btn>
            </div>)}
        </div>
      </div>
    </div>
  </div>;
}

// host side: waiting for the online player to lock in their crew
export function WaitForGuest({ onRoster, onBack }) {
  const [snap, setSnap] = useState(null);
  useEffect(() => onHost(setSnap), []);
  useEffect(() => {
    if (snap?.roster?.length) {
      onRoster(snap.roster);
    }
  }, [snap?.roster]);
  const gone = snap && !snap.guests.some((g) => g.role === "player");
  return <div className={FRAME_CLASS}>
    <Header title="WAITING FOR P2" onBack={onBack} />
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
      <div style={{ fontFamily: DISPLAY, fontSize: "clamp(26px, 7vh, 44px)", color: BLUE, textShadow: "3px 3px 0 #000" }}>
        {gone ? "P2 LEFT THE ROOM" : "P2 IS PICKING THEIR CREW…"}
      </div>
      {gone && <Btn onClick={onBack}>BACK TO THE LOBBY</Btn>}
    </div>
  </div>;
}

// ------------------------------------------------------------------ JOIN / GUEST
export function JoinScreen({ onBack }) {
  const [code, setCode] = useState("");
  const [role, setRole] = useState(null);
  const [st, setSt] = useState(null);
  const inputRef = useRef(null);
  useEffect(() => () => leaveRoom(), []);
  const go = (r) => {
    unlockAudio();
    setRole(r);
    joinRoom(code, r, setSt);
  };
  const leave = () => {
    leaveRoom();
    setRole(null);
    setSt(null);
  };
  if (role && st?.status === "connected") {
    return <GuestView st={st} onLeave={() => {
      leave();
      onBack();
    }} />;
  }
  return <div className={FRAME_CLASS}>
    <Header title="JOIN A ROOM" onBack={() => {
      leave();
      onBack();
    }} />
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "2.5vh", padding: 12 }}>
      <div style={{ fontFamily: DISPLAY, fontSize: "clamp(14px, 3vh, 18px)", color: YELLOW, letterSpacing: 2 }}>TYPE THE ROOM CODE</div>
      <input ref={inputRef} value={code} maxLength={4} autoCapitalize="characters" autoCorrect="off" spellCheck={false} inputMode="text" placeholder="ABCD" onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4))} onKeyDown={(e) => e.stopPropagation()} style={{ fontFamily: DISPLAY, fontSize: "clamp(40px, 12vh, 80px)", letterSpacing: 14, width: "4.6em", textAlign: "center", background: INK, color: "#fff", border: `3px solid ${PINK}`, borderRadius: 10, padding: "4px 0 4px 14px", textTransform: "uppercase" }} />
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
        <Btn big onClick={() => go("player")} color={PINK}>PLAY ON THIS PHONE</Btn>
        <Btn big onClick={() => go("pad")} color={BLUE}>USE AS A CONTROLLER</Btn>
      </div>
      <div style={{ fontSize: "clamp(11px, 2.3vh, 13px)", opacity: 0.8, textAlign: "center", maxWidth: 520 }}>
        PLAY ON THIS PHONE streams the fight to your screen. USE AS A CONTROLLER turns your phone into a gamepad while everyone watches the host's screen (great on a TV).
      </div>
      {st && <div style={{ fontFamily: DISPLAY, fontSize: 18, color: st.status === "error" ? PINK : YELLOW }}>
          {st.status === "error" ? st.error : "CONNECTING…"}
        </div>}
    </div>
  </div>;
}

function StartBtn() {
  return <button type="button" className="neon-edge" onPointerDown={(e) => {
      e.preventDefault();
      guestInput.press("Start");
    }} onPointerUp={() => guestInput.release("Start")} style={{ fontFamily: DISPLAY, fontSize: 14, color: YELLOW, background: INK, border: `2px solid ${PINK}`, borderRadius: 999, padding: "2px 16px", letterSpacing: 2 }}>
    START
  </button>;
}

function GuestView({ st, onLeave }) {
  // bottom-centre strip (clear of the health bars and the touch buttons)
  const tag = <div style={{ position: "absolute", bottom: "calc(env(safe-area-inset-bottom) + 6px)", left: "50%", transform: "translateX(-50%)", zIndex: 40, display: "flex", gap: 8, alignItems: "center", whiteSpace: "nowrap" }}>
    <button type="button" onClick={onLeave} className="neon-edge" style={{ fontFamily: DISPLAY, fontSize: 13, color: YELLOW, background: INK, border: `2px solid ${PINK}`, borderRadius: 6, padding: "1px 8px" }}>◀ LEAVE</button>
    <span style={{ fontFamily: DISPLAY, fontSize: 14, color: st.slot === 2 ? BLUE : PINK, textShadow: "2px 2px 0 #000" }}>
      {slotName(st.slot)} · {st.code}
    </span>
    <StartBtn />
  </div>;
  if (st.role === "pad") {
    return <div className={FRAME_CLASS} style={{ background: "#0b0814" }}>
      {tag}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", flexDirection: "column", gap: 6, opacity: 0.55 }}>
        <div style={{ fontFamily: DISPLAY, fontSize: "clamp(28px, 9vh, 60px)", color: st.slot === 2 ? BLUE : PINK }}>{slotName(st.slot)} CONTROLLER</div>
        <div style={{ fontSize: 13 }}>{st.slot ? "Watch the host's screen. Drag on the left side to move; START confirms menus and pauses." : "Both player slots are taken. Waiting for a free one…"}</div>
      </div>
      <MobileGamepad input={guestInput} />
    </div>;
  }
  return <StreamGuest st={st} tag={tag} onLeave={onLeave} />;
}

function StreamGuest({ st, tag, onLeave }) {
  const vid = useRef(null);
  const [sent, setSent] = useState(false);
  const scene = st.scene?.scene ?? "lobby";
  const mode = st.scene?.mode ?? "3v3";
  useEffect(() => {
    if (scene === "select") {
      setSent(false);
    }
    if (scene !== "fight") {
      playMusic("title");
    }
  }, [scene, st.scene?.mode]);
  useEffect(() => {
    if (vid.current && st.stream && vid.current.srcObject !== st.stream) {
      vid.current.srcObject = st.stream;
      vid.current.play().catch(() => {
      });
    }
  });
  if (scene === "select" && !sent) {
    return <CharacterSelect mode={mode} solo onBack={onLeave} onConfirm={(ids) => {
        guestRoster(ids);
        setSent(true);
      }} />;
  }
  if (scene !== "fight") {
    return <div className={FRAME_CLASS}>
      {tag}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 10 }}>
        <div style={{ fontFamily: DISPLAY, fontSize: "clamp(26px, 7vh, 44px)", color: BLUE, textShadow: "3px 3px 0 #000" }}>
          {sent ? "CREW LOCKED IN!" : "CONNECTED"}
        </div>
        <div style={{ fontSize: 14, opacity: 0.85 }}>{sent ? "Waiting for the host to pick a stage…" : "Waiting for the host to start the match…"}</div>
      </div>
    </div>;
  }
  return <div className={FRAME_CLASS} style={{ background: "#000" }}>
    <video ref={vid} autoPlay playsInline style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", background: "#000" }} onClick={() => vid.current?.play().catch(() => {
      })} />
    {tag}
    <MobileGamepad input={guestInput} />
  </div>;
}

