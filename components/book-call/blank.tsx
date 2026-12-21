"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type PointerEvent,
  type RefObject,
} from "react";
import folder from "@/components/folder/folder.module.css";
import type { Field } from "./booking";
import { glide, Roll } from "./roll";

const GUTTER = 16; // px kept clear at the sides of the screen

/**
 * A hover fill that opens where the cursor comes in and closes toward where it leaves.
 * Put `ref` and `fillClass` on a layer that covers the button, and the handlers on the button.
 */
export function useFill() {
  const ref = useRef<HTMLSpanElement>(null);
  const circle = (e: PointerEvent, radius: string) => {
    const box = ref.current!.getBoundingClientRect();
    const share = (v: number) => Math.min(100, Math.max(0, v * 100));
    return `circle(${radius} at ${share((e.clientX - box.left) / box.width)}% ${share((e.clientY - box.top) / box.height)}%)`;
  };
  return {
    ref,
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const { style } = ref.current!;
      // At rest: move the closed circle to the way in before opening it. Still closing: just turn back.
      if (ref.current!.getAnimations().length === 0) {
        style.transitionDuration = "0s";
        style.clipPath = circle(e, "0%");
        void ref.current!.offsetWidth;
        style.transitionDuration = "";
      }
      style.clipPath = circle(e, "150%");
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === "mouse") ref.current!.style.clipPath = circle(e, "0%");
    },
  };
}
export const fillClass =
  "absolute inset-0 transition-[clip-path] duration-[320ms] ease-[var(--ease-smooth-out)] [clip-path:circle(0%_at_50%_50%)] motion-reduce:transition-none";

/**
 * A blank in the sentence: the picked word on folder blue. It takes its new width at once; only the
 * blue, the caret and what shows of the word grow or shrink to it.
 */
export function Blank({ field, open, ref, ...props }: { field: Field; open: boolean } & ComponentProps<"button">) {
  const { ref: fill, ...hover } = useFill();
  const { text } = field.options[field.index];
  const button = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => button.current!);
  const still = useReducedMotion();
  const cut = field.how === "key" || still;

  const width = useRef<number | null>(null);
  const extra = useMotionValue(0); // px the blue still has to lose, or gain if negative
  const right = useTransform(extra, (px) => -px);
  const clipPath = useTransform(extra, (px) => `inset(0px ${-px}px 0px 0px round 0.28em)`);
  useLayoutEffect(() => {
    const next = button.current!.offsetWidth;
    const lost = width.current === null ? 0 : width.current - next;
    width.current = next;
    if (cut) extra.jump(0);
    else if (lost) {
      const velocity = extra.getVelocity();
      extra.jump(extra.get() + lost);
      animate(extra, 0, glide(velocity));
    }
  }, [text, cut, extra]);

  return (
    <button
      ref={button}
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
        <span
          className={`absolute inset-0 bg-(--f-back) transition-opacity duration-150 ease-out ${open ? "" : "opacity-0"}`}
        />
      </motion.span>
      <motion.span style={{ clipPath }} className="relative -mx-[0.32em] block px-[0.32em]">
        <Roll text={text} direction={field.direction} instant={field.how === "key"} />
        <motion.span style={{ x: extra }} className="ml-[0.28em] inline-block">
          <svg
            viewBox="0 0 10 6"
            aria-hidden="true"
            className={`inline-block w-[0.42em] align-[0.14em] transition-[rotate] duration-200 ease-[var(--ease-smooth-out)] motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          >
            <path
              d="m1 1 4 4 4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.span>
      </motion.span>
    </button>
  );
}

/** Calls `leave` when something outside `ref` is pressed. */
export function useOutsidePress(ref: RefObject<HTMLElement | null>, active: boolean, leave: () => void) {
  const latest = useRef(leave);
  useEffect(() => {
    latest.current = leave;
  });
  useEffect(() => {
    if (!active) return;
    const press = (e: globalThis.PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) latest.current();
    };
    addEventListener("pointerdown", press);
    return () => removeEventListener("pointerdown", press);
  }, [ref, active]);
}

/** Nudges a panel sideways as it opens, so it never runs off the screen. */
export function useOnScreen(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current!;
    el.style.marginLeft = "0px";
    // It may already be scaled down for its entrance, so work from its centre and its full width.
    const box = el.getBoundingClientRect();
    const origin = parseFloat(getComputedStyle(el).transformOrigin) / el.offsetWidth;
    const left = box.left + box.width * origin - el.offsetWidth * origin;
    const over = left + el.offsetWidth - (document.documentElement.clientWidth - GUTTER);
    el.style.marginLeft = `${over > 0 ? -over : Math.max(0, GUTTER - left)}px`;
  }, [ref]);
}
