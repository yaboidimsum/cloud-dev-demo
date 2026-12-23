"use client";

import { useEffect, useRef, useState } from "react";
import { CardFront, SavedFront } from "@/components/nfc-card/card-faces";
import { Portrait } from "@/components/nfc-card/portrait";
import { contact } from "@/data/contact";
import type { Demo, DemoProps, Values } from "../types";

// The tap echo, rebuilt with all five directions from plans/card-echo-decision.md. The card
// arrives blank and echoes to the front; Save contact echoes to the saved face and back.

const ORIGIN_X = 0.911;
const ORIGIN_Y = 0.149;
const HOLD_MS = 2600;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const hue = (r: number, diag: number, p: number) => `oklch(0.7 0.16 ${Math.round(360 * ((r / diag + p * 0.3) % 1))})`;

type Face = "blank" | "card" | "saved";

const blank = <div aria-hidden="true" className="size-full rounded-[3.7cqw] bg-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" />;

function Checklist() {
  return (
    <ul className="absolute inset-y-[6cqw] left-[6.4cqw] grid content-center gap-[1.6cqw] rounded-[2cqw] bg-white/90 p-[3cqw] text-[3.2cqw] font-medium text-[#161616]">
      {["Name", "Role", "Email", "Links"].map((row) => (
        <li key={row} data-echo="" className="flex items-center gap-[1.6cqw] opacity-40 transition-opacity duration-150 data-[hit]:opacity-100">
          <span className="grid size-[4cqw] place-items-center rounded-full bg-[#161616] text-[2.6cqw] text-white">✓</span>
          {row}
        </li>
      ))}
    </ul>
  );
}

