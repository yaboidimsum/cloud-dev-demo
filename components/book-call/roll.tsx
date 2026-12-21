"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef } from "react";

const SPRING = { type: "spring", duration: 0.35, bounce: 0 } as const;

const word = {
  from: (direction: number) => ({ y: `${direction * 60}%`, opacity: 0, filter: "blur(3px)" }),
  here: { y: "0%", opacity: 1, filter: "blur(0px)" },
  gone: (direction: number) => ({ y: `${direction * -60}%`, opacity: 0, filter: "blur(3px)" }),
};

/**
 * A word that rolls the way it changed: later or longer comes up from below, earlier or shorter
 * drops in from above. The words after it slide along as its width changes.
 */
export function Roll({ text, direction, instant }: { text: string; direction: number; instant: boolean }) {
  const sizer = useRef<HTMLSpanElement>(null);
  const width = useMotionValue(0);
  const measured = useRef(false);
  const still = useReducedMotion();
  const cut = instant || still;

  useLayoutEffect(() => {
    const next = sizer.current!.getBoundingClientRect().width;
    if (cut || !measured.current) {
      measured.current = true;
      width.set(next);
      return;
    }
    const run = animate(width, next, SPRING);
    return () => run.stop();
  }, [text, cut, width]);

  // The type size changes at the `sm` breakpoint.
  useEffect(() => {
    const resize = () => width.set(sizer.current!.getBoundingClientRect().width);
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, [width]);

  return (
    <motion.span className="relative inline-block text-left whitespace-nowrap tabular-nums" style={{ width }}>
      {/* Holds the line's height and baseline; the words themselves are positioned over it. */}
      {"​"}
      <span ref={sizer} aria-hidden="true" className="invisible absolute top-0 left-0">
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
          transition={cut ? { duration: 0 } : SPRING}
          className="absolute top-0 left-0"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
