"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { AxenMark, HitchMark, OatsMark, StellaMark } from "./marks";

export type Item = { slug: string; title: string; abstract: string; year: string; src: string };

const edge = "-outline-offset-1 outline-1 outline-black/10 dark:outline-white/10";
const cover = "after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring";

// Short names and one plain line each, from the projects' own pages.
const WORK = {
  "hitch-ride-proposal": { name: "Hitch", line: "Ride offers sent over iMessage", bg: "#053b31", shot: "/portfolio/projects/hitch/image-2.jpg", pos: "50% 62%" },
  "bisindo-sign-language-coreml": { name: "Stella", line: "Learn Bisindo sign language, on device", bg: "#002d7c", shot: "/portfolio/projects/bisindo-coreml/image-3.jpg", pos: "50% 50%" },
  "challenge-2-rujak-meal": { name: "Oats & Nads", line: "New flavours for the same old oatmeal", bg: "#f5ead0", shot: "/portfolio/projects/challenge-2/image-1.jpg", pos: "50% 50%" },
  "axen-software": { name: "Axen", line: "Website for a software house", bg: "#141413", shot: "/portfolio/projects/axen-software/header.png", pos: "50% 0%" },
} as const;
type Slug = keyof typeof WORK;
const of = (i: Item) => WORK[i.slug as Slug];

// 1. Now — the live list.
export function Now({ items }: { items: Item[] }) {
  return (
    <ul className="space-y-1">
      {items.map((p) => (
        <li key={p.slug} className="group relative -mx-2 flex items-center gap-4 rounded-lg px-2 py-2.5 transition-colors duration-150 hover:bg-secondary active:bg-secondary">
          <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
            <Image src={p.src} alt="" fill sizes="80px" className={`object-cover ${edge}`} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-medium text-foreground"><Link href={`/projects/${p.slug}`} className={cover}>{p.title}</Link></h3>
            <p className="truncate text-sm text-muted-foreground">{p.abstract}</p>
          </div>
          <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{p.year}</span>
        </li>
      ))}
    </ul>
  );
}

function Grid({ items, children }: { items: Item[]; children: (i: Item) => ReactNode }) {
  return (
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
      {items.map((p) => (
        <li key={p.slug} className="group relative">
          <div className={`relative aspect-video overflow-hidden rounded-xl transition-[scale] duration-150 ease-out group-active:scale-[0.985] ${edge}`} style={{ background: of(p).bg }}>
            <div className="@container absolute inset-0 grid grid-rows-[minmax(0,1fr)] place-items-center">{children(p)}</div>
          </div>
          <h3 className="mt-3 text-[15px] font-medium text-foreground"><Link href={`/projects/${p.slug}`} className={cover}>{of(p).name}</Link></h3>
          <p className="text-sm text-muted-foreground">{of(p).line}</p>
        </li>
      ))}
    </ul>
  );
}

// 2. Covers — each project gets its own ground: a dithered map, a tracked hand, plain paper,
// plain black. On hover the logo does the thing the project is about.
const HAND = [[3, 9], [2, 8], [1, 7], [0, 6], [2, 5], [2, 4], [2, 3], [2, 2], [3, 5], [3, 4], [3, 3], [3, 1], [4, 5], [4, 4], [4, 3], [4, 2], [5, 6], [5, 5], [5, 4], [5, 3]];
const BONES = [[0, 1, 2, 3], [0, 4, 5, 6, 7], [0, 8, 9, 10, 11], [0, 12, 13, 14, 15], [0, 16, 17, 18, 19]];
const at = (hand: 0 | 1, [x, y]: number[]) => (hand ? [28.5 - 2 - x, 15 - 2 - y + 0] : [2 + x, 2 + y]);
function HandGrid() {
  return (
    <svg viewBox="0 0 28.5 16" aria-hidden="true" className="absolute inset-0 size-full">
      {Array.from({ length: 27 * 15 }, (_, i) => {
        const x = (i % 27) + 1.25, y = Math.floor(i / 27) + 1;
        return x > 9.5 && x < 19 && y > 2.5 && y < 13.5 ? null : <circle key={i} cx={x} cy={y} r="0.09" fill="#fff" opacity="0.34" />;
      })}
      {([0, 1] as const).map((h) => (
        <g key={h}>
          {BONES.map((b, k) => <polyline key={k} points={b.map((n) => at(h, HAND[n]).map((v, j) => (j ? v : Math.round(v - 0.25) + 0.25)).join(",")).join(" ")} fill="none" stroke="#00b0ba" strokeWidth="0.1" opacity="0.8" />)}
          {HAND.map((p, k) => { const [x, y] = at(h, p); return <circle key={k} cx={Math.round(x - 0.25) + 0.25} cy={y} r="0.24" fill="#fff" />; })}
        </g>
      ))}
    </svg>
  );
}
export function Covers({ items }: { items: Item[] }) {
  const art: Record<Slug, ReactNode> = {
    "hitch-ride-proposal": (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element -- 1-bit art, scaled without smoothing */}
        <img src="/portfolio/projects/hitch/cover-map.png" alt="" className="absolute inset-0 size-full object-cover [image-rendering:pixelated]" />
        <HitchMark className="relative h-[42%] overflow-visible" />
      </>
    ),
    "bisindo-sign-language-coreml": <><HandGrid /><StellaMark className="relative h-[46%] overflow-visible" /></>,
    "challenge-2-rujak-meal": <OatsMark className="h-[74%] overflow-visible" />,
    "axen-software": (
      <span className="flex items-center gap-[0.5em] text-[clamp(1.6rem,9cqw,2.25rem)] font-semibold tracking-[-0.03em] text-white">
        <AxenMark className="h-[0.86em]" />Axen
      </span>
    ),
  };
  return <Grid items={items}>{(p) => art[p.slug as Slug]}</Grid>;
}