function View({ variant, values }: DemoProps) {
  const [layers, setLayers] = useState<Face[]>(["blank", "card"]);
  const host = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const v = values as Values;
  const speed = parseFloat(String(v.speed));
  const dur = +v.duration / speed;

  useEffect(() => {
    if (layers.length !== 1 || layers[0] !== "saved") return;
    const id = setTimeout(() => setLayers(["saved", "card"]), HOLD_MS);
    return () => clearTimeout(id);
  }, [layers]);

  useEffect(() => {
    if (layers.length !== 2) return;
    const [, to] = layers;
    const incoming = top.current!;
    const old = under.current!;
    const canvas = cv.current!;
    const ctx = canvas.getContext("2d")!;
    const w = host.current!.offsetWidth;
    const h = host.current!.offsetHeight;
    const dpr = devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ox = w * ORIGIN_X, oy = h * ORIGIN_Y, diag = Math.hypot(w, h);
    const box = host.current!.getBoundingClientRect();
    const targets = [...incoming.querySelectorAll<HTMLElement>("[data-echo]")].map((t) => {
      const r = t.getBoundingClientRect();
      const x = r.left + r.width / 2 - box.left, y = r.top + r.height / 2 - box.top;
      return { t, d: Math.hypot(x - ox, y - oy), edge: Math.min(x, y, w - x, h - y) };
    });
    const pitch = +v.pitch, size = pitch * +v.dot;
    const width = Math.min(w, h) * +v.depth * 0.55;
    const lead = variant === "Wipe" ? 0 : width * 1.6;
    const rMax = Math.hypot(ox, h - oy) + 2 * lead + width;
    const cols = Math.ceil(w / pitch), rows = Math.ceil(h / pitch);
    const edgeMax = Math.min(w, h) / 2 + width;
    const perim = 2 * (w + h);
    let raf = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const done = () => {
      ctx.clearRect(0, 0, w, h);
      incoming.style.clipPath = incoming.style.opacity = old.style.clipPath = old.style.zIndex = "";
      setLayers([to]);
    };
    if (reduce) {
      targets.forEach(({ t }) => (t.dataset.hit = ""));
      incoming.style.clipPath = "none";
      const id = setTimeout(done, 200);
      return () => clearTimeout(id);
    }
    // Edge flood clips the old face instead, so it sits on top while it shrinks away.
    if (variant === "Edge flood") {
      incoming.style.clipPath = "none";
      old.style.zIndex = "1";
    }
    if (variant === "Border lap") {
      incoming.style.clipPath = "none";
      incoming.style.opacity = "0";
    }

    const start = performance.now() + (layers[0] === "blank" ? 450 / speed : 0);
    const frame = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / dur));
      ctx.clearRect(0, 0, w, h);
      const fade = (1 - p) ** 1.1;

      if (variant === "Edge flood") {
        // The old face shrinks to the middle while colour floods in from every edge.
        const R = easeOut(p) * edgeMax;
        old.style.clipPath = `inset(${R}px round 3.7cqw)`;
        targets.forEach(({ t, edge }) => R >= edge && (t.dataset.hit = ""));
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const cx = (i + 0.5) * pitch, cy = (j + 0.5) * pitch;
            const e = Math.min(cx, cy, w - cx, h - cy);
            if (Math.exp(-(((e - R) / (width * 1.4)) ** 2)) * (0.4 + fade) > BAYER[(j % 4) * 4 + (i % 4)]) {
              ctx.fillStyle = hue(e, diag / 4, p);
              ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
            }
          }
      } else if (variant === "Border lap") {
        // A light runs once around the edge; the new face fades in behind it.
        const at = easeOut(p) * perim;
        for (let k = 0; k < 40; k++) {
          const s = at - k * 3;
          if (s < 0) break;
          const [x, y] = s < w ? [s, 1] : s < w + h ? [w - 1, s - w] : s < 2 * w + h ? [w - (s - w - h), h - 1] : [1, h - (s - 2 * w - h)];
          ctx.globalAlpha = 1 - k / 40;
          ctx.fillStyle = hue(s, perim / 2, p);
          ctx.fillRect(x - size, y - size, size * 2, size * 2);
        }
        ctx.globalAlpha = 1;
        incoming.style.opacity = String(Math.max(0, (p - 0.5) * 2));
        if (p >= 1) targets.forEach(({ t }) => (t.dataset.hit = ""));
      } else {
        // Dissolve, Wipe and Checklist: a dotted ring from the contactless mark.
        const R = easeOut(p) * rMax;
        const edge = R + lead;
        incoming.style.clipPath = `circle(${edge}px at ${ox}px ${oy}px)`;
        targets.forEach(({ t, d }) => R - lead * 0.5 >= d && (t.dataset.hit = ""));
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const cx = (i + 0.5) * pitch, cy = (j + 0.5) * pitch;
            const r = Math.hypot(cx - ox, cy - oy);
            const th = BAYER[(j % 4) * 4 + (i % 4)];
            if (lead && 1 - Math.abs(r - edge) / lead > th) {
              ctx.fillStyle = "#fff";
              ctx.fillRect(i * pitch, j * pitch, pitch, pitch);
            }
            if (Math.exp(-(((r - R) / width) ** 2)) * fade > th) {
              ctx.fillStyle = hue(r, diag, p);
              ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
            }
          }
      }
      if (p < 1) raf = requestAnimationFrame(frame);
      else done();
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
    };
  }, [layers, variant, dur, speed, v.pitch, v.dot, v.depth]);

  const face = (f: Face) =>
    f === "blank" ? blank : f === "saved" ? <SavedFront contact={contact} /> : (
      <div className="relative size-full">
        <CardFront contact={contact} portrait={<Portrait className="block size-full" />} />
        {variant === "Checklist" && <Checklist />}
      </div>
    );

  const busy = layers.length === 2 || layers[0] !== "card";
  return (
    <div className="grid place-items-center gap-6 rounded-xl border border-border bg-background px-4 py-10">
      <div className="w-full max-w-[23rem] [container-type:inline-size]">
        <div ref={host} className="relative aspect-[85.6/54] w-full overflow-hidden rounded-[3.7cqw]">
          {layers.map((f, i) => {
            const isTop = layers.length === 2 && i === 1;
            return (
              <div
                key={f}
                ref={isTop ? top : layers.length === 2 ? under : undefined}
                className="absolute inset-0"
                style={isTop && variant !== "Edge flood" && variant !== "Border lap" ? { clipPath: `circle(0px at ${ORIGIN_X * 100}% ${ORIGIN_Y * 100}%)` } : undefined}
                aria-hidden={isTop || undefined}
              >
                {face(f)}
              </div>
            );
          })}
          <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full rounded-[3.7cqw]" />
        </div>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => setLayers(["card", "saved"])}
        className="h-12 min-w-44 cursor-pointer rounded-lg bg-primary px-5 text-base font-medium text-primary-foreground transition-[scale,opacity] duration-150 active:scale-[0.96] disabled:cursor-default disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Save contact
      </button>
    </div>
  );
}

const RING = ["Dissolve", "Wipe", "Checklist"];

export const cardEcho: Demo = {
  variants: ["Dissolve", "Edge flood", "Border lap", "Wipe", "Checklist"],
  motion: true,
  controls: [
    { key: "speed", label: "Speed", type: "select", options: ["1x", "0.5x", "0.25x"], value: "1x" },
    { key: "duration", label: "Duration", type: "range", min: 400, max: 2600, step: 50, value: 1300, unit: "ms" },
    { key: "depth", label: "Ring depth", type: "range", min: 0.1, max: 0.6, step: 0.02, value: 0.3, only: [...RING, "Edge flood"] },
    { key: "pitch", label: "Dot pitch", type: "range", min: 3, max: 10, step: 1, value: 5, unit: "px" },
    { key: "dot", label: "Dot size", type: "range", min: 0.3, max: 1, step: 0.05, value: 0.6 },
  ],
  View,
};
