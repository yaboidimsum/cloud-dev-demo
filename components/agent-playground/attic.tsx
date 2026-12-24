"use client";

// Codex's attic, close up: the room behind the lit window under the main gable. A bed under the slope with
// the plan above it, Codex's stool at the bench (a soldering iron, a little helper that hops, an arm lamp,
// drawers of parts on the shelf), and the build server against the far wall. All of it drawn in cells of
// `u`, the house's own pixel grid.
import { useEffect, useState, type CSSProperties } from "react";
import { CodexArt, pick, type CodexFace } from "./codex";

export type AtticView = { u: number; W: number; H: number; floor: number; cx: number; still: boolean };
export type AtticCodex = { home: boolean; asleep: boolean };
type Props = { v: AtticView; xmas: boolean; codex: AtticCodex; say: (line: string) => void; wake: () => void };

const K = {
  wall: "oklch(0.42 0.05 55)",
  slope: "oklch(0.31 0.05 40)",
  rafter: "oklch(0.36 0.05 42)",
  beam: "oklch(0.37 0.06 45)",
  beamHi: "oklch(0.46 0.06 50)",
  floor: "oklch(0.5 0.07 55)",
  floorHi: "oklch(0.58 0.07 60)",
  seam: "oklch(0.43 0.06 50)",
  wood: "oklch(0.58 0.12 40)",
  woodDk: "oklch(0.47 0.1 35)",
  woodLt: "oklch(0.66 0.1 55)",
  metal: "oklch(0.4 0.01 250)",
  metalDk: "oklch(0.27 0.01 250)",
  metalLt: "oklch(0.62 0.01 250)",
  screen: "oklch(0.2 0.03 160)",
  green: "oklch(0.78 0.17 150)",
  amber: "oklch(0.82 0.14 85)",
  red: "oklch(0.6 0.2 28)",
  blue: "oklch(0.66 0.11 235)",
  paper: "oklch(0.95 0.02 90)",
  ink: "oklch(0.33 0.03 260)",
  yellow: "oklch(0.9 0.14 100)",
  pink: "oklch(0.82 0.09 10)",
  leaf: "oklch(0.52 0.13 150)",
  leafLt: "oklch(0.66 0.15 140)",
  pot: "oklch(0.56 0.12 40)",
  card: "oklch(0.7 0.09 70)",
  cardDk: "oklch(0.6 0.08 65)",
  warm: "oklch(0.9 0.12 85)",
  sheet: "oklch(0.93 0.01 90)",
  sheetDk: "oklch(0.85 0.02 90)",
  q1: "oklch(0.62 0.13 25)",
  q2: "oklch(0.78 0.1 85)",
  q3: "oklch(0.6 0.08 210)",
  brass: "oklch(0.72 0.1 70)",
  brassDk: "oklch(0.58 0.09 60)",
  cream: "oklch(0.92 0.02 80)",
  white: "oklch(0.97 0.005 250)",
};
export const ATTIC_WALL = K.wall;

// ——— Drawing in cells ———

/** Cells from the middle of the floor: `x` across, `y` up from the floor, `w` by `h`. */
const box = (v: AtticView, x: number, y: number, w: number, h: number): CSSProperties => ({ left: v.cx + x * v.u, top: v.floor - (y + h) * v.u, width: w * v.u, height: h * v.u });

function Px({ v, x, y, w, h, c, className, style }: { v: AtticView; x: number; y: number; w: number; h: number; c: string; className?: string; style?: CSSProperties }) {
  return <div aria-hidden="true" className={`absolute ${className ?? ""}`} style={{ ...box(v, x, y, w, h), background: c, ...style }} />;
}