// 3. Tiles — four app icons in a row. Smallest footprint, nothing but the mark.
export function Tiles({ items }: { items: Item[] }) {
  const art: Record<Slug, ReactNode> = {
    "hitch-ride-proposal": <HitchMark className="w-[54%] overflow-visible" />,
    "bisindo-sign-language-coreml": <StellaMark className="w-[52%] overflow-visible" />,
    "challenge-2-rujak-meal": <OatsMark bowlOnly className="w-[66%]" />,
    "axen-software": <AxenMark className="w-[46%] translate-x-[4%]" />,
  };
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-4">
      {items.map((p) => (
        <li key={p.slug} className="group relative">
          <div className={`grid aspect-square place-items-center overflow-hidden rounded-[22%] transition-[scale] duration-150 ease-out group-active:scale-[0.97] [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[40%] ${edge}`} style={{ background: of(p).bg }}>{art[p.slug as Slug]}</div>
          <h3 className="mt-3 text-[15px] font-medium text-foreground"><Link href={`/projects/${p.slug}`} className={cover}>{of(p).name}</Link></h3>
          <p className="text-[13px] leading-snug text-pretty text-muted-foreground">{of(p).line}</p>
        </li>
      ))}
    </ul>
  );
}

// 4. Reveal — a flat, one-ink cover. Point at it and the colour breaks up in the site's own
// dither pattern to show the real product; leave and it fills back in from where it was.
const BAYER = (() => {
  let m = [[0]];
  while (m.length < 8) m = [...m.map((r) => [...r.map((v) => 4 * v), ...r.map((v) => 4 * v + 2)]), ...m.map((r) => [...r.map((v) => 4 * v + 3), ...r.map((v) => 4 * v + 1)])];
  return m.map((r) => r.map((v) => (v + 0.5) / 64));
})();
const INK: Record<Slug, { ground: string; ink: string; mark: (ink: string) => ReactNode }> = {
  "hitch-ride-proposal": { ground: "#ff785b", ink: "#053b31", mark: (c) => <HitchMark ink={c} className="h-[44%]" /> },
  "bisindo-sign-language-coreml": { ground: "#00a6b0", ink: "#fff", mark: (c) => <StellaMark ink={c} className="h-[50%]" /> },
  "challenge-2-rujak-meal": { ground: "#f3cc40", ink: "#005f00", mark: (c) => <OatsMark ink={c} bowlOnly className="h-[56%]" /> },
  "axen-software": { ground: "#ff5c1f", ink: "#fff", mark: (c) => <AxenMark ink={c} className="h-[36%] translate-x-[4%]" /> },
};
function RevealCover({ slug }: { slug: Slug }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const { ground, ink, mark: draw } = INK[slug];
  useEffect(() => {
    const el = root.current!, cv = canvas.current!, li = el.closest("li")!;
    const g = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let t = 0, to = 0, raf = 0, last = 0;
    const W = (cv.width = 48), H = (cv.height = 27);
    const paint = () => {
      g.clearRect(0, 0, W, H);
      g.fillStyle = ground;
      // Sweeps from the bottom left, with the dither softening the front.
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const d = (x / W + 1 - y / H) / 2;
        if (t * 1.6 - d * 0.6 < BAYER[y % 8][x % 8]) g.fillRect(x, y, 1, 1);
      }
      mark.current!.style.opacity = String(Math.max(0, 1 - t * 2.4));
    };
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      t = to > t ? Math.min(to, t + dt / 0.36) : Math.max(to, t - dt / 0.28);
      paint();
      raf = t === to ? 0 : requestAnimationFrame(step);
    };
    const go = (v: number) => {
      to = v;
      if (still.matches) { t = v; paint(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    const enter = (e: PointerEvent) => e.pointerType === "mouse" && go(1);
    const leave = () => go(0);
    const focus = (e: FocusEvent) => (e.target as HTMLElement).matches(":focus-visible") && go(1);
    paint();
    li.addEventListener("pointerenter", enter); li.addEventListener("pointerleave", leave);
    li.addEventListener("focusin", focus); li.addEventListener("focusout", leave);
    return () => {
      cancelAnimationFrame(raf);
      li.removeEventListener("pointerenter", enter); li.removeEventListener("pointerleave", leave);
      li.removeEventListener("focusin", focus); li.removeEventListener("focusout", leave);
    };
  }, [ground]);
  return (
    <div ref={root} className="absolute inset-0" style={{ background: ground }}>
      <Image src={WORK[slug].shot} alt="" fill sizes="(min-width: 640px) 350px, 90vw" className="object-cover" style={{ objectPosition: WORK[slug].pos }} />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full [image-rendering:pixelated]" />
      <div ref={mark} className="absolute inset-0 grid grid-rows-[minmax(0,1fr)] place-items-center [&_*]:!transform-none">{draw(ink)}</div>
    </div>
  );
}
export const Reveal = ({ items }: { items: Item[] }) => <Grid items={items}>{(p) => <RevealCover slug={p.slug as Slug} />}</Grid>;
