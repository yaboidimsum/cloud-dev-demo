"use client";

import { useEffect, useLayoutEffect, useRef, type ComponentProps, type PointerEvent, type RefObject } from "react";
import folder from "@/components/folder/folder.module.css";
import type { Field } from "./booking";
import { Roll } from "./roll";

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

/** A blank in the sentence: the picked word on folder blue. */
export function Blank({ field, open, ...props }: { field: Field; open: boolean } & ComponentProps<"button">) {
  const { ref: fill, ...hover } = useFill();
  const { text } = field.options[field.index];
  return (
    <button
      type="button"
      aria-label={`${field.label}: ${text}`}
      aria-haspopup="listbox"
      aria-expanded={open}
      {...hover}
      {...props}
      className={`${folder.folder} relative inline-block cursor-pointer touch-manipulation rounded-[0.28em] bg-(--f-front) px-[0.32em] leading-[1.38] text-(--f-ink) transition-[scale] duration-150 ease-out select-none before:absolute before:inset-x-0 before:-inset-y-[0.12em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]`}
    >
      <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[inherit]">
        <span ref={fill} className={`${fillClass} bg-(--f-back)`} />
        <span
          className={`absolute inset-0 bg-(--f-back) transition-opacity duration-150 ease-out ${open ? "" : "opacity-0"}`}
        />
      </span>
      <span className="relative">
        <Roll text={text} direction={field.direction} instant={field.how === "key"} />
        <svg
          viewBox="0 0 10 6"
          aria-hidden="true"
          className={`ml-[0.28em] inline-block w-[0.42em] align-[0.14em] transition-[rotate] duration-200 ease-[var(--ease-smooth-out)] motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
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
      </span>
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
