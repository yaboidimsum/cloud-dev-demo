"use client";

import type { Demo, DemoProps } from "../types";
import { DEFAULTS, Dock, type Mode, type Tune } from "./dock/dock";

// Rebuilt from the original prototype (/proto/dock): the same dock, three ways to answer the pointer.
const MODE: Record<string, Mode> = { Magnify: "magnify", Tiles: "tiles", Lens: "lens" };

function View({ variant, values }: DemoProps) {
  const mode = MODE[variant];
  const tune: Tune = mode === "lens" ? { size: +values.size, reach: +values.reach, settle: +values.settle, hop: +values.hop, speed: +values.speed } : DEFAULTS[mode];
  return (
    <div className="grid h-56 place-items-end justify-center rounded-xl border border-border bg-background pb-8">
      <Dock mode={mode} tune={tune} />
    </div>
  );
}

const lens = ["Lens"];
export const dockLens: Demo = {
  variants: ["Magnify", "Tiles", "Lens"],
  controls: [
    { key: "size", label: "Biggest", type: "range", min: 1, max: 2, step: 0.05, value: 1.5, unit: "×", only: lens },
    { key: "reach", label: "Reach (icons)", type: "range", min: 0.5, max: 3, step: 0.5, value: 1, only: lens },
    { key: "settle", label: "In and out", type: "range", min: 0.1, max: 0.6, step: 0.02, value: 0.28, unit: "s", only: lens },
    { key: "hop", label: "Jump on click", type: "range", min: 0, max: 24, step: 1, value: 0, unit: "px", only: lens },
    { key: "speed", label: "Speed", type: "range", min: 0.25, max: 1, step: 0.25, value: 1, unit: "×", only: lens },
  ],
  View,
};
