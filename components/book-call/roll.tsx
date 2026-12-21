"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/** The one motion of the sentence: the words, the blue behind them and the line all share it. */
export const glide = (velocity = 0) => ({ type: "spring", visualDuration: 0.42, bounce: 0, velocity }) as const;

const word = {
  from: (direction: number) => ({ y: `${direction * 60}%`, opacity: 0, filter: "blur(3px)" }),
  here: { y: "0%", opacity: 1, filter: "blur(0px)" },
  gone: (direction: number) => ({ y: `${direction * -60}%`, opacity: 0, filter: "blur(3px)" }),
};

/**
 * A word that rolls the way it changed: later or longer comes up from below, earlier or shorter
 * drops in from above. It takes its new width at once.
 */
export function Roll({ text, direction, instant }: { text: string; direction: number; instant: boolean }) {
  const still = useReducedMotion();
  return (
    <span className="relative inline-block text-left whitespace-nowrap tabular-nums">
      {/* Holds the width and the baseline; the words themselves are positioned over it. */}
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <AnimatePresence initial={false} custom={direction}>
        <motion.span
          key={text}
          custom={direction}
          variants={word}
          initial="from"
          animate="here"
          exit="gone"
          transition={instant || still ? { duration: 0 } : glide()}
          className="absolute top-0 left-0"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
