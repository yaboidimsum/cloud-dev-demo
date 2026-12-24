"use client";

// Codex on the playground's grid (the cells are copied from components/claude-critters/codex/codex.tsx),
// something that moves it along a route the way the Claudes' Walker does, and the lines it and the
// swift bring into the house.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { STREAM, THINK } from "@/components/claude-critters/bubble";
import { cover, Sprite } from "./decor";
import type { Agent, EventId, Said, Spot } from "./house";
import type { Pt, Route } from "./walker";

const INK: Record<string, string> = {
  B: "oklch(0.27 0.004 100)",
  T: "oklch(0.52 0.004 100)",
  S: "oklch(0.17 0.003 100)",
  W: "oklch(0.95 0 0)",
  G: "oklch(0.8 0.17 150)",
  A: "oklch(0.84 0.15 85)",
  R: "oklch(0.68 0.19 28)",
  Z: "oklch(0.62 0.01 250)",
};
type Cell = [number, number, string];
const CASE = (up: boolean): Cell[] => {
  const out: Cell[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 16; x++) {
      if (x >= 2 && x <= 13) out.push([x, y, y === 0 ? "T" : y === 7 || x === 2 || x === 13 ? "B" : "S"]);
      else if (up ? y === 1 || y === 2 : y === 4 || y === 5) out.push([x, y, "B"]);
    }
  return out;
};
const legRows = (rows: string[]): Cell[] => rows.flatMap((r, y) => [...r].flatMap((ch, x) => (ch === "." ? [] : [[x, y + 8, "B"] as Cell])));
const on = (ink: string, xy: [number, number][]): Cell[] => xy.map(([x, y]) => [x, y, ink]);
const CHEVRON: [number, number][] = [[4, 2], [5, 3], [4, 4]];
const P = {
  down: CASE(false),
  up: CASE(true),
  still: legRows(["...o.o....o.o...", "...o.o....o.o..."]),
  a: legRows(["...o.o....o.o...", ".....o......o..."]),
  b: legRows(["...o.o....o.o...", "...o......o....."]),
  prompt: on("W", CHEVRON),
  cursor: on("W", [[7, 4], [8, 4]]),
  think: on("W", [[5, 4], [7, 4], [9, 4]]),
  ok: on("G", [[4, 3], [5, 4], [6, 5], [7, 4], [8, 3], [9, 2], [10, 1]]),
  nit: on("A", [[7, 1], [8, 1], [7, 2], [8, 2], [7, 3], [8, 3], [7, 5], [8, 5]]),
  fail: on("R", [[6, 2], [9, 2], [7, 3], [8, 3], [7, 4], [8, 4], [6, 5], [9, 5]]),
  sleep: on("Z", [[6, 3], [7, 3], [8, 3], [8, 4], [7, 4], [6, 5], [7, 5], [8, 5]]),
  "code-a": on("W", [...CHEVRON, [7, 2], [8, 2], [9, 2], [10, 2], [7, 4], [8, 4]]),
  "code-b": on("W", [...CHEVRON, [7, 2], [8, 2], [9, 2], [10, 2], [7, 4], [8, 4], [9, 4], [10, 4], [11, 4]]),
  "code-c": on("W", [...CHEVRON, [7, 2], [8, 2], [7, 4], [8, 4], [9, 4]]),
};

function Cells({ cells }: { cells: Cell[] }) {
  const by = new Map<string, string>();
  for (const [x, y, ink] of cells) by.set(ink, (by.get(ink) ?? "") + `M${x} ${y}h1.02v1.02h-1.02z`);
  return [...by].map(([ink, d]) => <path key={ink} d={d} style={{ fill: INK[ink] }} />);
}

export type CodexFace = "prompt" | "think" | "ok" | "nit" | "fail" | "code" | "sleep";

/** Codex: a little terminal window with legs, the same 16 by 10 cells as a Claude. */
export function CodexArt({ u, face = "prompt", walking = false, hop = false, flip = false, up = false }: { u: number; face?: CodexFace; walking?: boolean; hop?: boolean; flip?: boolean; up?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 10"
      width={16 * u}
      height={10 * u}
      aria-hidden="true"
      shapeRendering="crispEdges"
      className="block overflow-visible drop-shadow-[0_2px_2px_rgb(0_0_0/0.18)]"
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
    >
      <Cells cells={up || hop ? P.up : P.down} />
      {hop ? (
        <Cells cells={P.a} />
      ) : walking ? (
        <>
          <g className="ap-step-a">
            <Cells cells={P.a} />
          </g>
          <g className="ap-step-b">
            <Cells cells={P.b} />
          </g>
        </>
      ) : (
        <Cells cells={P.still} />
      )}
      {face === "code" ? (
        (["a", "b", "c"] as const).map((k) => (
          <g key={k} className={`ap-code-${k}`}>
            <Cells cells={P[`code-${k}`]} />
          </g>
        ))
      ) : (
        <Cells cells={P[face]} />
      )}
      {face === "prompt" && (
        <g className="ap-blink">
          <Cells cells={P.cursor} />
        </g>
      )}
    </svg>
  );
}

