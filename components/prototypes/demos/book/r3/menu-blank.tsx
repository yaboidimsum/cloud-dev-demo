"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import folder from "@/components/folder/folder.module.css";
import { Blank, useOnScreen, useOutsidePress } from "./parts";
import type { Field } from "@/components/book-call/booking";

const ROW = 40; // px

/** For a mouse: a list under the word, growing from the cursor. */
export function MenuBlank({ field }: { field: Field }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [origin, setOrigin] = useState("50%");
  const root = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const highlight = useMotionValue(0);
  const still = useReducedMotion();
  const id = useId();

  const close = () => {
    setOpen(false);
    setActive(null);
  };
  useOutsidePress(root, open, close);

  const show = (from: string, at: number | null) => {
    setOrigin(from);
    setActive(at);
    if (at !== null) highlight.set(at * ROW);
    setOpen(true);
  };

  // The highlight appears under the pointer, then follows it from row to row.
  const point = (index: number) => {
    if (active === null || still) highlight.set(index * ROW);
    else animate(highlight, index * ROW, { type: "spring", duration: 0.22, bounce: 0 });
    setActive(index);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        show("50%", field.index);
        return;
      }
      const step = e.key === "ArrowDown" ? 1 : -1;
      const next = Math.min(field.options.length - 1, Math.max(0, (active ?? field.index) + step));
      highlight.set(next * ROW);
      setActive(next);
      list.current!.querySelectorAll("[role=option]")[next].scrollIntoView({ block: "nearest" });
    } else if (open && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      field.pick(active ?? field.index, "key");
      close();
    } else if (open && (e.key === "Escape" || e.key === "Tab")) {
      if (e.key === "Escape") e.preventDefault();
      close();
    }
  };

  return (
    <span ref={root} className={`relative inline-block ${open ? "z-20" : ""}`}>
      <Blank
        field={field}
        open={open}
        role="combobox"
        aria-controls={id}
        aria-activedescendant={open && active !== null ? `${id}-${active}` : undefined}
        onKeyDown={onKeyDown}
        onClick={(e) => {
          if (open) close();
          // detail is 0 when the click came from the keyboard.
          else if (e.detail) show(`${e.clientX - e.currentTarget.getBoundingClientRect().left}px`, null);
          else show("50%", field.index);
        }}
      />
      <AnimatePresence>
        {open && (
          <Popover key="menu" origin={origin} still={!!still}>
            <Options
              ref={list}
              id={id}
              field={field}
              active={active}
              onPoint={point}
              onLeave={() => setActive(null)}
              onPick={(index) => {
                field.pick(index);
                close();
              }}
            >
              <motion.li
                role="presentation"
                aria-hidden="true"
                style={{ y: highlight, height: ROW }}
                className={`${folder.folder} pointer-events-none absolute inset-x-0 top-0 rounded-lg bg-(--f-front) transition-opacity duration-150 ease-out ${active === null ? "opacity-0" : ""}`}
              />
            </Options>
          </Popover>
        )}
      </AnimatePresence>
    </span>
  );
}

function Popover({ origin, still, children }: { origin: string; still: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useOnScreen(ref);
  return (
    <motion.div
      ref={ref}
      initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: still ? 1 : 0.98, pointerEvents: "none", transition: { duration: 0.12 } }}
      transition={{ type: "spring", duration: 0.26, bounce: 0 }}
      style={{ transformOrigin: `${origin} 0px` }}
      className="absolute top-[calc(100%+6px)] left-0 min-w-full rounded-xl bg-popover p-1 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_10px_-2px_rgb(0_0_0/0.08),0_18px_36px_-12px_rgb(0_0_0/0.25)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]"
    >
      {children}
    </motion.div>
  );
}

function Options({
  ref,
  id,
  field,
  active,
  onPoint,
  onLeave,
  onPick,
  children,
}: {
  ref: RefObject<HTMLUListElement | null>;
  id: string;
  field: Field;
  active: number | null;
  onPoint: (index: number) => void;
  onLeave: () => void;
  onPick: (index: number) => void;
  children: React.ReactNode;
}) {
  // Opens with the current choice in the middle.
  const first = useRef(field.index);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.scrollTop = first.current * ROW - (el.clientHeight - ROW) / 2;
  }, [ref]);

  return (
    <ul
      ref={ref}
      id={id}
      role="listbox"
      aria-label={field.label}
      onPointerLeave={onLeave}
      className="relative max-h-64 overflow-y-auto overscroll-contain text-base font-normal tracking-normal [scrollbar-width:thin]"
    >
      {children}
      {field.options.map(({ value, text }, i) => (
        <li
          key={value}
          id={`${id}-${i}`}
          role="option"
          aria-selected={i === field.index}
          onPointerMove={() => i !== active && onPoint(i)}
          onClick={() => onPick(i)}
          style={{ height: ROW }}
          className={`${folder.folder} relative flex cursor-pointer items-center justify-between gap-4 rounded-lg px-3 whitespace-nowrap tabular-nums transition-colors duration-100 ease-out ${i === active ? "text-(--f-ink)" : "text-foreground"}`}
        >
          {text}
          {i === field.index && <Check aria-hidden="true" className="size-4" />}
        </li>
      ))}
    </ul>
  );
}
