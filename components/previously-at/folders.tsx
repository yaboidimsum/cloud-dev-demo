"use client";

import { useState, type CSSProperties } from "react";
import type { Place } from "@/data/places";

const FIRST = 7; // plus the "more" button: two rows of four
const one = (name: string) => name.replace("\n", " ");
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** The first letters of the first two capitalised words ("KCKS Lab, ITS" → "KL"), or of any two words when none are. */
const initials = (name: string) => {
  const words = one(name).split(/[\s,]+/).filter((w) => /\p{L}/u.test(w));
  const caps = words.filter((w) => /^\p{Lu}/u.test(w));
  return (caps.length ? caps : words)
    .slice(0, 2)
    .map((w) => w.match(/\p{L}/u)![0].toLocaleUpperCase())
    .join("");
};

/** The logo as a mask, so it takes the colour it's pressed into. Without one, the initials. */
function Mark({ place, size, color }: { place: Place; size: number; color: string }) {
  if (!place.mark)
    return (
      <span className="text-[13px] font-bold tracking-tight" style={{ color }}>
        {initials(place.name)}
      </span>
    );
  const w = Math.min(size * 1.5, size * place.mark.ratio);
  return (
    <span
      aria-hidden="true"
      className="block [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
      style={{ width: w, height: w / place.mark.ratio, background: color, maskImage: `url(/experience/marks/${place.mark.file}.svg)` }}
    />
  );
}

/**
 * A macOS folder in the company's colour, its logo pressed into the front. Mouse hover, a tap or
 * Enter tips the front forward, and the sheet inside rises until the whole role is above it.
 */
function Folder({ place }: { place: Place }) {
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const open = hovered || held;
  const h = place.hue ?? 250;
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={`${one(place.name)}: ${place.title}, ${place.when}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onClick={() => setHeld((x) => !x)}
      className={`relative flex w-full touch-manipulation flex-col items-center gap-2 rounded-xl p-1 text-center transition-[scale] duration-150 ease-out active:scale-[0.98] motion-reduce:transition-none ${open ? "z-10" : ""} ${ring}`}
    >
      <span className="relative block aspect-[1.25] w-full max-w-[9.5rem] [perspective:600px]" style={{ "--h": h } as CSSProperties}>
        {/* Back, with the tab. */}
        <svg viewBox="0 0 100 80" aria-hidden="true" className="absolute inset-0 size-full">
          <path d="M6 4 H36 Q40 4 43 8 L47 13 H94 Q98 13 98 17 V74 Q98 78 94 78 H6 Q2 78 2 74 V8 Q2 4 6 4 Z" fill={`oklch(0.68 0.11 ${h})`} />
        </svg>
        {/* The sheet: clipped at the folder's bottom edge, free to rise above its top. Its bottom sits
            where the front begins, so open, all of it shows; closed, it's tucked in with its top edge peeking. */}
        <span aria-hidden="true" className="absolute inset-x-[7%] top-0 bottom-[3%] [clip-path:inset(-20rem_-4px_0_-4px)]">
          <span
            className={`absolute inset-x-0 bottom-[73%] overflow-hidden rounded-[6px] bg-white px-2 py-1.5 text-left shadow-[0_1px_2px_rgb(0_0_0/0.15)] transition-transform duration-[420ms] ease-[cubic-bezier(0.34,1.25,0.64,1)] motion-reduce:transition-none dark:bg-zinc-100 ${open ? "translate-y-0" : "translate-y-[calc(100%-10px)]"}`}
          >
            <span className="block text-[11px] leading-[1.25] font-semibold text-pretty hyphens-auto text-zinc-900 [overflow-wrap:anywhere]">{place.title}</span>
            <span className="mt-0.5 block text-[10px] leading-tight text-zinc-500 tabular-nums">{place.when}</span>
          </span>
        </span>
        {/* Front, tipping forward as it opens. */}
        <span
          className={`absolute inset-x-0 top-[24%] bottom-0 flex origin-bottom items-center justify-center rounded-[9%/12%] shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] transition-transform duration-[420ms] ease-[cubic-bezier(0.34,1.25,0.64,1)] motion-reduce:transition-none ${open ? "[transform:rotateX(-38deg)]" : ""}`}
          style={{ background: `linear-gradient(oklch(0.8 0.1 ${h}), oklch(0.74 0.11 ${h}))` }}
        >
          <span className="opacity-90 mix-blend-multiply">
            <Mark place={place} size={26} color={`oklch(0.5 0.12 ${h})`} />
          </span>
        </span>
      </span>
      <span className="max-w-full text-[13px] leading-tight font-medium whitespace-pre-line text-foreground [overflow-wrap:anywhere]">{place.name}</span>
    </button>
  );
}

export function Folders({ places }: { places: Place[] }) {
  const [all, setAll] = useState(false);
  return (
    <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4">
      {(all ? places : places.slice(0, FIRST)).map((place) => (
        <li key={place.name}>
          <Folder place={place} />
        </li>
      ))}
      {places.length > FIRST && (
        <li className="flex items-start justify-center pt-[18%]">
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll((a) => !a)}
            className={`min-h-11 rounded-full px-4 text-[13px] font-medium text-muted-foreground transition-[color,scale] duration-150 ease-out hover:text-foreground active:scale-[0.97] ${ring}`}
          >
            {all ? "Show less" : `+${places.length - FIRST} more`}
          </button>
        </li>
      )}
    </ul>
  );
}
