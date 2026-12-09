"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { B, DITHER, classColor, onFrame, packColor, reducedMotion, settleTime, skeletonJustShown, spring } from "@/lib/dither";

type Box = { x0: number; x1: number };

// Wraps text that replaces a dithered loading skeleton. Each word starts as a dithered block
// and wipes left to right on its own spring, a beat after the word before it, in reading order.
// Text that arrives with the page's HTML (no skeleton on screen) renders plain and never moves.
export function DitherText({ children, className = "" }: { children: ReactNode; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    if (!skeletonJustShown() || reducedMotion()) return;
    const el = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const cell = DITHER.cell;
    const r = el.getBoundingClientRect();
    // Nobody watches text arrive below the fold; leave it plain.
    if (r.bottom <= 0 || r.top >= innerHeight) return;
    const cols = Math.max(1, Math.ceil(r.width / cell));
    const rows = Math.max(1, Math.ceil(r.height / cell));
    const cellY = r.height / rows;

    // The box a text node is actually visible in: its nearest clipping ancestor (truncate,
    // line-clamp), or the wrapper. Words outside it were cut by the clamp and must not be painted.
    const clipFor = (node: Node) => {
      for (let p = node.parentElement; p && p !== el; p = p.parentElement)
        if (getComputedStyle(p).overflow !== "visible") return p.getBoundingClientRect();
      return r;
    };

    // Measure every word where it actually wrapped.
    const words: { left: number; right: number; top: number; bottom: number }[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const c = clipFor(n);
      for (const m of (n.textContent ?? "").matchAll(/\S+/g)) {
        range.setStart(n, m.index!);
        range.setEnd(n, m.index! + m[0].length);
        for (const w of range.getClientRects())
          if (w.left < c.right - 1 && w.right > c.left && w.top < c.bottom - 1 && w.bottom > c.top) words.push(w);
      }
    }
    if (!words.length) return;

    const cx = (v: number) => Math.max(0, Math.min(cols - 1, Math.floor((v - r.left) / cell)));
    const cy = (v: number) => Math.max(0, Math.min(rows - 1, Math.floor((v - r.top) / cellY)));
    const owner = new Int32Array(cols * rows).fill(-1);
    const inkable = new Uint8Array(cols * rows);
    const boxes: Box[] = words.map((w, i) => {
      const h = w.bottom - w.top;
      const b = { x0: cx(w.left), x1: cx(w.right - 0.01) };
      // Ink only across the x-height band, the way a line of text reads from a distance.
      const b0 = cy(w.top + h * 0.3), b1 = cy(w.bottom - h * 0.24);
      for (let y = cy(w.top); y <= cy(w.bottom - 0.01); y++)
        for (let x = b.x0; x <= b.x1; x++) {
          owner[y * cols + x] = i;
          if (y >= b0 && y <= b1) inkable[y * cols + x] = 1;
        }
      return b;
    });

    cv.width = cols;
    cv.height = rows;
    cv.style.width = `${r.width}px`;
    cv.style.height = `${r.height}px`;
    const data = ctx.createImageData(cols, rows);
    const buf = new Uint32Array(data.data.buffer);
    const ink = classColor(el, "text-muted-foreground/50");
    const paper = packColor(getComputedStyle(document.body).backgroundColor);
    const soft = DITHER.soft, inkAt = DITHER.ink * 1.3;
    // A beat per word, capped so a long abstract's cascade stays within 0.6s: this is the
    // content the reader came for, and the reveal must not outlast the wait it covers.
    const step = Math.min(DITHER.stagger * DITHER.spring * 0.3, 0.6 / boxes.length);
    const total = settleTime() + boxes.length * step;

    const draw = (t: number) => {
      for (let i = 0; i < buf.length; i++) {
        const o = owner[i];
        if (o < 0) {
          buf[i] = 0;
          continue;
        }
        const x = i % cols, y = (i / cols) | 0, th = B[y & 7][x & 7], b = boxes[o];
        const p = spring(t - o * step);
        const d = (x - b.x0) / (b.x1 - b.x0 + 1);
        buf[i] = p * (1 + soft) < d + th * soft ? (inkable[i] && th < inkAt ? ink : paper) : 0;
      }
      ctx.putImageData(data, 0, 0);
    };

    draw(0);
    cv.hidden = false;
    const start = performance.now();
    const stop = () => {
      off();
      ro.disconnect();
      cv.hidden = true;
    };
    const off = onFrame((now) => {
      const t = (now - start) / 1000;
      draw(t);
      if (t >= total) stop();
    });
    // The words were measured once; if the text reflows mid-decode, just show it.
    let first = true;
    const ro = new ResizeObserver(() => (first ? (first = false) : stop()));
    ro.observe(el);
    return stop;
  }, []);

  return (
    // Not `relative`: links inside may stretch an ::after over a positioned ancestor further up.
    // The canvas comes first and has no offsets, so it sits at the wrapper's top-left anyway.
    <div ref={wrap} className={className}>
      <canvas
        ref={canvas}
        hidden
        aria-hidden="true"
        className="pointer-events-none absolute [image-rendering:pixelated]"
      />
      {children}
    </div>
  );
}
