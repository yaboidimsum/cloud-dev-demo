"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

export type School = { institution: string; degree: string; location: string; period: string; description: string[] };

/** What each school is known by here: a short name, its mark, its colour and the one fact that matters. */
type Look = { match: string; short: string; mark?: string; ratio: number; bg: string; edge: string; fact: string; factLabel: string };
const LOOK: Look[] = [
  {
    match: "Apple Developer Academy",
    short: "Apple Developer Academy",
    mark: "apple-developer-academy",
    ratio: 0.84,
    bg: "linear-gradient(160deg, oklch(0.3 0.01 260), oklch(0.18 0.01 260))",
    edge: "oklch(0.14 0.01 260)",
    fact: "1 of 100 scholars, first cohort",
    factLabel: "Scholarship",
  },
  {
    match: "Institut Teknologi Sepuluh Nopember",
    short: "ITS Surabaya",
    mark: "its",
    ratio: 1.84,
    bg: "linear-gradient(160deg, oklch(0.5 0.14 258), oklch(0.36 0.13 262))",
    edge: "oklch(0.3 0.11 262)",
    fact: "Cum Laude, GPA 3.73",
    factLabel: "Graduated",
  },
];
const years = (period: string) => {
  const ys = period.match(/\d{4}/g) ?? [];
  if (!ys.length) return "";
  return ys[0] === ys.at(-1) ? ys[0] : `${ys[0]}–${ys.at(-1)}`;
};
/** A school without a look of its own still gets a plain grey pass, rather than going missing. */
const lookOf = (s: School): Look =>
  LOOK.find((l) => s.institution.startsWith(l.match)) ?? {
    match: s.institution,
    short: s.institution,
    ratio: 1,
    bg: "linear-gradient(160deg, oklch(0.42 0.01 260), oklch(0.3 0.01 260))",
    edge: "oklch(0.24 0.01 260)",
    fact: s.location || years(s.period) || s.institution,
    factLabel: s.location ? "Where" : "When",
  };
const FRONT = 208; // px, the pass at rest
const DEPTH = 4; // px, the card's thickness
// Card-shaped slices through its thickness, kept just inside the faces: the edge you see as it turns.
const SLICES = Array.from({ length: 5 }, (_, i) => (i / 4 - 0.5) * DEPTH * 0.92);

/**
 * A Wallet pass that turns over like /card: in 3D, on the same spring, with an edge, a sheen and a
 * shadow that narrows as it turns. It grows with the turn to fit its back, so nothing is cut off.
 */
