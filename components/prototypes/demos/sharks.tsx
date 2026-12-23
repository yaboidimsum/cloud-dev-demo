"use client";

import { useEffect, useRef } from "react";
import { OceanEngine } from "@/lib/ascii-sharks/engine";
import type { ProtoData } from "../data";
import type { Demo, DemoProps } from "../types";

// The ASCII ocean behind a slice of the real page, in a box instead of the whole viewport.
function View({ variant, values, data }: DemoProps<ProtoData>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  const fish = +values.fish, sharks = +values.sharks, speed = +values.speed, cell = +values.cell;

  useEffect(() => {
    const engine = new OceanEngine(
      canvas.current!,
      Array.from({ length: sharks }, (_, i) => ({ kind: "classic" as const, size: 1 - i * 0.12 })),
      {
        fish,
        theme: dark ? "dark" : "light",
        stage: "full",
        pointer: variant === "Reactive",
        clearCentre: false,
        smooth: variant !== "Brisk",
        cellSize: cell,
      },
    );
    engine.timeScale = speed;
    return () => engine.destroy();
  }, [variant, fish, sharks, speed, cell, dark]);

  const tide = variant === "Tide";
  return (
    <div className="relative isolate h-[560px] overflow-hidden rounded-xl border border-border bg-background">
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 -z-10 w-full font-mono select-none ${tide ? "bottom-0 h-[38%] [mask-image:linear-gradient(to_bottom,transparent,black_45%)]" : "top-0 h-full"}`}
        style={{ opacity: +values.opacity, mixBlendMode: dark ? "screen" : "multiply" }}
      />
      <div className="p-6 sm:p-8">
        <h1 className="text-3xl font-medium text-foreground">Projects</h1>
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {data.projects.slice(0, 5).map((p) => (
            <li key={p.slug} className="py-3">
              <a href={`/projects/${p.slug}`} className="text-base font-medium text-foreground underline-offset-4 hover:underline">
                {p.title}
              </a>
              <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{p.abstract}</p>
            </li>
          ))}
        </ul>
        {variant === "Reactive" && <p className="mt-4 text-xs text-muted-foreground">Move the pointer over the page and click a link.</p>}
      </div>
    </div>
  );
}

export const sharks: Demo<ProtoData> = {
  variants: ["Ambient", "Tide", "Reactive", "Brisk"],
  controls: [
    { key: "opacity", label: "Opacity", type: "range", min: 0.04, max: 0.5, step: 0.01, value: 0.14 },
    { key: "speed", label: "Speed", type: "range", min: 0.25, max: 2, step: 0.05, value: 1, unit: "x" },
    { key: "fish", label: "Fish", type: "range", min: 0, max: 80, step: 1, value: 40 },
    { key: "sharks", label: "Sharks", type: "range", min: 1, max: 4, step: 1, value: 2 },
    { key: "cell", label: "Cell", type: "range", min: 4, max: 13, step: 1, value: 6, unit: "px" },
  ],
  View,
};
