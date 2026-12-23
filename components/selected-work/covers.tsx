import Image from "next/image";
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

/** What a picture shows of itself: x and y as in object-position, then scaled up around that point. */
type Framing = { src: string; x: number; y: number; zoom: number };

/** A game's own title screen, filling the cover. */
function TitleScreen({ src, x, y, zoom }: Framing) {
  const at = `${x * 100}% ${y * 100}%`;
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={`(min-width: 640px) ${Math.round(344 * zoom)}px, ${Math.round(90 * zoom)}vw`}
      className="object-cover"
      style={{ objectPosition: at, transformOrigin: at, scale: zoom }}
    />
  );
}

export type Cover = {
  /** The product's short name, shown instead of the project's full title. */
  name: string;
  line: string;
  /** Quiet inline platform/craft cue shown beside the title. */
  tag?: string;
  background: string;
  art: ReactNode;
  /** What the cover dissolves into. */
  shot: Framing;
};

/** Covers by project slug. A featured project without one falls back to its header image. */
export const COVERS: Record<string, Cover> = {
  "hitch-ride-proposal": {
    name: "Hitch",
    line: "Ride offers sent over iMessage",
    tag: "iOS · SwiftUI",
    background: "#053b31",
    art: (
      <>
        {/* The app's own route map, dithered to two greens. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- 1-bit art, scaled without smoothing */}
        <img
          src="/portfolio/projects/hitch/cover-map.png"
          alt=""
          loading="lazy"
          decoding="async"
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
    tag: "iOS · Core ML",
    background: "#002d7c",
    art: (
      <>
        {/* A dot grid with a tracked hand on each side: finger joints, as the app sees them. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG */}
        <img
          src="/portfolio/projects/bisindo-coreml/cover-hands.svg"
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG */}
        <img
          src="/portfolio/projects/bisindo-coreml/logo.svg"
          alt=""
          loading="lazy"
          decoding="async"
          className="relative h-[46%]"
        />
      </>
    ),
    shot: { src: "/portfolio/projects/bisindo-coreml/image-3.jpg", x: 0.5, y: 0.5, zoom: 1 },
  },
  "challenge-2-rujak-meal": {
    name: "Oats & Nads",
    line: "New flavours for the same old oatmeal",
    tag: "iOS · UX",
    background: "#f5ead0",
    art: (
      // eslint-disable-next-line @next/next/no-img-element -- SVG
      <img
        src="/portfolio/projects/challenge-2/logo.svg"
        alt=""
        loading="lazy"
        decoding="async"
        className="h-[74%]"
      />
    ),
    shot: { src: "/portfolio/projects/challenge-2/image-1.jpg", x: 1, y: 0.38, zoom: 1.85 },
  },
  "axen-software": {
    name: "Axen",
    line: "Website for a software house",
    tag: "Web · Next.js",
    background: "#141413",
    art: (
      <span className="flex items-center gap-[0.5em] text-[clamp(1.6rem,9cqw,2.25rem)] font-semibold tracking-[-0.03em] text-white">
        <AxenMark />
        Axen
      </span>
    ),
    shot: { src: "/portfolio/projects/axen-software/header.png", x: 0.3, y: 0, zoom: 1.6 },
  },

  // Games: the title screen, then the game being played.
  spacesheep: {
    name: "SpaceSheep!",
    line: "Herd sheep by head, on the App Store",
    tag: "iOS · ARKit",
    background: "#2b3a36",
    art: <TitleScreen src="/portfolio/projects/spacesheep/title.webp" x={0.5} y={0.4} zoom={1.36} />,
    shot: { src: "/portfolio/projects/spacesheep/ufo-beam.webp", x: 0.5, y: 0.5, zoom: 1 },
  },
  "once-upon-a-trench": {
    name: "Once Upon a Trench",
    line: "Deep-sea platformer, #12 of 42 in a jam",
    tag: "Game Jam",
    background: "#1457a8",
    art: <TitleScreen src="/portfolio/projects/once-upon-a-trench/cover.jpg" x={0.5} y={0.5} zoom={1} />,
    shot: { src: "/portfolio/projects/once-upon-a-trench/image-2.jpg", x: 0.5, y: 0.3, zoom: 1 },
  },
  "all-points-south": {
    name: "All Points South",
    line: "Wartime train arcade, #9 of 16 in a jam",
    tag: "Game Jam",
    background: "#1c1f1c",
    art: <TitleScreen src="/portfolio/projects/all-points-south/image-1.jpg" x={0.5} y={0.4} zoom={1} />,
    shot: { src: "/portfolio/projects/all-points-south/image-2.jpg", x: 0.5, y: 0.6, zoom: 1 },
  },
  "forest-patrol": {
    name: "Forest Patrol",
    line: "Mystery thriller, first place in a jam",
    tag: "Game Jam · 1st",
    background: "#06140f",
    art: <TitleScreen src="/portfolio/projects/forest-patrol/image-1.jpg" x={0} y={0.76} zoom={1.74} />,
    shot: { src: "/portfolio/projects/forest-patrol/image-2.jpg", x: 0.6, y: 0.35, zoom: 1.15 },
  },
};
