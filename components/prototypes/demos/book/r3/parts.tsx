"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useLayoutEffect, useRef, type ComponentProps } from "react";
import folder from "@/components/folder/folder.module.css";
import { fillClass, useFill } from "@/components/book-call/blank";
import type { Field } from "@/components/book-call/booking";
export { fillClass, useFill, useOnScreen, useOutsidePress } from "@/components/book-call/blank";

/** Written by the control panel, read when an animation starts. */
export const tune = { duration: 0.35, speed: 1 };
export const spring = (velocity = 0) =>
  ({ type: "spring", visualDuration: tune.duration / tune.speed, bounce: 0, velocity }) as const;

const word = {
  from: (d: number) => ({ y: `${d * 60}%`, opacity: 0, filter: "blur(3px)" }),
  here: { y: "0%", opacity: 1, filter: "blur(0px)" },
  gone: (d: number) => ({ y: `${d * -60}%`, opacity: 0, filter: "blur(3px)" }),
};

export function Roll({ text, direction, instant }: { text: string; direction: number; instant: boolean }) {
  const still = useReducedMotion();
  return (
    <span className="relative inline-block text-left whitespace-nowrap tabular-nums">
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
          transition={instant || still ? { duration: 0 } : spring()}
          className="absolute top-0 left-0"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Blank({ field, open, ref: outer, ...props }: { field: Field; open: boolean } & ComponentProps<"button">) {
  const { ref: fill, ...hover } = useFill();
  const { text } = field.options[field.index];
  const own = useRef<HTMLButtonElement>(null);
  const last = useRef<number | null>(null);
  const extra = useMotionValue(0); // px the blue is still wider than its final size
  const right = useTransform(extra, (v) => -v);
  // The words show only where the blue is.
  const clipPath = useTransform(extra, (v) => `inset(0px ${-v}px 0px 0px round 0.28em)`);
  const still = useReducedMotion();
  const cut = field.how === "key" || still;

  useLayoutEffect(() => {
    const next = own.current!.offsetWidth;
    const from = last.current === null ? 0 : last.current - next;
    last.current = next;
    if (cut || !from) {
      if (cut) extra.jump(0);
      return;
    }
    const v = extra.getVelocity();
    extra.jump(extra.get() + from);
    animate(extra, 0, spring(v));
  }, [text, cut, extra]);

  return (
    <button
      ref={(el) => {
        own.current = el;
        if (typeof outer === "function") outer(el);
        else if (outer) outer.current = el;
      }}
      type="button"
      aria-label={`${field.label}: ${text}`}
      aria-haspopup="listbox"
      aria-expanded={open}
      {...hover}
      {...props}
      className={`${folder.folder} relative inline-block cursor-pointer touch-manipulation rounded-[0.28em] px-[0.32em] leading-[1.38] text-(--f-ink) transition-[scale] duration-150 ease-out select-none before:absolute before:inset-x-0 before:-inset-y-[0.12em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]`}
    >
      <motion.span
        aria-hidden="true"
        style={{ right }}
        className="absolute inset-y-0 left-0 overflow-hidden rounded-[inherit] bg-(--f-front)"
      >
        <span ref={fill} className={`${fillClass} bg-(--f-back)`} />
        <span className={`absolute inset-0 bg-(--f-back) transition-opacity duration-150 ease-out ${open ? "" : "opacity-0"}`} />
      </motion.span>
      <motion.span style={{ clipPath }} className="relative -mx-[0.32em] block px-[0.32em]">
        <Roll text={text} direction={field.direction} instant={field.how === "key"} />
        <motion.span style={{ x: extra }} className="ml-[0.28em] inline-block">
          <svg
            viewBox="0 0 10 6"
            aria-hidden="true"
            className={`inline-block w-[0.42em] align-[0.14em] transition-[rotate] duration-200 ease-[var(--ease-smooth-out)] motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          >
            <path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
      </motion.span>
    </button>
  );
}
