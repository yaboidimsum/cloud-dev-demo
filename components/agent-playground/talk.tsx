"use client";

// What the Claudes say, drawn above a whole scene so the bubbles can be laid out together. Each opens away
// from whoever it's talking to; one that would land on another goes up above it, with a line down to the
// one speaking.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { STREAM, THINK } from "@/components/claude-critters/bubble";
import { TYPE } from "./codex";
import type { Said } from "./house";

/** Someone who can talk: where the top of their head is, and which way their bubble should open. */
export type Speaker = { key: string; name: string; x: number; top: number; dir: 1 | -1; codex?: boolean };

const SPIN = ["·", "✢", "✳", "✶", "✻", "✽"];

/** The words arrive one at a time after a short think, the way Claude Code streams. */
function useWords(line: string) {
  const words = line.split(" ");
  const count = words.length;
  const [shown, setShown] = useState(-1);
  const [spin, setSpin] = useState(0);
  useEffect(() => {
    const turn = setInterval(() => setSpin((s) => s + 1), 120);
    let flow: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      clearInterval(turn);
      let n = 0;
      setShown(0);
      flow = setInterval(() => {
        n += 1;
        setShown(n);
        if (n >= count) clearInterval(flow);
      }, STREAM);
    }, THINK);
    return () => {
      clearInterval(turn);
      clearTimeout(start);
      clearInterval(flow);
    };
  }, [count]);
  return { words, shown, spin };
}

/** The whole line laid out from the start, each word fading in, so a bubble never grows while it streams. */
function Words({ line, words, shown }: { line: string; words: string[]; shown: number }) {
  return (
    <>
      <span className="sr-only">{line}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className={`transition-opacity duration-150 ${i < shown ? "opacity-100" : "opacity-0"}`}>
            {w}{" "}
          </span>
        ))}
      </span>
    </>
  );
}

function SmallBubble({ line }: { line: string }) {
  const { words, shown, spin } = useWords(line);
  return (
    <div className="max-w-[160px] rounded-lg bg-zinc-950 px-[0.75em] py-[0.55em] font-mono text-[10px] leading-[1.45] text-zinc-100 shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_6px_16px_-6px_rgb(0_0_0/0.45)]">
      <p className="flex gap-[0.6em]">
        <span aria-hidden="true" className="w-[1ch] shrink-0 text-[#d97757]">
          {shown < 0 ? SPIN[spin % SPIN.length] : "✻"}
        </span>
        <span className="min-w-0 text-pretty">
          <Words line={line} words={words} shown={shown} />
        </span>
      </p>
    </div>
  );
}

/** Codex types, a letter at a time, into a bubble already as big as the whole line. */
function CodexBubble({ line }: { line: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(line.length);
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= line.length) clearInterval(t);
    }, TYPE);
    return () => clearInterval(t);
  }, [line]);
  return (
    <div className="max-w-[160px] rounded-lg bg-zinc-950 px-[0.75em] py-[0.55em] font-mono text-[10px] leading-[1.45] text-zinc-100 shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_6px_16px_-6px_rgb(0_0_0/0.45)]">
      <p className="flex gap-[0.6em]">
        <span aria-hidden="true" className="w-[1ch] shrink-0 text-[oklch(0.8_0.17_150)]">›</span>
        <span className="grid min-w-0 text-pretty">
          <span className="sr-only">{line}</span>
          <span aria-hidden="true" className="invisible [grid-area:1/1]">{line}</span>
          <span aria-hidden="true" className="[grid-area:1/1]">
            {line.slice(0, n)}
            {n < line.length && "▍"}
          </span>
        </span>
      </p>
    </div>
  );
}

type Spot = { left: number; top: number; h: number };

export function Talk({ said, speakers, width }: { said: Said[]; speakers: Speaker[]; width: number }) {
  const lines = said.flatMap((s) => {
    const who = speakers.find((p) => p.key === s.key);
    return who ? [{ s, who }] : [];
  });
  return <Bubbles lines={lines} width={width} />;
}

// Room between a bubble and the head it belongs to.
const GAP = 6;

function Bubbles({ lines, width }: { lines: { s: Said; who: Speaker }[]; width: number }) {
  const els = useRef(new Map<number, HTMLDivElement>());
  const [spots, setSpots] = useState<Record<number, Spot>>({});

  // Lay every bubble out together, oldest first: open away from the partner, stay on stage, and go up
  // above any bubble already there.
  useLayoutEffect(() => {
    const placed: { left: number; top: number; w: number; h: number }[] = [];
    const next: Record<number, Spot> = {};
    for (const { s, who } of [...lines].sort((a, b) => a.s.n - b.s.n)) {
      const el = els.current.get(s.n);
      if (!el) continue;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const left = Math.min(Math.max(who.dir === 1 ? who.x - 12 : who.x + 12 - w, 4), Math.max(4, width - 4 - w));
      let top = who.top - GAP - h;
      for (let guard = 0; guard < 12; guard++) {
        const hit = placed.find((r) => left < r.left + r.w + 4 && r.left < left + w + 4 && top < r.top + r.h + 4 && r.top < top + h + 4);
        if (!hit) break;
        top = hit.top - 8 - h;
      }
      top = Math.max(2, top);
      placed.push({ left, top, w, h });
      next[s.n] = { left, top, h };
    }
    const same = Object.keys(next).length === Object.keys(spots).length && Object.entries(next).every(([k, v]) => spots[+k] && Math.abs(spots[+k].left - v.left) < 0.5 && Math.abs(spots[+k].top - v.top) < 0.5);
    if (!same) setSpots(next);
  }, [spots, lines, width]);

  return lines.map(({ s, who }) => {
    const at = spots[s.n];
    const left = at?.left ?? who.x - 12;
    const top = at?.top ?? who.top - 60;
    const tailX = Math.max(8, who.x - left);
    // Lifted above another bubble: a line down from its tail to the head it belongs to.
    const stem = at ? who.top - 2 - (at.top + at.h) : 0;
    return (
      <div
        key={s.n}
        ref={(el) => {
          if (el) els.current.set(s.n, el);
          else els.current.delete(s.n);
        }}
        className="pointer-events-none absolute w-max"
        style={{ left, top, zIndex: 960, visibility: at ? undefined : "hidden" }}
      >
        <div
          data-out={s.out || undefined}
          style={{ transformOrigin: `${tailX}px 100%` }}
          className="transition-[opacity,scale] duration-200 ease-out starting:scale-90 starting:opacity-0 data-out:scale-95 data-out:opacity-0 data-out:duration-150 data-out:ease-in motion-reduce:transition-opacity"
        >
          {who.codex ? <CodexBubble line={s.line} /> : <SmallBubble line={s.line} />}
          {stem > GAP && <div aria-hidden="true" className="absolute top-full w-0.5 bg-zinc-950" style={{ left: tailX - 1, height: stem }} />}
        </div>
      </div>
    );
  });
}
