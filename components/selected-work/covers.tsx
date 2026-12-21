import type { ReactNode } from "react";

function HitchMark() {
  return (
    <svg viewBox="80 80 280 280" aria-hidden="true" className="relative h-[42%]">
      <circle cx="317" cy="124" r="36" fill="#ff785b" />
      <path d="M266 174 101 251H189V340Z" fill="#fff" stroke="#fff" strokeWidth="23" strokeLinejoin="round" />
    </svg>
  );
}

const BARS = [
  { width: 42, opacity: 0.5 },
  { width: 63, opacity: 0.75 },
  { width: 77, opacity: 1 },
  { width: 63, opacity: 0.75 },
  { width: 42, opacity: 0.5 },
];
function AxenMark() {
  return (
    <svg viewBox="0 0 80 64" aria-hidden="true" className="h-[0.86em]">
      {BARS.map((bar, i) => (
        <rect key={i} y={i * 14 + 1.5} height="5.5" rx="2.75" fill="#ff5c1f" {...bar} />
      ))}
    </svg>
  );
}

export type Cover = {
  /** The product's short name, shown instead of the project's full title. */
  name: string;
  line: string;
  background: string;
  art: ReactNode;
  /** What the cover dissolves into, and the part of it to frame (x and y as in object-position). */
  shot: { src: string; x: number; y: number; zoom: number };
};

/** Covers by project slug. A featured project without one falls back to its header image. */
export const COVERS: Record<string, Cover> = {
  "hitch-ride-proposal": {
    name: "Hitch",
    line: "Ride offers sent over iMessage",
    background: "#053b31",
    art: (
      <>
        {/* The app's own route map, dithered to two greens. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- 1-bit art, scaled without smoothing */}
        <img
          src="/portfolio/projects/hitch/cover-map.png"
          alt=""
          className="absolute inset-0 size-full object-cover [image-rendering:pixelated]"
        />
        <HitchMark />
      </>
    ),
    shot: { src: "/portfolio/projects/hitch/image-2.jpg", x: 0.5, y: 0.63, zoom: 1 },
  },
  "bisindo-sign-language-coreml": {
    name: "Stella",
    line: "Learn Bisindo sign language, on device",
    background: "#002d7c",
    art: (
      <>
        {/* A dot grid with a tracked hand on each side: finger joints, as the app sees them. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG */}
        <img
          src="/portfolio/projects/bisindo-coreml/cover-hands.svg"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG */}
        <img src="/portfolio/projects/bisindo-coreml/logo.svg" alt="" className="relative h-[46%]" />
      </>
    ),
    shot: { src: "/portfolio/projects/bisindo-coreml/image-3.jpg", x: 0.5, y: 0.5, zoom: 1 },
  },
  "challenge-2-rujak-meal": {
    name: "Oats & Nads",
    line: "New flavours for the same old oatmeal",
    background: "#f5ead0",
    art: (
      // eslint-disable-next-line @next/next/no-img-element -- SVG
      <img src="/portfolio/projects/challenge-2/logo.svg" alt="" className="h-[74%]" />
    ),
    shot: { src: "/portfolio/projects/challenge-2/image-1.jpg", x: 1, y: 0.38, zoom: 1.85 },
  },
  "axen-software": {
    name: "Axen",
    line: "Website for a software house",
    background: "#141413",
    art: (
      <span className="flex items-center gap-[0.5em] text-[clamp(1.6rem,9cqw,2.25rem)] font-semibold tracking-[-0.03em] text-white">
        <AxenMark />
        Axen
      </span>
    ),
    shot: { src: "/portfolio/projects/axen-software/header.png", x: 0.3, y: 0, zoom: 1.6 },
  },
};