function Pass({ s }: { s: School }) {
  const look = lookOf(s);
  const still = useReducedMotion();
  const rotation = useMotionValue(0);
  const rest = useRef(0);
  const [side, setSide] = useState<"front" | "back">("front");
  const backH = useMotionValue(FRONT);
  const back = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = back.current!;
    const read = () => backH.set(Math.max(FRONT, node.offsetHeight));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(node);
    return () => watch.disconnect();
  }, [backH]);

  // Halfway round, halfway between the two heights.
  const height = useTransform([rotation, backH], ([a, b]: number[]) => FRONT + (b - FRONT) * ((1 - Math.cos((a * Math.PI) / 180)) / 2));
  const shadow = useTransform(rotation, (a) => Math.max(Math.abs(Math.cos((a * Math.PI) / 180)), 0.1));
  const sheen = useTransform(rotation, (a) => Math.abs(Math.sin((a * Math.PI) / 180)));
  const sheenX = useTransform(rotation, (a) => `${Math.cos((a * Math.PI) / 180) * 60}%`);
  // Each face also hides itself while it faces away, switching edge-on where it can't be seen.
  // backface-visibility alone isn't honoured everywhere (WebKit test builds show the back mirrored).
  const frontShown = useTransform(rotation, (a) => (Math.cos((a * Math.PI) / 180) >= 0 ? 1 : 0));
  const backShown = useTransform(frontShown, (v) => 1 - v);

  const turn = (instant = false) => {
    rest.current += 180;
    setSide(rest.current % 360 === 0 ? "front" : "back");
    if (instant || still) rotation.jump(rest.current);
    else animate(rotation, rest.current, { type: "spring", stiffness: 190, damping: 27 });
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    turn(true); // from the keyboard, straight over
  };

  const face = "absolute inset-0 overflow-hidden rounded-[18px]";
  return (
    // A div, not a button: WebKit flattens 3D inside a button, and both sides would show.
    <div
      role="button"
      tabIndex={0}
      aria-pressed={side === "back"}
      aria-label={`${[look.short + (s.degree ? `: ${s.degree}` : ""), years(s.period)].filter(Boolean).join(", ")}. ${side === "back" ? "Turn back" : "Turn over for details"}`}
      onClick={() => turn()}
      onKeyDown={key}
      className="relative cursor-pointer touch-manipulation rounded-[18px] transition-[scale] duration-150 ease-out select-none [perspective:1100px] [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
    >
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-[5%] top-[55%] -bottom-[3%] bg-black/30 blur-[18px]" style={{ scaleX: shadow }} />
      <motion.div className="relative [transform-style:preserve-3d]" style={{ rotateY: rotation, height }}>
        {SLICES.map((z) => (
          <div key={z} aria-hidden="true" className="absolute inset-0 rounded-[18px]" style={{ transform: `translateZ(${z}px)`, background: look.edge }} />
        ))}
        {/* Each face has its own depth: without a 3D transform of its own, WebKit shows the front through the back. */}
        <motion.div className={face} aria-hidden={side !== "front"} style={{ background: look.bg, transform: `translateZ(${DEPTH / 2}px)`, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", opacity: frontShown }}>
          <div className="flex h-[208px] flex-col p-4 text-white">
            <span className="flex items-center gap-2.5">
              {look.mark && (
                <span
                  aria-hidden="true"
                  className="block shrink-0 bg-white [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
                  style={{ width: Math.min(35, 22 * look.ratio), height: Math.min(35, 22 * look.ratio) / look.ratio, maskImage: `url(/experience/marks/${look.mark}.svg)` }}
                />
              )}
              <span className="line-clamp-2 min-w-0 text-[15px] leading-snug font-semibold">{look.short}</span>
              <span className="ml-auto shrink-0 text-[12px] whitespace-nowrap text-white/70 tabular-nums">{years(s.period)}</span>
            </span>
            <span className="mt-auto block text-[11px] tracking-[0.04em] text-white/65 uppercase">{look.factLabel}</span>
            <span className="line-clamp-2 block text-[22px] leading-tight font-semibold tracking-[-0.01em] text-balance">{look.fact}</span>
            <span className="mt-3 flex items-end justify-between gap-3 border-t border-white/15 pt-2.5">
              <span className="line-clamp-2 min-w-0 text-[13px] leading-snug text-white/85">{s.degree.split(",")[0]}</span>
              <span className="shrink-0 text-[12px] text-white/60">Tap for more</span>
            </span>
          </div>
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_25%,rgb(255_255_255/0.3)_50%,transparent_75%)]" style={{ opacity: sheen, x: sheenX }} />
        </motion.div>
        <motion.div className={face} aria-hidden={side !== "back"} style={{ background: look.bg, transform: `rotateY(180deg) translateZ(${DEPTH / 2}px)`, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", opacity: backShown }}>
          <div ref={back} className="p-4 text-white">
            <p className="text-[14px] leading-snug font-semibold text-pretty">{s.degree}</p>
            <p className="mt-0.5 text-[12px] text-white/70">
              {s.location} · {s.period.replace(" - ", " – ")}
            </p>
            <ul className="mt-3 space-y-2 text-[13px] leading-[1.45] text-pretty text-white/90">
              {s.description.map((d) => (
                <li key={d} className="flex gap-2">
                  <span aria-hidden="true" className="mt-[0.55em] size-1 shrink-0 rounded-full bg-white/50" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_25%,rgb(255_255_255/0.3)_50%,transparent_75%)]" style={{ opacity: sheen, x: sheenX }} />
        </motion.div>
      </motion.div>
    </div>
  );
}

export function Passes({ schools }: { schools: School[] }) {
  return (
    <ul className="grid items-start gap-3 sm:grid-cols-2">
      {schools.map((s) => (
        <li key={s.institution}>
          <Pass s={s} />
        </li>
      ))}
    </ul>
  );
}
