"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import { MORE, type Memory } from "./data";

// Decided in plans/kaleidoscope-decision.md.
// Springs, not CSS transitions: they start from wherever the cards are, so moving in and out
// quickly reverses smoothly. The fan gets a little bounce; the cover settles without one.
const FAN = { type: "spring", duration: 0.5, bounce: 0.22 } as const;
const SETTLE = { type: "spring", duration: 0.45, bounce: 0 } as const;

// Squircle corners where supported, plain rounding elsewhere.
const squircle = "[corner-shape:squircle]";
// A hairline, a tight contact shadow and a wide soft one. Dark mode keeps a ring and the depth.
const SHADOW =
  "shadow-[0_0_0_0.5px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.06),0_4px_10px_-2px_rgb(0_0_0/0.08),0_18px_36px_-14px_rgb(0_0_0/0.28)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_18px_36px_-14px_rgb(0_0_0/0.7)]";
const SHADOW_BACK =
  "shadow-[0_0_0_0.5px_rgb(0_0_0/0.08),0_2px_6px_-1px_rgb(0_0_0/0.1),0_10px_20px_-10px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]";

// Fixed tilts, so the page looks scattered but never reshuffles.
const TILT = [-5, 3.5, -2, 6, -4, 2.5, -6, 4, -1.5];
// Where each photo behind the cover rests, and where it goes when the stack opens.
const HAND = [
  { rest: { rotate: -3, x: "-2%" }, open: { rotate: -12, x: "-16%", y: -6 } },
  { rest: { rotate: 3, x: "2%" }, open: { rotate: 11, x: "16%", y: -4 } },
  { rest: { rotate: 0.5, y: "-2%" }, open: { rotate: 1.5, y: "-14%" } },
];

function Photo({ src }: { src: string }) {
  return (
    <Image src={src} alt="" fill sizes="(min-width: 640px) 240px, 45vw" className="object-cover" draggable={false} />
  );
}

export function MemoryCard({ memory: m, year, index }: { memory: Memory; year: number; index: number }) {
  // Opens on mouse hover or keyboard focus. Touch has no hover, so phones see a still stack.
  const [open, setOpen] = useState(false);
  const mouse = (next: boolean) => (e: PointerEvent) => e.pointerType === "mouse" && setOpen(next);
  const more = MORE[m.img] ?? [];

  return (
    <figure
      onPointerEnter={mouse(true)}
      onPointerLeave={mouse(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className="relative"
      style={{ rotate: `${TILT[(index + year) % TILT.length] * 0.3}deg` }}
    >
      <div className="relative aspect-[4/3]">
        {more.map((src, k) => (
          <motion.div
            key={src}
            aria-hidden="true"
            initial={false}
            animate={open ? HAND[k].open : HAND[k].rest}
            transition={FAN}
            className={`absolute inset-0 origin-bottom overflow-hidden rounded-[18px] bg-muted ${squircle} ${SHADOW_BACK}`}
          >
            <Photo src={src} />
          </motion.div>
        ))}
        <motion.div
          initial={false}
          animate={{ y: open ? -3 : 0 }}
          transition={SETTLE}
          className={`absolute inset-0 overflow-hidden rounded-[18px] bg-muted ${squircle} ${SHADOW}`}
        >
          <Photo src={m.img} />
          {/* 18px card, 6px inset: the plate's radius is 12px. */}
          <figcaption
            className={`absolute inset-x-1.5 bottom-1.5 rounded-[12px] bg-white/55 px-3 py-2 shadow-[inset_0_0.5px_0_rgb(255_255_255/0.8),0_2px_8px_-2px_rgb(0_0_0/0.2)] backdrop-blur-md backdrop-saturate-[1.8] ${squircle} dark:bg-zinc-900/55 dark:shadow-[inset_0_0.5px_0_rgb(255_255_255/0.18)]`}
          >
            <span aria-hidden={m.href ? true : undefined} className="line-clamp-2 text-[13px] leading-snug font-semibold tracking-[-0.005em] text-zinc-950 dark:text-white">
              {m.title}
            </span>
            <span className="block text-[11px] font-medium text-zinc-700 tabular-nums dark:text-zinc-300">
              {m.month} {year}
              {more.length > 0 && ` · ${more.length + 1} photos`}
            </span>
          </figcaption>
          {m.href && (
            <Link
              href={m.href}
              className={`absolute inset-0 rounded-[18px] ${squircle} focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring`}
            >
              <span className="sr-only">{m.title}</span>
            </Link>
          )}
        </motion.div>
      </div>
    </figure>
  );
}
