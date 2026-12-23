"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useLayoutEffect, useRef, type KeyboardEvent } from "react";
import folder from "@/components/folder/folder.module.css";
import { Blank, useOnScreen, useOutsidePress } from "./blank";
import type { Field, How } from "./booking";

const ROW = 44; // px
const SIDE = 2; // rows shown above and below the middle one

/** For a finger: the word turns into an iOS-style wheel, in place. */
export function WheelBlank({ field, open, setOpen }: { field: Field; open: boolean; setOpen: (open: boolean) => void }) {
  const blank = useRef<HTMLButtonElement>(null);
  return (
    <span className={`relative inline-block ${open ? "z-30" : ""}`}>
      <Blank
        ref={blank}
        field={field}
        open={open}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
          e.preventDefault();
          setOpen(true);
        }}
      />
      <AnimatePresence>
        {open && (
          <Wheel
            field={field}
            done={(index, how) => {
              field.pick(index, how);
              setOpen(false);
              if (how === "key") blank.current?.focus();
            }}
          />
        )}
      </AnimatePresence>
    </span>
  );
}

function Wheel({ field, done }: { field: Field; done: (index: number, how: How) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const first = useRef(field.index);
  const still = useReducedMotion();
  useOnScreen(box);

  /** The row in the middle. */
  const middle = () =>
    Math.min(field.options.length - 1, Math.max(0, Math.round(drum.current!.scrollTop / ROW)));
  useOutsidePress(box, true, () => done(middle(), "pointer"));

  // Native scrolling does the spinning; this only bends the rows around the drum.
  const bend = useCallback(() => {
    const { scrollTop, children } = drum.current!;
    for (let i = 0; i < children.length; i++) {
      const row = children[i] as HTMLElement;
      const from = i - scrollTop / ROW;
      const far = Math.abs(from);
      row.style.opacity = String(Math.max(0, 1 - far * 0.36));
      row.style.transform =
        far > SIDE + 1 ? "" : `perspective(420px) rotateX(${from * -22}deg) scale(${1 - Math.min(0.22, far * 0.07)})`;
      row.setAttribute("aria-selected", String(far < 0.5));
    }
  }, []);

  useLayoutEffect(() => {
    drum.current!.scrollTop = first.current * ROW;
    bend();
    drum.current!.focus({ preventScroll: true });
  }, [bend]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      drum.current!.scrollTo({ top: (middle() + (e.key === "ArrowDown" ? 1 : -1)) * ROW, behavior: "instant" });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      done(middle(), "key");
    } else if (e.key === "Tab") {
      done(middle(), "key");
    } else if (e.key === "Escape") {
      e.preventDefault();
      done(field.index, "key");
    }
  };

  return (
    <motion.div
      ref={box}
      initial={still ? { opacity: 0 } : { opacity: 0, scaleX: 0.96, scaleY: 0.4 }}
      animate={{ opacity: 1, scaleX: 1, scaleY: 1 }}
      exit={{ opacity: 0, scaleY: still ? 1 : 0.6, pointerEvents: "none", transition: { duration: 0.14 } }}
      transition={{ type: "spring", duration: 0.34, bounce: 0.12 }}
      style={{ x: "-50%", y: "-50%" }}
      className="absolute top-1/2 left-1/2 rounded-2xl bg-popover shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_18px_44px_-12px_rgb(0_0_0/0.3)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]"
    >
      <span
        aria-hidden="true"
        style={{ height: ROW }}
        className={`${folder.folder} absolute inset-x-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-(--f-front)`}
      />
      <div
        ref={drum}
        role="listbox"
        aria-label={field.label}
        tabIndex={0}
        onScroll={bend}
        onKeyDown={onKeyDown}
        style={{ height: ROW * (SIDE * 2 + 1), paddingBlock: ROW * SIDE }}
        className={`${folder.folder} relative snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-2xl text-(--f-ink) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      >
        {field.options.map(({ value, text }, i) => (
          <div
            key={value}
            role="option"
            aria-selected={i === field.index}
            // The middle row is the choice: tapping it closes the wheel, tapping another spins to it.
            onClick={() => {
              if (i === middle()) done(i, "pointer");
              else drum.current!.scrollTo({ top: i * ROW, behavior: still ? "instant" : "smooth" });
            }}
            style={{ height: ROW }}
            className="flex cursor-pointer snap-center items-center justify-center px-5 whitespace-nowrap tabular-nums select-none"
          >
            {text}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
