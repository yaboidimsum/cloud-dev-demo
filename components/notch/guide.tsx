"use client";

import { useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./notch.module.css";

type Where = "up" | "down" | "here";
const DIM = "0.18"; // as on Home

/** Fired on window whenever the places Kumo lights up change: the places, or none once it's over. */
export const GUIDE = "kumo:guide";
export const lit = (targets: Element[]) => dispatchEvent(new CustomEvent<Element[]>(GUIDE, { detail: targets }));
/** Fired on window whenever the notch changes what it's doing: "closed", "menu", "listening", "thinking" or "answer". */
export const PHASE = "kumo:phase";

/** Everything in the page except the targets and what holds them goes quiet. Returns the undo. */
function focus(targets: Element[]) {
  const main = document.querySelector("main");
  if (!main) return () => {};
  lit(targets);
  const keep = new Set<Element>();
  for (const t of targets) for (let x: Element | null = t; x && x !== main; x = x.parentElement) keep.add(x);
  const quiet = new Set<HTMLElement>();
  for (const k of keep) for (const sib of k.parentElement?.children ?? []) if (!keep.has(sib) && sib instanceof HTMLElement) quiet.add(sib);
  for (const el of quiet) {
    el.style.transition = "opacity 450ms ease";
    el.style.opacity = DIM;
  }
  return () => {
    quiet.forEach((el) => (el.style.opacity = ""));
    lit([]);
  };
}

/**
 * Where on the page the answer is. The page doesn't move on its own: what answers stays lit, the rest
 * dims, and arrows on the screen's edge point at whatever is out of view. It ends when each place has
 * been seen and scrolled past, or with a tap on the page.
 */
export function Beacon({ targets, open, onDone }: { targets: Element[]; open: boolean; onDone: () => void }) {
  const still = !!useReducedMotion();
  const [where, setWhere] = useState<Where[]>([]);
  const seen = useRef(new Set<Element>());
  const frame = useRef(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => focus(targets), [targets]);

  useLayoutEffect(() => {
    seen.current = new Set();
    const read = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const now = targets.map((el): Where => {
          const r = el.getBoundingClientRect();
          return r.bottom < 72 ? "up" : r.top > innerHeight - 120 ? "down" : "here";
        });
        targets.forEach((el, i) => now[i] === "here" && seen.current.add(el));
        if (seen.current.size === targets.length && !now.includes("here")) return done.current();
        setWhere((prev) =>
          prev.length === now.length && prev.every((w, i) => w === now[i]) ? prev : now,
        );
      });
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      cancelAnimationFrame(frame.current);
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, [targets]);

  // A tap on the page, not a scroll, says they've got it.
  useEffect(() => {
    let from: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      const t = e.target as Element;
      from = t.closest("[data-notch], [data-kumo-beacon]") || targets.some((el) => el.contains(t)) ? null : { x: e.clientX, y: e.clientY };
    };
    const up = (e: PointerEvent) => {
      if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 10) done.current();
      from = null;
    };
    addEventListener("pointerdown", down, true);
    addEventListener("pointerup", up, true);
    return () => {
      removeEventListener("pointerdown", down, true);
      removeEventListener("pointerup", up, true);
    };
  }, [targets]);

  const go = (el: Element) => {
    // Clear of the answer while it's open, of the closed notch when it isn't.
    const offset = open ? Math.max(300, Math.min(innerHeight * 0.44, 400)) : 96;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - offset, behavior: still ? "instant" : "smooth" });
  };
  // An arrow only for what hasn't been seen yet.
  const down = targets.filter((el, i) => where[i] === "down" && !seen.current.has(el));
  const up = targets.filter((el, i) => where[i] === "up" && !seen.current.has(el));
  if (!down.length && !up.length) return null;
  const chip = `pointer-events-auto flex h-11 max-w-[15rem] touch-manipulation items-center gap-2 rounded-full bg-black/85 pr-4 pl-3 text-[14px] font-medium text-white shadow-[0_6px_16px_rgb(0_0_0/0.2)] backdrop-blur-md transition-[scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:shadow-[0_0_0_1px_rgb(255_255_255/0.14)] ${styles.beacon}`;
  return createPortal(
    <>
      {!!down.length && (
        <div data-kumo-beacon className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] z-[35] flex justify-center">
          <button type="button" onClick={() => go(down[0])} className={chip}>
            <ArrowDown aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{down.length > 1 ? `${down.length} more below` : labelOf(down[0]) || "Below"}</span>
          </button>
        </div>
      )}
      {!!up.length && (
        <div data-kumo-beacon className="pointer-events-none fixed top-[calc(4rem+env(safe-area-inset-top,0px))] right-3 z-[35] flex">
          <button type="button" data-up onClick={() => go(up.at(-1)!)} className={chip}>
            <ArrowUp aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{up.length > 1 ? `${up.length} more above` : labelOf(up[0]) || "Above"}</span>
          </button>
        </div>
      )}
    </>,
    document.body,
  );
}

/** What to call a place in an arrow: a card's title, or the start of what it says. */
function labelOf(el: Element) {
  const t = ((el.querySelector("h2, h3, a") ?? el) as HTMLElement).innerText?.replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, "").replace(/\s+/g, " ").trim() ?? "";
  return t.length > 28 ? `${t.slice(0, 27).trimEnd()}…` : t;
}
