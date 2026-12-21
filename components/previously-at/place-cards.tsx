"use client";

import { useState, type CSSProperties } from "react";
import type { Place } from "@/data/places";
import { Paper } from "./paper";
import styles from "./place-cards.module.css";

const FIRST = 7; // plus the "more" card: two rows of four
const card =
  "block w-full cursor-pointer touch-manipulation rounded-md text-[#6b6b68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-[#a3a39f]";

/** A logo card. Mouse hover, a tap or Enter peels it off the role and dates underneath. */
function PlaceCard({ place: { name, mark, hue, title, when } }: { place: Place }) {
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const open = hovered || held;
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={`${name.replace("\n", " ")}: ${title}, ${when}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onClick={() => setHeld((h) => !h)}
      className={`${card} text-left`}
    >
      <Paper
        open={open}
        under={
          <span
            className={`${styles.under} absolute inset-0 flex flex-col justify-center bg-(--front) px-3 in-data-ghost:invisible`}
            style={{ "--hue": hue ?? 0, "--tint": hue === undefined ? 0 : 1 } as CSSProperties}
          >
            <span className="line-clamp-3 text-[13px] leading-[1.25] font-semibold text-(--ink)">
              {title}
            </span>
            <span className="mt-1 text-[11px] text-(--ink-2) tabular-nums">{when}</span>
          </span>
        }
      >
        <span className="flex items-center gap-2 px-2 text-sm leading-tight max-[379px]:gap-1.5 max-[379px]:text-[13px] font-semibold tracking-[-0.01em] whitespace-pre-line sm:text-[15px] sm:tracking-[-0.015em]">
          {mark && (
            // A mask, so the logo takes the text's colour in both themes.
            <span
              className="w-(--w) shrink-0 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
              style={
                {
                  "--w": `min(2rem, ${(1.375 * mark.ratio).toFixed(2)}rem)`,
                  aspectRatio: mark.ratio,
                  maskImage: `url(/experience/marks/${mark.file}.svg)`,
                } as CSSProperties
              }
            />
          )}
          {name}
        </span>
      </Paper>
    </button>
  );
}

export function PlaceCards({ places }: { places: Place[] }) {
  const [all, setAll] = useState(false);
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
      {(all ? places : places.slice(0, FIRST)).map((place) => (
        <li key={place.name}>
          <PlaceCard place={place} />
        </li>
      ))}
      {places.length > FIRST && (
        <li>
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll((a) => !a)}
            className={`${card} text-[15px] transition-colors duration-150 hover:text-foreground`}
          >
            <Paper>{all ? "Show less" : `+${places.length - FIRST} more`}</Paper>
          </button>
        </li>
      )}
    </ul>
  );
}
