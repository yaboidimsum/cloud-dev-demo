"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { B, classColor, onFrame, packColor, reducedMotion, settleTime, spring } from "@/lib/dither";
import type { ProtoData } from "../data";
import type { Demo, DemoProps, Values } from "../types";

// The dithered loading prototype, rebuilt from plans/dither-loading-decision.md. Rows "arrive"
// one after another, like a slow network; every number in lib/dither.ts is on the panel.

type Cfg = {
  cell: number;
  ink: number;
  dur: number;
  bounce: number;
  soft: number;
  stagger: number;
  speed: number;
};

const cfgOf = (v: Values): Cfg => ({
  cell: +v.cell,
  ink: +v.ink,
  dur: +v.duration,
  bounce: +v.bounce,
  soft: +v.soft,
  stagger: +v.stagger,
  speed: parseFloat(String(v.speed)),
});

const scan = (y: number, t: number) => {
  const s = ((t * 300) % 1700) - 300;
  return Math.exp(-(((y - s) / 110) ** 2));
};

// A canvas over `host`, one pixel per dither cell, driven by the shared frame loop.
function useCells(
  host: React.RefObject<HTMLElement | null>,
  canvas: React.RefObject<HTMLCanvasElement | null>,
  cell: number,
  paint: (ctx: { cols: number; rows: number; buf: Uint32Array; top: number; host: HTMLElement }, t: number) => boolean,
  speed: number,
) {
  useLayoutEffect(() => {
    const el = host.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const r = el.getBoundingClientRect();
    const cols = Math.max(1, Math.ceil(r.width / cell));
    const rows = Math.max(1, Math.ceil(r.height / cell));
    cv.width = cols;
    cv.height = rows;
    cv.style.width = `${cols * cell}px`;
    cv.style.height = `${rows * cell}px`;
    const data = ctx.createImageData(cols, rows);
    const buf = new Uint32Array(data.data.buffer);
    const top = r.top - (el.closest("section")?.getBoundingClientRect().top ?? 0);
    const start = performance.now();
    const off = onFrame((now) => {
      const done = paint({ cols, rows, buf, top, host: el }, ((now - start) / 1000) * speed);
      ctx.putImageData(data, 0, 0);
      if (done) {
        off();
        cv.hidden = true;
      }
    });
    return off;
    // Remounted by the harness on every switch and replay; controls restart it too.
  }, [host, canvas, cell, paint, speed]);
}

function ImageCover({ src, arrive, mode, cfg }: { src: string; arrive: number; mode: string; cfg: Cfg }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const colors = useRef<{ ink: number; paper: number } | null>(null);
  useCells(
    box,
    cv,
    cfg.cell,
    ({ cols, rows, buf, top, host }, t) => {
      colors.current ??= { ink: classColor(host, "text-muted-foreground/40"), paper: classColor(host, "text-muted") };
      const { ink, paper } = colors.current;
      const tr = t - arrive;
      if (tr < 0 || reducedMotion()) {
        for (let y = 0; y < rows; y++) {
          const v = cfg.ink * (0.35 + 1.3 * scan(top + y * cfg.cell, t));
          for (let x = 0; x < cols; x++) buf[y * cols + x] = B[y & 7][x & 7] < v ? ink : paper;
        }
        return tr >= 0;
      }
      const cx = cols / 2, cy = rows / 2, far = Math.hypot(cx, cy);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const th = B[y & 7][x & 7];
          let p: number, d: number;
          if (mode === "Curtain") {
            p = spring(tr - (x / cols) * 0.5 * cfg.dur, cfg.dur, cfg.bounce);
            d = y / rows;
          } else if (mode === "Iris") {
            p = spring(tr, cfg.dur, cfg.bounce);
            d = Math.hypot(x - cx, y - cy) / far;
          } else {
            p = spring(tr, cfg.dur, cfg.bounce);
            d = y / rows;
          }
          buf[y * cols + x] = p * (1 + cfg.soft) < d + th * cfg.soft ? paper : 0;
        }
      return tr >= settleTime(cfg.dur, cfg.bounce) + (mode === "Curtain" ? 0.5 * cfg.dur : 0);
    },
    cfg.speed,
  );
  return (
    <div ref={box} className="relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-md bg-muted sm:w-40">
      <Image src={src} alt="" fill sizes="160px" className="object-cover" />
      <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 [image-rendering:pixelated]" />
    </div>
  );
}

