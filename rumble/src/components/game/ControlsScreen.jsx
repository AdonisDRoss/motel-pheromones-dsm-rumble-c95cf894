import { ArrowLeft } from "./icons";

export function ControlsScreen({ onBack }) {
  return <div className={`
      relative w-full max-w-[1024px] mx-auto bg-night text-paper overflow-auto
      aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
      [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:w-screen [@media(pointer:coarse)]:max-w-none
      [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
      [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
    `}>
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(280_60%_18%),hsl(0_0%_5%)_70%)]" />
    <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,hsl(330_80%_20%/0.4))]" />
    <div className="relative p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="flex items-center gap-1 font-display text-electric-yellow border-2 border-hot-pink neon-edge rounded px-3 py-1 hover:bg-electric-yellow hover:text-ink transition-colors">
          <ArrowLeft className="w-4 h-4" />
          BACK
        </button>
        <div className="text-center">
          <h1 className="font-display text-3xl md:text-5xl tracking-widest" style={{ color: "hsl(0 95% 60%)", textShadow: "0 0 8px hsl(0 95% 55%), 0 0 22px hsl(0 95% 55% / 0.6), 0 0 36px hsl(0 95% 55% / 0.4)" }}>
            [ CONTROLS ]
          </h1>
          <p className="font-punk text-xs md:text-sm text-paper/70 mt-1 tracking-widest">
            MASTER THE GROOVE. CONTROL THE RUMBLE.
          </p>
        </div>
        <div className="w-[80px]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Panel accent="hot-pink" title="MOVEMENT">
          <ul className="space-y-1.5 text-sm">
            <Row k="↑" label="JUMP (toggle)" color="acid-green" />
            <Row k="↓" label="CROUCH (toggle)" color="acid-green" />
            <Row k="→" label="MOVE FORWARD" color="electric-yellow" />
            <Row k="←" label="MOVE BACK" color="sky-blast" />
          </ul>
          <div className="border-t border-paper/15 my-3" />
          <ul className="space-y-1.5 text-sm">
            <Row k="BACK + Y" label="BLOCK (hold)" color="sky-blast" />
            <Row k="↑↑" label="DOUBLE JUMP" color="acid-green" />
            <Row k="BACK + X" label="TAG OUT" color="sky-blast" />
            <Row k="→ + X" label="DASH" color="electric-yellow" />
          </ul>
        </Panel>
        <Panel accent="electric-yellow" title="ATTACKS">
          <div className="grid grid-cols-2 gap-3">
            <ButtonRow color="hsl(52 100% 60%)" label="Y = GRAB" sub="→+Y carry (then A/B/X/Y toss) · ←+Y throw" />
            <ButtonRow color="hsl(200 90% 60%)" label="X = KICK" sub="Quick kick attack" />
            <ButtonRow color="hsl(0 90% 60%)" label="B = HEAVY" sub="Slow heavy strike" />
            <ButtonRow color="hsl(110 80% 55%)" label="A = LIGHT" sub="Fast light strike" />
          </div>
        </Panel>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Panel accent="hot-pink" title="SPECIAL">
          <p className="text-sm leading-relaxed">
            <Chip color="hsl(52 100% 60%)">
              Y
            </Chip>
            {" +"}
            {" "}
            <Chip color="hsl(0 90% 60%)">
              B
            </Chip>
            {" activates your"}
            {" "}
            <span className="text-hot-pink">
              SPECIAL
            </span>
            {" when your special gauge is full."}
          </p>
        </Panel>
        <Panel accent="hot-pink" title="GROOVE ACTIVATION">
          <p className="text-sm leading-relaxed">
            Press all four diamond buttons
            {" "}
            <Chip color="hsl(110 80% 55%)">
              A
            </Chip>
            <Chip color="hsl(0 90% 60%)">
              B
            </Chip>
            <Chip color="hsl(200 90% 60%)">
              X
            </Chip>
            <Chip color="hsl(52 100% 60%)">
              Y
            </Chip>
            {" at the same time to unleash your "}
            <span className="text-hot-pink">
              GROOVE
            </span>
            .
          </p>
        </Panel>
        <Panel accent="electric-yellow" title="CONTROLLER">
          <ul className="text-sm space-y-1.5 text-paper/80 list-disc pl-4">
            <li>D-pad or left stick: move. A: jab, B: special, X: kick, Y: grab.</li>
            <li>LB / LT: tap for ultimate, hold 3 seconds to heal (needs full groove). RB / RT: tag. Start: pause (confirm in menus).</li>
            <li>In menus, A picks and B goes back. A second controller plays P2.</li>
            <li>On-screen buttons hide while a controller is connected.</li>
          </ul>
        </Panel>
        <Panel accent="sky-blast" title="NOTES">
          <ul className="text-sm space-y-1.5 text-paper/80 list-disc pl-4">
            <li>
              Toggles allow freedom of movement.
            </li>
            <li>
              Perfect timing = more groove, more damage.
            </li>
            <li>
              Use groove, burst, and teamwork to control the fight.
            </li>
            <li>
              Full groove: tap Ultimate (Q / LB) to unleash it, or hold it 3 seconds to heal back half the health you've lost.
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  </div>;
}

function Panel({ title, accent, children }) {
  const accentVar = `hsl(var(--${accent}))`;
  // the yellow panels take the menu frame (pink with a cyan line); their title stays yellow
  const neon = accent === "electric-yellow";
  const edgeVar = neon ? "hsl(var(--hot-pink))" : accentVar;
  return <div className={"relative rounded-md p-3 md:p-4 bg-black/55 backdrop-blur-sm" + (neon ? " neon-edge" : "")} style={{ border: `1.5px solid ${edgeVar}`, boxShadow: `0 0 14px ${edgeVar}, inset 0 0 8px hsl(0 0% 0% / 0.4)` }}>
    <h2 className="font-display text-lg md:text-xl tracking-widest mb-2" style={{ color: accentVar, textShadow: `0 0 10px ${accentVar}` }}>
      {title}
    </h2>
    {children}
  </div>;
}

function Row({ k, label, color }) {
  const c = `hsl(var(--${color}))`;
  return <li className="flex items-center gap-3">
    <span className="font-display text-xs px-2 py-0.5 rounded border min-w-[72px] text-center" style={{ color: c, borderColor: c }}>
      {k}
    </span>
    <span className="text-paper/85">
      {label}
    </span>
  </li>;
}

function ButtonRow({ color, label, sub }) {
  return <div className="rounded-md px-3 py-2 bg-black/40" style={{ border: `1.5px solid ${color}`, boxShadow: `0 0 10px ${color}` }}>
    <div className="font-display tracking-wider text-base" style={{ color, textShadow: `0 0 8px ${color}` }}>
      {label}
    </div>
    <div className="text-[11px] uppercase tracking-wider text-paper/70 mt-0.5">
      {sub}
    </div>
  </div>;
}

function Chip({ color, children }) {
  return <span className="inline-flex items-center justify-center w-6 h-6 rounded-md font-display text-xs mx-0.5 align-middle" style={{ color, border: `1.5px solid ${color}`, boxShadow: `0 0 6px ${color}` }}>
    {children}
  </span>;
}
