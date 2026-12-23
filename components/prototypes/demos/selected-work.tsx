"use client";

import type { Demo, DemoProps } from "../types";
import type { ProtoData } from "../data";
import { Now, Tiles } from "./work/r1/variants";
import { TUNE } from "./work/r2/engine";
import { Bloom, Lens, Resolve, Sweep, Tuck } from "./work/r2/variants";

// Rebuilt from the original prototype (/proto/work): round one's layouts, then round two's ways for
// a cover to reveal its screenshot. Home's four featured projects, in Home's order.
const FEATURED = ["hitch-ride-proposal", "bisindo-sign-language-coreml", "challenge-2-rujak-meal", "axen-software"];
const REVEALS = { Sweep, Bloom, Lens, Resolve, Tuck };

function View({ variant, values, data }: DemoProps<ProtoData>) {
  const projects = FEATURED.map((s) => data.projects.find((p) => p.slug === s)).filter((p) => p !== undefined);
  if (variant === "List" || variant === "Tiles") {
    const items = projects.map((p) => ({ slug: p.slug, title: p.title, abstract: p.abstract, src: p.src, year: p.year ?? "" }));
    return variant === "List" ? <Now items={items} /> : <Tiles items={items} />;
  }
  // The reveals read TUNE every frame, so the controls write straight to it.
  TUNE.duration = Number(values.duration);
  TUNE.cell = Number(values.cell);
  const V = REVEALS[variant as keyof typeof REVEALS];
  return <V items={projects.map((p) => ({ slug: p.slug }))} scroll={values.scroll === "yes"} />;
}

const reveals = ["Sweep", "Bloom", "Lens", "Resolve", "Tuck"];
export const selectedWork: Demo<ProtoData> = {
  notes: {
    List: { status: "Rejected", text: "Round one. What Home had: a list with tiny images." },
    Tiles: { status: "Rejected", text: "Round one. Four app icons, reading as an app list." },
    Sweep: { status: "Rejected", text: "Always from the bottom left, whatever the pointer did." },
    Bloom: { status: "Kept", text: "A dithered disc growing from where the pointer came in, on round one's Covers." },
    Lens: { status: "Rejected", text: "A spotlight that never showed the whole screenshot." },
    Resolve: { status: "Rejected", text: "Big blocks that sharpen." },
    Tuck: { status: "Rejected", text: "The cover shrinking into a corner." },
  },
  variants: ["List", "Tiles", ...reveals],
  controls: [
    { key: "duration", label: "Duration", type: "range", min: 120, max: 1200, step: 20, value: 400, unit: "ms", only: reveals },
    { key: "cell", label: "Pixel", type: "range", min: 2, max: 20, step: 1, value: 2, unit: "px", only: reveals },
    { key: "scroll", label: "Reveal while scrolling", type: "select", options: ["no", "yes"], value: "no", only: reveals },
  ],
  View,
};