type Word = { x0: number; x1: number; y0: number; y1: number; b0: number; b1: number; line: number };

function TextBlock({ arrive, mode, cfg, children }: { arrive: number; mode: string; cfg: Cfg; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const state = useRef<{ words: Word[]; lines: { y0: number; y1: number; x1: number }[]; ink: number; paper: number; shown: boolean } | null>(null);

  useCells(
    box,
    cv,
    cfg.cell,
    ({ cols, rows, buf, top, host }, t) => {
      if (!state.current) {
        const r = host.getBoundingClientRect();
        const cx = (v: number) => Math.max(0, Math.min(cols - 1, Math.floor((v - r.left) / cfg.cell)));
        const cy = (v: number) => Math.max(0, Math.min(rows - 1, Math.floor((v - r.top) / cfg.cell)));
        const words: Word[] = [];
        const walker = document.createTreeWalker(text.current!, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        let lastTop = -1, line = -1;
        for (let n = walker.nextNode(); n; n = walker.nextNode())
          for (const m of (n.textContent ?? "").matchAll(/\S+/g)) {
            range.setStart(n, m.index!);
            range.setEnd(n, m.index! + m[0].length);
            for (const w of range.getClientRects()) {
              if (Math.abs(w.top - lastTop) > 2) {
                line++;
                lastTop = w.top;
              }
              const h = w.bottom - w.top;
              words.push({ x0: cx(w.left), x1: cx(w.right - 0.01), y0: cy(w.top), y1: cy(w.bottom - 0.01), b0: cy(w.top + h * 0.3), b1: cy(w.bottom - h * 0.24), line });
            }
          }
        const lines = Array.from({ length: line + 1 }, (_, i) => {
          const ws = words.filter((w) => w.line === i);
          return { y0: ws[0].b0, y1: ws[0].b1, x1: Math.max(...ws.map((w) => w.x1)) };
        });
        state.current = {
          words,
          lines,
          ink: classColor(host, "text-muted-foreground/50"),
          paper: packColor(getComputedStyle(host.closest("[data-paper]")!).backgroundColor),
          shown: false,
        };
      }
      const s = state.current;
      const tr = t - arrive;
      const loading = tr < 0;
      if (!loading && !s.shown) {
        text.current!.style.visibility = "visible";
        s.shown = true;
      }
      buf.fill(0);
      if (!loading && (mode !== "Decode" || reducedMotion())) return true;

      const inkAt = cfg.ink * 1.3;
      const band = (y: number) => 0.6 + 0.8 * scan(top + y * cfg.cell, t);
      if (loading && mode === "Bars") {
        // Generic bars: full, full, 60%, whatever the real text is.
        s.lines.forEach((l, i) => {
          const end = Math.floor((cols - 1) * (i === s.lines.length - 1 ? 0.6 : 1));
          for (let y = l.y0; y <= l.y1; y++) for (let x = 0; x <= end; x++) if (B[y & 7][x & 7] < inkAt * band(y)) buf[y * cols + x] = s.ink;
        });
        return false;
      }
      if (loading && mode === "Silhouette") {
        s.lines.forEach((l) => {
          for (let y = l.y0 - 1; y <= l.y1 + 1; y++) for (let x = 0; x <= l.x1; x++) if (B[y & 7][x & 7] < Math.min(1, inkAt * 2.2) * band(y)) buf[y * cols + x] = s.ink;
        });
        return false;
      }
      // Words and Decode share the shapes; Decode then wipes each word on its own spring.
      const step = Math.min(cfg.stagger * cfg.dur * 0.3, 0.6 / s.words.length);
      s.words.forEach((w, i) => {
        const p = loading ? 0 : spring(tr - i * step, cfg.dur, cfg.bounce);
        for (let y = w.y0; y <= w.y1; y++)
          for (let x = w.x0; x <= w.x1; x++) {
            const th = B[y & 7][x & 7];
            const d = (x - w.x0) / (w.x1 - w.x0 + 1);
            if (p * (1 + cfg.soft) < d + th * cfg.soft) buf[y * cols + x] = y >= w.b0 && y <= w.b1 && th < inkAt * (loading ? band(y) : 1) ? s.ink : s.paper;
          }
      });
      return !loading && tr >= settleTime(cfg.dur, cfg.bounce) + s.words.length * step;
    },
    cfg.speed,
  );

  return (
    <div ref={box} className="relative min-w-0 flex-1">
      <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 [image-rendering:pixelated]" />
      <div ref={text} style={{ visibility: "hidden" }}>
        {children}
      </div>
    </div>
  );
}

function View({ variant, values, data }: DemoProps<ProtoData>) {
  const cfg = cfgOf(values);
  const images = values.part === "Images";
  const load = +values.load;
  const rows = data.projects.slice(0, 4);
  // Each row arrives a little after the one before; Press waits for the last.
  const arrive = (i: number) => load * (0.55 + 0.45 * i);
  const last = arrive(rows.length - 1);
  return (
    <div data-paper className="rounded-xl border border-border bg-background p-4 sm:p-6">
      {/* Any control change restarts the load, so the canvases are measured fresh. */}
      <ul key={JSON.stringify(values)} className="divide-y divide-border">
        {rows.map((p, i) => (
          <li key={p.slug} className="flex gap-4 py-4">
            <ImageCover
              src={p.src}
              arrive={images ? (variant === "Press" ? last : arrive(i)) : 0}
              mode={images ? variant : "Straight"}
              cfg={cfg}
            />
            <TextBlock arrive={images ? (variant === "Press" ? last : arrive(i)) : arrive(i)} mode={images ? "Decode" : variant} cfg={cfg}>
              <p className="text-base font-medium text-foreground">{p.title}</p>
              <p className="mt-1 line-clamp-3 text-sm text-pretty text-muted-foreground">{p.abstract}</p>
            </TextBlock>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const dither: Demo<ProtoData> = {
  notes: {
    Straight: { status: "Kept", text: "one spring drives a dithered edge top to bottom, as each image arrives." },
    Decode: { status: "Kept", text: "each word starts as a dithered block and wipes left to right, a beat after the one before." },
  },
  variants: (v) => (v.part === "Images" ? ["Straight", "Curtain", "Iris", "Press"] : ["Decode", "Words", "Bars", "Silhouette"]),
  motion: true,
  controls: [
    { key: "part", label: "Part", type: "select", options: ["Images", "Text"], value: "Images" },
    { key: "speed", label: "Speed", type: "select", options: ["1x", "0.5x", "0.25x"], value: "1x" },
    { key: "load", label: "Network delay per row", type: "range", min: 0.3, max: 3, step: 0.1, value: 1.2, unit: "s" },
    { key: "cell", label: "Cell", type: "range", min: 2, max: 8, step: 1, value: 4, unit: "px" },
    { key: "ink", label: "Ink", type: "range", min: 0.1, max: 0.7, step: 0.05, value: 0.35 },
    { key: "duration", label: "Spring duration", type: "range", min: 0.2, max: 1.6, step: 0.05, value: 0.6, unit: "s" },
    { key: "bounce", label: "Spring bounce", type: "range", min: 0, max: 0.5, step: 0.05, value: 0.15 },
    { key: "soft", label: "Edge softness", type: "range", min: 0, max: 0.8, step: 0.05, value: 0.3 },
    { key: "stagger", label: "Decode stagger", type: "range", min: 0, max: 1, step: 0.05, value: 0.35, only: ["Decode"] },
  ],
  View,
};
