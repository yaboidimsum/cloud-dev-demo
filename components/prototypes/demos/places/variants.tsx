"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState, type ReactNode } from "react";
import type { Place } from "@/data/places";

const FIRST = 7;
const spring = { type: "spring", bounce: 0, duration: 0.4 } as const;
const springy = { type: "spring", bounce: 0.18, duration: 0.45 } as const;
const one = (name: string) => name.replace("\n", " ");
const hueOf = (p: Place) => p.hue ?? 250;
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500";

/** The logo as a mask, so it takes whatever colour it sits in. */
function Mark({ p, size, color }: { p: Place; size: number; color: string }) {
  if (!p.mark) return <span className="text-[0.62em] font-bold tracking-tight" style={{ color }}>{initials(p.name)}</span>;
  const w = Math.min(size * 1.5, size * p.mark.ratio);
  return (
    <span
      aria-hidden="true"
      className="block [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
      style={{ width: w, height: w / p.mark.ratio, background: color, maskImage: `url(/experience/marks/${p.mark.file}.svg)` }}
    />
  );
}
const initials = (name: string) =>
  one(name)
    .split(/[\s,]+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

/** "Dec 2025 – Mar 2026" is 2025–26; one year is just the year. */
const years = (when: string) => {
  const ys = when.match(/\d{4}/g) ?? [];
  const a = ys[0];
  const b = ys.at(-1);
  return !a ? when : a === b ? a : `${a}–${b!.slice(2)}`;
};

function useMore(places: Place[]) {
  const [all, setAll] = useState(false);
  const shown = all ? places : places.slice(0, FIRST);
  const toggle = places.length > FIRST ? { all, flip: () => setAll((a) => !a), rest: places.length - FIRST } : null;
  return { shown, toggle };
}
function More({ toggle, className }: { toggle: NonNullable<ReturnType<typeof useMore>["toggle"]>; className: string }) {
  return (
    <button type="button" aria-expanded={toggle.all} onClick={toggle.flip} className={`${className} ${ring}`}>
      {toggle.all ? "Show less" : `+${toggle.rest} more`}
    </button>
  );
}

// ——— 1. Folders ———

/** A macOS folder in the company's colour, its logo pressed into the front. Opens to the role. */
function Folder({ p }: { p: Place }) {
  const [hover, setHover] = useState(false);
  const [held, setHeld] = useState(false);
  const still = useReducedMotion();
  const open = hover || held;
  const h = hueOf(p);
  const t = still ? { duration: 0 } : springy;
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={`${one(p.name)}: ${p.title}, ${p.when}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
      onClick={() => setHeld((x) => !x)}
      className={`group flex w-full touch-manipulation flex-col items-center gap-2 rounded-xl p-1 text-center ${ring}`}
    >
      <span className="relative block aspect-[1.25] w-full max-w-[9.5rem] [perspective:600px]">
        {/* Back, with the tab. */}
        <svg viewBox="0 0 100 80" className="absolute inset-0 size-full" aria-hidden="true">
          <path d="M6 4 H36 Q40 4 43 8 L47 13 H94 Q98 13 98 17 V74 Q98 78 94 78 H6 Q2 78 2 74 V8 Q2 4 6 4 Z" fill={`oklch(0.68 0.11 ${h})`} />
        </svg>
        {/* The sheet inside: the role. */}
        <motion.span
          className="absolute inset-x-[9%] top-[22%] bottom-[10%] flex flex-col justify-start rounded-[6px] bg-white px-2 py-1.5 text-left shadow-[0_1px_2px_rgb(0_0_0/0.15)] dark:bg-zinc-100"
          animate={{ y: open ? "-62%" : "0%" }}
          transition={t}
        >
          <span className="line-clamp-2 text-[10px] leading-[1.25] font-semibold text-zinc-900">{p.title}</span>
          <span className="mt-0.5 text-[9px] text-zinc-500 tabular-nums">{p.when}</span>
        </motion.span>
        {/* Front, tipping forward as it opens. */}
        <motion.span
          className="absolute inset-x-0 top-[24%] bottom-0 flex origin-bottom items-center justify-center rounded-[9%/12%] shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]"
          style={{ background: `linear-gradient(oklch(0.8 0.1 ${h}), oklch(0.74 0.11 ${h}))` }}
          animate={{ rotateX: open ? -38 : 0 }}
          transition={t}
        >
          <span className="opacity-90 mix-blend-multiply">
            <Mark p={p} size={26} color={`oklch(0.5 0.12 ${h})`} />
          </span>
        </motion.span>
      </span>
      <span className="text-[13px] leading-tight font-medium whitespace-pre-line text-foreground">{p.name}</span>
    </button>
  );
}
export function Folders({ places }: { places: Place[] }) {
  const { shown, toggle } = useMore(places);
  return (
    <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4">
      {shown.map((p) => (
        <li key={p.name}>
          <Folder p={p} />
        </li>
      ))}
      {toggle && (
        <li className="flex items-start justify-center pt-[18%]">
          <More toggle={toggle} className="min-h-11 rounded-full px-4 text-[13px] font-medium text-muted-foreground hover:text-foreground" />
        </li>
      )}
    </ul>
  );
}

// ——— 2. Wallet ———

/** Passes in a stack. One open at a time; the rest move down to make room. */
export function Wallet({ places }: { places: Place[] }) {
  const { shown, toggle } = useMore(places);
  const [open, setOpen] = useState<string | null>(null);
  const still = useReducedMotion();
  return (
    <div>
      <ul className="relative">
        {shown.map((p, i) => {
          const h = hueOf(p);
          const isOpen = open === p.name;
          return (
            <motion.li key={p.name} layout={!still} transition={spring} className="relative" style={{ zIndex: i, marginTop: i ? -18 : 0 }}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : p.name)}
                className={`block w-full touch-manipulation rounded-[16px] text-left shadow-[0_-1px_0_rgb(255_255_255/0.25)_inset,0_-6px_16px_-8px_rgb(0_0_0/0.25)] ${ring}`}
                style={{ background: `linear-gradient(oklch(0.62 0.12 ${h}), oklch(0.55 0.12 ${h}))` }}
              >
                <span className="flex h-[62px] items-center gap-3 px-4 text-white">
                  <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-white/18">
                    <Mark p={p} size={20} color="white" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{one(p.name)}</span>
                  <span className="shrink-0 text-[12px] text-white/75 tabular-nums">{p.when.match(/\d{4}/g)?.at(-1)}</span>
                </span>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.span
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={still ? { duration: 0 } : spring}
                      className="block overflow-hidden px-4 text-white"
                    >
                      <span className="block pt-1 pb-4">
                        <span className="block text-[12px] text-white/70 uppercase">Role</span>
                        <span className="block text-[16px] leading-snug font-semibold">{p.title}</span>
                        <span className="mt-1 block text-[13px] text-white/80 tabular-nums">{p.when}</span>
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </motion.li>
          );
        })}
      </ul>
      {toggle && <More toggle={toggle} className="mt-3 min-h-11 w-full rounded-[14px] bg-secondary text-[14px] font-medium" />}
    </div>
  );
}

// ——— 3. List ———

/** Settings-style: everything readable at a glance, nothing to open. */
export function List({ places }: { places: Place[] }) {
  const { shown, toggle } = useMore(places);
  return (
    <div className="overflow-hidden rounded-[14px] bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_3px_rgb(0_0_0/0.05)] dark:bg-zinc-900 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.09)]">
      <ul>
        {shown.map((p) => {
          const h = hueOf(p);
          return (
            <li key={p.name} className="flex min-h-[60px] items-center gap-3 pl-3.5 [&+li>div]:border-t">
              <span className="grid size-9 shrink-0 place-items-center rounded-[9px]" style={{ background: `oklch(0.6 0.12 ${h})` }}>
                <Mark p={p} size={22} color="white" />
              </span>
              <div className="flex min-w-0 flex-1 items-center gap-3 self-stretch border-zinc-200 py-2.5 pr-3.5 dark:border-white/10">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium text-foreground">{one(p.name)}</p>
                  <p className="truncate text-[13px] text-muted-foreground">{p.title}</p>
                </div>
                <span className="shrink-0 text-right text-[13px] text-muted-foreground tabular-nums">{years(p.when)}</span>
              </div>
            </li>
          );
        })}
      </ul>
      {toggle && <More toggle={toggle} className="min-h-11 w-full border-t border-zinc-200 text-[15px] text-[oklch(0.55_0.17_255)] dark:border-white/10" />}
    </div>
  );
}

// ——— 4. Icons ———

/** Home-screen icons. Press, hover or focus one and a card grows out of it with the role. */
function Icon({ p, open, onOpen, onClose }: { p: Place; open: boolean; onOpen: () => void; onClose: () => void }) {
  const still = useReducedMotion();
  const h = hueOf(p);
  // A click pins it open (hover already opened it); a second click lets go.
  const [pinned, setPinned] = useState(false);
  return (
    <div className="relative flex flex-col items-center" onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()} onPointerLeave={(e) => e.pointerType === "mouse" && !pinned && onClose()}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${one(p.name)}: ${p.title}, ${p.when}`}
        onClick={() => {
          if (open && pinned) {
            setPinned(false);
            onClose();
          } else {
            setPinned(true);
            onOpen();
          }
        }}
        className={`grid size-16 touch-manipulation place-items-center rounded-[22.5%] transition-[scale] duration-150 ease-out active:scale-[0.94] ${ring}`}
        style={{ background: `linear-gradient(oklch(0.68 0.12 ${h}), oklch(0.56 0.13 ${h}))`, boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.3), 0 1px 3px rgb(0 0 0 / 0.15)" }}
      >
        <Mark p={p} size={34} color="white" />
      </button>
      <span className="mt-1.5 max-w-full truncate text-[12px] font-medium text-foreground">{one(p.name)}</span>
      <AnimatePresence>
        {open && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, scale: 0.85, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={still ? { duration: 0 } : { type: "spring", bounce: 0.15, duration: 0.32 }}
            className="pointer-events-none absolute top-[70px] left-1/2 z-20 w-52 origin-top -translate-x-1/2 rounded-[14px] bg-white/85 p-3 text-left shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_12px_32px_rgb(0_0_0/0.18)] backdrop-blur-xl dark:bg-zinc-800/85 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_12px_32px_rgb(0_0_0/0.5)]"
          >
            <p className="text-[13px] font-semibold text-foreground">{one(p.name)}</p>
            <p className="mt-0.5 text-[13px] leading-snug text-foreground/85">{p.title}</p>
            <p className="mt-1 text-[12px] text-muted-foreground tabular-nums">{p.when}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export function Icons({ places }: { places: Place[] }) {
  const { shown, toggle } = useMore(places);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul className="grid grid-cols-4 gap-x-3 gap-y-5 pt-2">
      {shown.map((p) => (
        <li key={p.name} className="min-w-0">
          <Icon p={p} open={open === p.name} onOpen={() => setOpen(p.name)} onClose={() => setOpen((o) => (o === p.name ? null : o))} />
        </li>
      ))}
      {toggle && (
        <li className="flex flex-col items-center">
          <More toggle={toggle} className="grid size-16 place-items-center rounded-[22.5%] bg-secondary text-[13px] font-medium text-muted-foreground" />
        </li>
      )}
    </ul>
  );
}

export type Stage = (props: { places: Place[] }) => ReactNode;