/** A route for something `w` by `h`, drawn from its feet: one linear animation from point to point, facing the way it goes. */
function Mover({
  trip,
  since,
  at,
  w,
  h,
  face,
  z,
  children,
}: {
  /** The trip it's on, or null when it's standing at `at`. A new object starts a new trip. */
  trip: Route | null;
  since: number;
  at: Pt;
  w: number;
  h: number;
  face: 1 | -1;
  z?: number;
  children: (s: { facing: 1 | -1; moving: boolean; hop: boolean }) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [leg, setLeg] = useState<{ facing: 1 | -1; hop: boolean } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!trip || !el) return;
    let t = 0;
    const frames = trip.pts.map((p, i) => {
      if (i) t += trip.legs[i - 1].ms;
      // Stretched legs can sum to a hair over the trip (1.0000000000000002), which animate() refuses.
      return { transform: `translate3d(${p.x - w / 2}px, ${p.y - h}px, 0)`, offset: trip.ms ? Math.min(1, t / trip.ms) : 1 };
    });
    if (frames.length < 2) return;
    const late = Math.min(trip.ms, Math.max(0, Date.now() - since));
    const walk = el.animate(frames, { duration: Math.max(1, trip.ms), easing: "linear", fill: "forwards" });
    walk.currentTime = late;
    const turns: ReturnType<typeof setTimeout>[] = [];
    let s = 0;
    let facing: 1 | -1 = face;
    for (const l of trip.legs) {
      if (Math.abs(l.dx) >= 1) facing = l.dx < 0 ? -1 : 1;
      const f = facing;
      turns.push(setTimeout(() => setLeg({ facing: f, hop: l.hop }), Math.max(0, s - late)));
      s += l.ms;
    }
    turns.push(setTimeout(() => setLeg(null), Math.max(0, trip.ms - late)));
    return () => {
      walk.cancel();
      turns.forEach(clearTimeout);
      setLeg(null);
    };
    // A trip is a new object each time; `at` and `face` are where it ends up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip, since, w, h]);
  return (
    <div ref={ref} aria-hidden="true" className="absolute top-0 left-0" style={{ transform: `translate3d(${at.x - w / 2}px, ${at.y - h}px, 0)`, zIndex: z }}>
      {children({ facing: leg?.facing ?? face, moving: !!leg && !leg.hop, hop: !!leg?.hop })}
    </div>
  );
}

/** The house's own faces, read as what's on Codex's screen. */
const SCREEN: Record<string, CodexFace> = { open: "prompt", happy: "ok", squint: "code", wide: "nit", shut: "sleep", cross: "fail", dizzy: "think" };

/** Codex as one of the house's residents: the Claudes' Walker, with Codex drawn instead of a Claude. */
export function CodexWalker({ a, u, spot, face, plan, event, onTap, label }: { a: Agent; u: number; spot: Pt; face: 1 | -1; plan: (from: Spot, to: Spot) => Route; event: EventId; onTap?: () => void; label: string }) {
  const planNow = useRef(plan);
  planNow.current = plan;
  const [trip, setTrip] = useState<Route | null>(null);
  useLayoutEffect(() => {
    // A Claude's trip lasts `a.ms`; stretch Codex's route to match, so the house's timers line up.
    if (!a.walking || !a.from) return setTrip(null);
    const r = planNow.current(a.from, { room: a.room, seat: a.seat });
    const k = r.ms ? a.ms / r.ms : 1;

    setTrip({ ...r, ms: a.ms, legs: r.legs.map((l) => ({ ...l, ms: l.ms * k })) });
  }, [a.walking, a.from, a.room, a.seat, a.ms, a.since]);
  const tuck = a.walking ? null : cover(a.room, event);
  const Tag = onTap ? "button" : "div";
  return (
    <Mover trip={trip} since={a.since} at={spot} w={16 * u} h={10 * u} face={face} z={a.walking ? 800 : 2}>
      {({ facing, moving, hop }) => (
        <Tag
          {...(onTap ? { type: "button" as const, onClick: onTap, "aria-label": label } : {})}
          className={`relative block ${onTap ? "cursor-pointer before:absolute before:-inset-x-1.5 before:-inset-y-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" : ""}`}
        >
          <CodexArt u={u} face={a.walking ? "prompt" : (SCREEN[a.face] ?? "prompt")} walking={moving} hop={hop} flip={facing < 0} up={a.face === "happy"} />
          {tuck && <Sprite rows={tuck.rows} unit={u} className="pointer-events-none absolute left-0" style={{ top: tuck.top * u }} />}
        </Tag>
      )}
    </Mover>
  );
}

// ——— Lines ———

export const TYPE = 26; // ms a letter
const LINGER = 1600;
/** How long a line stays up: Codex types its own, a Claude streams words. */
export const lasts = (key: string, line: string) =>
  key === "codex" ? 300 + line.length * TYPE + LINGER : THINK + line.split(/\s+/).length * STREAM + Math.max(3200, line.split(/\s+/).length * 220);

/** Lines that Codex and the swift bring into the house, kept apart from the house's own. */
export function useLines() {
  const [said, setSaid] = useState<Said[]>([]);
  const n = useRef(100000);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, f: () => void) => void timers.current.push(window.setTimeout(f, ms));
  const say = (key: string, line: string) => {
    const id = ++n.current;
    setSaid((s) => [...s.map((x) => (x.key === key ? { ...x, out: true } : x)), { key, line, n: id, out: false }]);
    later(lasts(key, line), () => setSaid((s) => s.map((x) => (x.n === id ? { ...x, out: true } : x))));
    later(lasts(key, line) + 200, () => setSaid((s) => s.filter((x) => x.n !== id)));
    return lasts(key, line);
  };
  return { said, say, later };
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