/** Rows of letters, one colour each from `ink`, with its bottom-left cell at `x`, `y`. "." is empty. */
function Pix({ v, x, y, rows, ink, className, style }: { v: AtticView; x: number; y: number; rows: string[]; ink: Record<string, string>; className?: string; style?: CSSProperties }) {
  const w = Math.max(...rows.map((r) => r.length));
  const paths = new Map<string, string>();
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; ) {
      const ch = row[rx];
      let j = rx;
      while (j + 1 < row.length && row[j + 1] === ch) j++;
      if (ch !== ".") paths.set(ch, (paths.get(ch) ?? "") + `M${rx} ${ry}h${j - rx + 1.02}v1.02h${-(j - rx + 1.02)}z`);
      rx = j + 1;
    }
  });
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${w} ${rows.length}`} shapeRendering="crispEdges" className={`absolute ${className ?? ""}`} style={{ ...box(v, x, y, w, rows.length), ...style }}>
      {[...paths].map(([ch, d]) => (
        <path key={ch} d={d} style={{ fill: ink[ch] }} />
      ))}
    </svg>
  );
}

/** The collar beam, in cells above the floor: fixed, so a tall panel (a phone) gets more roof, not a taller room. */
const beamAt = (v: AtticView) => Math.min(Math.floor(v.floor / v.u) - 17, 30);

/** The bare attic: the roof sloping down both sides to the collar beam, the gable window, plank floor. */
function Shell({ v, xmas }: { v: AtticView; xmas: boolean }) {
  const { u, W, floor } = v;
  const half = W / u / 2;
  const top = floor / u;
  const beam = beamAt(v);
  const rows = Math.max(14, Math.round(top - beam - 2));
  // The slopes leave the gable wall in the middle, window and all.
  const run = Math.min(Math.floor(half - 9), Math.max(Math.floor(half * 0.62), Math.round(rows * 0.9)));
  let slope = "";
  let edge = "";
  let rafter = "";
  for (let r = 0; r < rows; r++) {
    const c = Math.ceil(run * (1 - r / rows));
    slope += `M0 ${r}h${c}v1.02h${-c}z`;
    edge += `M${c - 1} ${r}h1v1.02h-1z`;
    if (c > 5) rafter += `M${c - 5} ${r}h1v1.02h-1z`;
  }
  const roof = (side: "left" | "right") => (
    <svg aria-hidden="true" viewBox={`0 0 ${run} ${rows}`} shapeRendering="crispEdges" className="absolute top-0" style={{ [side]: 0, width: run * u, height: rows * u, transform: side === "right" ? "scaleX(-1)" : undefined }}>
      <path d={slope} style={{ fill: K.slope }} />
      <path d={rafter} style={{ fill: K.rafter }} />
      <path d={edge} style={{ fill: K.beamHi }} />
    </svg>
  );
  const wy = beam + 4;
  const night = xmas;
  return (
    <>
      <Px v={v} x={-half - 1} y={beam} w={2 * half + 2} h={2} c={K.beam} />
      <Px v={v} x={-half - 1} y={beam + 1} w={2 * half + 2} h={1} c={K.beamHi} style={{ opacity: 0.5 }} />
      {roof("left")}
      {roof("right")}
      {/* The gable window, the one you tapped from the street */}
      <Px v={v} x={-7} y={wy - 1} w={14} h={1} c={K.cream} />
      <Px v={v} x={-6} y={wy} w={12} h={10} c={K.cream} />
      <Px v={v} x={-5} y={wy + 1} w={10} h={8} c={night ? "oklch(0.28 0.06 265)" : "oklch(0.8 0.07 235)"} />
      {night ? <Px v={v} x={2} y={wy + 6} w={2} h={2} c="oklch(0.95 0.04 95)" /> : <Pix v={v} x={-4} y={wy + 5} rows={[".ww..", "wwwww"]} ink={{ w: K.white }} />}
      {xmas && <Px v={v} x={-5} y={wy + 1} w={10} h={1} c={K.white} />}
      <Px v={v} x={-0.5} y={wy + 1} w={1} h={8} c={K.cream} />
      <Px v={v} x={-5} y={wy + 4.5} w={10} h={1} c={K.cream} />
      {/* Planks */}
      <Px v={v} x={-half - 1} y={-12} w={2 * half + 2} h={12} c={K.floor} />
      <Px v={v} x={-half - 1} y={-1} w={2 * half + 2} h={1} c={K.floorHi} />
      <Px v={v} x={-half - 1} y={-7} w={2 * half + 2} h={1} c={K.seam} />
      {Array.from({ length: Math.ceil((2 * half) / 11) + 1 }, (_, i) => -half + i * 11).map((x) => (
        <span key={x}>
          <Px v={v} x={x} y={-6} w={1} h={5} c={K.seam} />
          <Px v={v} x={x + 5} y={-12} w={1} h={5} c={K.seam} />
        </span>
      ))}
    </>
  );
}

/** Codex, at home: tap for a line (or to wake it). */
function Me({ v, at, face, codex, line, wake, label }: { v: AtticView; at: { x: number; y: number }; face: CodexFace; codex: AtticCodex; line: () => void; wake: () => void; label: string }) {
  if (!codex.home) return null;
  return (
    <button
      type="button"
      aria-label={codex.asleep ? "Wake Codex" : label}
      onClick={codex.asleep ? wake : line}
      className="absolute cursor-pointer before:absolute before:-inset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      style={box(v, at.x, at.y, 16, 10)}
    >
      <CodexArt u={v.u} face={codex.asleep ? "sleep" : face} />
    </button>
  );
}

/** A button over a prop, the size of the prop: the prop itself is drawn underneath. */
function Hit({ v, x, y, w, h, label, pressed, onClick }: { v: AtticView; x: number; y: number; w: number; h: number; label: string; pressed?: boolean; onClick: () => void }) {
  return <button type="button" aria-label={label} aria-pressed={pressed} onClick={onClick} className="absolute cursor-pointer rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={box(v, x, y, w, h)} />;
}

// ——— Where Codex is, and what it's up to ———

/** Where Codex is drawn: in the bed asleep, on its stool otherwise. */
export const codexAt = (asleep: boolean) => (asleep ? { x: -30, y: 4 } : { x: -15, y: 6 });
export const atticStatus = (c: AtticCodex) => (!c.home ? "Codex is out. The helper’s charging" : c.asleep ? "Codex is asleep up here" : "Codex is home, building a helper");
/** The glow in the gable window from the street, and the colour of the room behind it. */
export const GLOW = "oklch(0.93 0.03 230 / 0.4)";
export const PANE = "oklch(0.4 0.03 240)";
const LINES = ["Building a little helper. One eye, no tests.", "The rack hums. That’s the tests.", "Bed, bench, build server. Ten steps, tops.", "I sleep when the tests do."];

/** The build server, its left edge at `x`: tap to restart it. */
function Rack({ v, x, xmas, codex, say }: Omit<Props, "wake"> & { x: number }) {
  const [boot, setBoot] = useState(0);
  return (
    <>
      <Px v={v} x={x + 1} y={0} w={9} h={25} c={K.metalDk} />
      <Px v={v} x={x} y={25} w={11} h={1} c={K.metal} />
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i}>
          <Px v={v} x={x + 2} y={1 + i * 3} w={7} h={2} c={K.metal} />
          {[0, 1].map((j) => (
            <Px
              key={`${boot}-${j}`}
              v={v}
              x={x + 3 + j * 2}
              y={2 + i * 3}
              w={1}
              h={1}
              c={(i + j) % 3 ? K.green : K.amber}
              className={boot ? "ap-boot" : "ap-led"}
              style={{ "--d": boot ? `${(i * 2 + j) * 0.07}s` : `${((i * 7 + j * 3) % 10) * 0.16}s` } as CSSProperties}
            />
          ))}
          <Px v={v} x={x + 7} y={1 + i * 3} w={1} h={2} c={K.metalLt} style={{ opacity: 0.5 }} />
        </span>
      ))}
      {xmas && <Pix v={v} x={x + 2} y={26} rows={["..g..", ".ggg.", "ggggg", "..b.."]} ink={{ g: K.leaf, b: K.woodDk }} />}
      <Hit
        v={v}
        x={x}
        y={0}
        w={11}
        h={26}
        label="Restart the build server"
        onClick={() => {
          setBoot(Date.now());
          if (codex.home && !codex.asleep) say("Restarting the build server. Don’t look.");
        }}
      />
    </>
  );
}

/** The bed, its headboard at `x`. Codex sleeps in it, under the quilt. */
function Bed({ v, x, xmas, codex, wake }: Omit<Props, "say"> & { x: number }) {
  const quilt = (y: number, h: number) => (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <Px key={i} v={v} x={x + 4 + i * 3} y={y} w={3} h={h} c={[K.q1, K.q2, K.q3][i % 3]} />
      ))}
      <Px v={v} x={x + 4} y={y + h} w={15} h={1} c={K.sheet} />
    </>
  );
  return (
    <>
      <Px v={v} x={x} y={0} w={2} h={11} c={K.wood} />
      <Px v={v} x={x} y={11} w={2} h={1} c={K.woodLt} />
      <Px v={v} x={x + 2} y={0} w={1} h={2} c={K.woodDk} />
      <Px v={v} x={x + 2} y={2} w={17} h={1} c={K.woodDk} />
      <Px v={v} x={x + 2} y={3} w={17} h={1} c={K.sheet} />
      <Px v={v} x={x + 2} y={4} w={5} h={2} c={K.sheet} />
      <Px v={v} x={x + 2} y={4} w={5} h={1} c={K.sheetDk} />
      {xmas && <Pix v={v} x={x + 1} y={5} rows={["ww.", "rr.", "rr.", "rrr", ".rr"]} ink={{ w: K.white, r: K.red }} />}
      {codex.home && codex.asleep ? (
        <>
          <Me v={v} at={{ x: x + 4, y: 4 }} face="sleep" codex={codex} wake={wake} line={() => {}} label="Codex, asleep" />
          {quilt(4, 3)}
        </>
      ) : (
        quilt(3, 1)
      )}
    </>
  );
}

/** The plan, boxes and arrows, its left edge at `x`. */
function Whiteboard({ v, x }: { v: AtticView; x: number }) {
  return (
    <>
      <Px v={v} x={x} y={17} w={13} h={10} c={K.metalLt} />
      <Px v={v} x={x + 1} y={18} w={11} h={8} c={K.paper} />
      <Px v={v} x={x + 2} y={22} w={3} h={2} c={K.blue} />
      <Px v={v} x={x + 5} y={23} w={2} h={1} c={K.ink} />
      <Px v={v} x={x + 7} y={22} w={3} h={2} c={K.blue} />
      <Px v={v} x={x + 3} y={20} w={1} h={2} c={K.ink} />
      <Px v={v} x={x + 2} y={19} w={3} h={1} c={K.red} />
      <Px v={v} x={x + 9} y={19} w={1} h={1} c={K.ink} />
      <Px v={v} x={x + 10} y={19} w={1} h={1} c={K.green} />
    </>
  );
}

/** The pegboard from `x`, `w` wide, with its five tools hung at `at` cells in. */
function Pegboard({ v, x, w, at }: { v: AtticView; x: number; w: number; at: [number, number, number, number, number] }) {
  const tool = (dx: number, y: number, rows: string[]) => <Pix v={v} x={x + dx} y={y} rows={rows} ink={{ m: K.metalLt, w: K.wood, r: K.red, b: K.blue }} />;
  return (
    <>
      <Px v={v} x={x} y={16} w={w} h={12} c="oklch(0.64 0.06 70)" style={{ backgroundImage: "radial-gradient(circle, oklch(0.4 0.05 60 / 0.5) 18%, transparent 22%)", backgroundSize: `${2 * v.u}px ${2 * v.u}px` }} />
      {tool(at[0], 18, ["m.m", "mmm", ".m.", ".m.", ".m.", ".m.", "mmm", "m.m"])}
      {tool(at[1], 19, ["mmmm", "mmmm", ".w..", ".w..", ".w..", ".w..", ".w.."])}
      {tool(at[2], 19, [".m.", ".m.", ".m.", ".m.", "rrr", "rrr", "rrr"])}
      {tool(at[3], 22, ["wwmmmmmmm", "wwmmmmmmm", "ww..mmmmm"])}
      {tool(at[4], 19, ["m.m", "m.m", ".m.", "b.b", "b.b", "b.b"])}
    </>
  );
}

/** The soldering iron on the bench, its stand at `x`, smoking a little; it sparks while Codex works. */
function Iron({ v, x, working }: { v: AtticView; x: number; working: boolean }) {
  return (
    <>
      <Px v={v} x={x} y={11} w={5} h={1} c={K.metalDk} />
      <Px v={v} x={x + 1} y={12} w={4} h={1} c={K.red} />
      <Px v={v} x={x + 5} y={12} w={2} h={1} c={K.metalLt} />
      <Px v={v} x={x + 6} y={13} w={1} h={1} c={K.white} className="ap-wisp" style={{ "--u": `${v.u}px` } as CSSProperties} />
      <Px v={v} x={x + 6} y={13} w={1} h={1} c={K.white} className="ap-wisp" style={{ "--u": `${v.u}px`, "--d": "1.2s" } as CSSProperties} />
      {working && <Px v={v} x={x + 7} y={12} w={1} h={1} c={K.yellow} className="ap-blink" />}
    </>
  );
}

/** The lamp on its arm, its head at `x`, a cone of light down on the bench. */
function ArmLamp({ v, x }: { v: AtticView; x: number }) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute" style={{ ...box(v, x - 6, 11, 14, 5), background: "linear-gradient(oklch(0.95 0.06 90 / 0.4), oklch(0.95 0.06 90 / 0.1))", clipPath: "polygon(45% 0, 65% 0, 100% 100%, 0 100%)" }} />
      <Px v={v} x={x + 5} y={11} w={3} h={1} c={K.metalDk} />
      <Px v={v} x={x + 6} y={12} w={1} h={5} c={K.metalDk} />
      <Px v={v} x={x + 1} y={17} w={6} h={1} c={K.metalDk} />
      <Px v={v} x={x} y={15} w={3} h={2} c={K.amber} />
    </>
  );
}

/** The little helper, standing on the bench at `x`: tap and it hops, its eye lit for a moment. */
function Helper({ v, x, xmas, codex, say }: Omit<Props, "wake"> & { x: number }) {
  const [hop, setHop] = useState(0);
  const [lit, setLit] = useState(false);
  useEffect(() => {
    if (!hop) return;
    const t = setTimeout(() => setLit(false), 2600);
    return () => clearTimeout(t);
  }, [hop]);
  return (
    <>
      <div key={hop} className={hop ? "ap-hop" : undefined} style={{ "--u": `${v.u}px` } as CSSProperties}>
        <Pix
          v={v}
          x={x}
          y={11}
          rows={["...a....", "...s....", ".hhhhh..", ".hEhhh..", ".hhhhh..", "..nn....", "bbbbbb..", "bPPbbbw.", "bbbbbb.w", ".l..l..."]}
          ink={{ a: K.red, s: K.metalDk, h: K.brass, E: lit ? K.green : K.ink, n: K.metalDk, b: K.brassDk, P: K.metalLt, w: K.red, l: K.metalDk }}
        />
        {xmas && <Pix v={v} x={x + 1} y={19} rows={["...w", "..rr", ".rrr", "wwww"]} ink={{ w: K.white, r: K.red }} />}
      </div>
      <Hit
        v={v}
        x={x - 1}
        y={11}
        w={9}
        h={11}
        label="Wake the helper"
        onClick={() => {
          setHop((h) => h + 1);
          setLit(true);
          if (codex.home && !codex.asleep) say("It compiled! Mostly.");
        }}
      />
    </>
  );
}

/** A stool with its seat at `x`, `w` wide, legs in from either end. */
function Stool({ v, x, w }: { v: AtticView; x: number; w: number }) {
  return (
    <>
      <Px v={v} x={x} y={5} w={w} h={1} c={K.wood} />
      <Px v={v} x={x + 1} y={0} w={1} h={5} c={K.woodDk} />
      <Px v={v} x={x + w - 2} y={0} w={1} h={5} c={K.woodDk} />
      <Px v={v} x={x + 1} y={2} w={w - 2} h={1} c={K.woodDk} />
    </>
  );
}

/** The workbench from `x`, `w` wide: legs, a shelf low down, and the top at nine cells. */
function Bench({ v, x, w }: { v: AtticView; x: number; w: number }) {
  return (
    <>
      <Px v={v} x={x + 1} y={0} w={2} h={9} c={K.woodDk} />
      <Px v={v} x={x + w - 3} y={0} w={2} h={9} c={K.woodDk} />
      <Px v={v} x={x + 1} y={3} w={w - 2} h={1} c={K.woodDk} />
    </>
  );
}
function BenchTop({ v, x, w }: { v: AtticView; x: number; w: number }) {
  return (
    <>
      <Px v={v} x={x} y={9} w={w} h={1} c={K.wood} />
      <Px v={v} x={x} y={10} w={w} h={1} c={K.woodLt} />
    </>
  );
}

/**
 * Left to right, in the narrowest room (68 cells): the bed under the slope with the plan above it, Codex on its
 * stool, the bench (iron, helper, lamp; parts drawers on the shelf), the rack against the right wall.
 */
export function AtticRoom({ v, xmas, codex, say, wake }: Props) {
  const at = codexAt(codex.asleep);
  const working = codex.home && !codex.asleep;
  return (
    <>
      <Shell v={v} xmas={xmas} />
      <Whiteboard v={v} x={-34} />
      <Pegboard v={v} x={-5} w={26} at={[1, 5, 10, 13, 23]} />
      <Bed v={v} x={-34} xmas={xmas} codex={codex} wake={wake} />
      <Stool v={v} x={-15} w={9} />
      <Bench v={v} x={-3} w={26} />
      {/* The drawers of parts, on the bench's shelf */}
      <Px v={v} x={9} y={4} w={10} h={5} c={K.metal} />
      {[0, 1, 2].map((c) => (
        <span key={c}>
          <Px v={v} x={10 + c * 3} y={5} w={2} h={3} c={K.metalLt} />
          <Px v={v} x={10 + c * 3} y={6} w={2} h={1} c={[K.red, K.amber, K.blue][c]} />
        </span>
      ))}
      <BenchTop v={v} x={-3} w={26} />
      <Iron v={v} x={1} working={working} />
      <ArmLamp v={v} x={15} />
      <Helper v={v} x={9} xmas={xmas} codex={codex} say={say} />
      <Rack v={v} x={23} xmas={xmas} codex={codex} say={say} />
      {codex.home && !codex.asleep && <Me v={v} at={at} face="think" codex={codex} wake={wake} line={() => say(pick(LINES))} label="Codex, at the bench" />}
    </>
  );
}
