import type { ReactNode } from "react";
import { AxenMark, HitchMark, OatsMark, StellaMark } from "./marks";

// The Covers artwork, kept from round 1. Short names and one plain line per project.
export const WORK = {
  "hitch-ride-proposal": { name: "Hitch", line: "Ride offers sent over iMessage", bg: "#053b31", shot: "/portfolio/projects/hitch/image-2.jpg", x: 0.5, y: 0.63, zoom: 1 },
  "bisindo-sign-language-coreml": { name: "Stella", line: "Learn Bisindo sign language, on device", bg: "#002d7c", shot: "/portfolio/projects/bisindo-coreml/image-3.jpg", x: 0.5, y: 0.5, zoom: 1 },
  "challenge-2-rujak-meal": { name: "Oats & Nads", line: "New flavours for the same old oatmeal", bg: "#f5ead0", shot: "/portfolio/projects/challenge-2/image-1.jpg", x: 1, y: 0.38, zoom: 1.85 },
  "axen-software": { name: "Axen", line: "Website for a software house", bg: "#141413", shot: "/portfolio/projects/axen-software/header.png", x: 0.3, y: 0, zoom: 1.6 },
} as const;
export type Slug = keyof typeof WORK;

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
export const ART: Record<Slug, ReactNode> = {
  "hitch-ride-proposal": (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- 1-bit art, scaled without smoothing */}
      <img src="/portfolio/projects/hitch/cover-map.png" alt="" className="absolute inset-0 size-full object-cover [image-rendering:pixelated]" />
      <HitchMark className="relative h-[42%]" />
    </>
  ),
  "bisindo-sign-language-coreml": <><HandGrid /><StellaMark className="relative h-[46%]" /></>,
  "challenge-2-rujak-meal": <OatsMark className="h-[74%]" />,
  "axen-software": (
    <span className="flex items-center gap-[0.5em] text-[clamp(1.6rem,9cqw,2.25rem)] font-semibold tracking-[-0.03em] text-white">
      <AxenMark className="h-[0.86em]" />Axen
    </span>
  ),
};
