"use client";

// Who joined, who left, who came to or went from this page: small cards in the corner, 4s each.
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useWorld, type Note } from "./world";

const ease = [0.23, 1, 0.32, 1] as const;
const STEP = 46; // a card and the gap above it

export default function Toasts() {
  const world = useWorld();
  return world.on ? <List notes={world.notes} /> : null;
}

/** A friend's face: one of Kumo's kind, in their colour. */
function Face({ color, away, className = "" }: { color: string; away?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`shrink-0 rounded-full ${className}`} style={{ opacity: away ? 0.5 : 1 }}>
      <circle cx="10" cy="10" r="10" fill={color} />
      <path d="M4.5 7.5 L5.5 3.5 L8.5 6 Z M15.5 7.5 L14.5 3.5 L11.5 6 Z" fill="white" opacity="0.35" />
      <circle cx="7.4" cy="10.6" r="1.2" fill="white" />
      <circle cx="12.6" cy="10.6" r="1.2" fill="white" />
    </svg>
  );
}

const surface = "bg-white/92 text-zinc-900 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_16px_rgb(0_0_0/0.1)] backdrop-blur-md dark:bg-zinc-900/92 dark:text-zinc-100 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]";

function List({ notes }: { notes: Note[] }) {
  const still = !!useReducedMotion();
  const now = useNow(500, notes.length > 0);
  const live = notes.filter((n) => now - n.when < 4000).slice(-3);
  // Made-up comings and goings: nothing a screen reader needs to hear.
  return (
    // Every card is one line, so exactly 40px tall. They're stacked by transform, newest at the bottom, so a card
    // arriving or leaving moves the others without moving anything in layout.
    <ol aria-hidden="true" className="pointer-events-none fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] left-3 z-40 w-[min(18rem,calc(100vw-1.5rem))] sm:bottom-[calc(2rem+env(safe-area-inset-bottom,0px))] sm:left-6">
      <AnimatePresence initial={false}>
        {live.map((n, i) => (
          <motion.li
            key={n.id}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: -(live.length - 1 - i) * STEP, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: still ? 0 : 0.2, ease } }}
            transition={{ duration: still ? 0 : 0.28, ease }}
            className={`absolute inset-x-0 bottom-0 flex h-10 items-center gap-2.5 rounded-[14px] px-3 text-[13px] ${surface}`}
          >
            <Face color={n.color} className="size-5" />
            <span className="min-w-0 flex-1 truncate font-medium">{n.text}</span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}

function useNow(every: number, active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const tick = () => {
      if (!document.hidden) setNow(Date.now());
    };
    const t = setInterval(tick, every);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [every, active]);
  return now;
}
