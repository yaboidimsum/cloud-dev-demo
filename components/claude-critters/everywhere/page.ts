"use client";

// Reading a page Home's engine doesn't know: where a Claude can stand, what it can land on, and what
// Kumo has lit up.
import { useEffect, useState } from "react";
import { GUIDE } from "@/components/notch/guide";
import { SIZE, TALL, type Perch as Ledge } from "../engine";

export type Perch = { el: Element; y: number; min: number; max: number };
const lastLine = (el: Element) => {
  const r = document.createRange();
  r.selectNodeContents(el);
  return [...r.getClientRects()].filter((q) => q.width > 4 && q.height > 4).at(-1);
};

/** Where a Claude can stand on this page, top to bottom, in page coordinates: after each heading's words, on top of each card that has none. */
export function perches(): Perch[] {
  const main = document.querySelector("main");
  if (!main) return [];
  const found: Perch[] = [];
  for (const h of main.querySelectorAll("h1, h2, h3")) {
    const p = spotOn(h);
    if (p) found.push(p);
  }
  // Cards with no heading of their own (the art pieces): on the top edge.
  for (const card of main.querySelectorAll("article")) {
    if (card.querySelector("h1, h2, h3")) continue;
    const r = card.getBoundingClientRect();
    if (r.width < 160 || r.height < 60) continue;
    found.push({ el: card, y: r.top + scrollY - TALL + 2, min: r.left + scrollX + 12, max: r.right + scrollX - SIZE - 12 });
  }
  return found.sort((a, b) => a.y - b.y);
}

/** Where a Claude stands on one element: after a heading's last line, or on the top edge of anything else. */
export function spotOn(el: Element): Perch | null {
  if (el.closest("[aria-hidden='true'], [data-notch]")) return null;
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height) return null;
  const heading = el.matches("h1, h2, h3") ? el : el.querySelector("h1, h2, h3");
  const right = Math.min(innerWidth, el.closest("li, article, a, section")?.getBoundingClientRect().right ?? innerWidth) - SIZE - 8;
  if (heading) {
    const line = lastLine(heading);
    if (line) {
      const start = line.right + 12;
      if (start < right) return { el, y: line.bottom + scrollY - TALL, min: start + scrollX, max: Math.max(start, Math.min(start + 180, right)) + scrollX };
      // No room after the words: on top of the heading, at its right, clear of a breadcrumb above it.
      const top = heading.getBoundingClientRect();
      return { el, y: top.top + scrollY - TALL + 2, min: Math.max(top.left, right - 120) + scrollX, max: right + scrollX };
    }
  }
  return { el, y: box.top + scrollY - TALL + 2, min: box.left + 12 + scrollX, max: Math.max(box.left + 12, Math.min(box.right, innerWidth) - SIZE - 12) + scrollX };
}

/** What a thrown Claude can land on here: the words of each heading, and the top of each card or list item. */
export function ledges(): Ledge[] {
  const main = document.querySelector("main");
  if (!main) return [];
  const found: Ledge[] = [];
  const add = (r: DOMRect, name: string) => r.width > 40 && r.height > 0 && found.push({ x1: r.left + scrollX, x2: r.right + scrollX, y: r.top + scrollY, name });
  for (const h of main.querySelectorAll("h1, h2, h3")) {
    if (h.closest("[aria-hidden='true']")) continue;
    const range = document.createRange();
    range.selectNodeContents(h);
    const name = (h as HTMLElement).innerText.replace(/\(opens in new tab\)/g, "").trim().split(/[:!–—(]/)[0].trim();
    add(range.getBoundingClientRect(), name.length > 28 ? "a heading" : `“${name}”`);
  }
  for (const card of main.querySelectorAll("li, article")) add(card.getBoundingClientRect(), "a card");
  return found;
}

/** The places Kumo has lit up right now, and a count that goes up each time it lights new ones. */
export function useGuided() {
  const [state, setState] = useState<{ targets: Element[]; n: number }>({ targets: [], n: 0 });
  useEffect(() => {
    const on = (e: Event) => {
      const targets = (e as CustomEvent<Element[]>).detail;
      setState((s) => (!targets.length && !s.targets.length ? s : { targets, n: s.n + 1 }));
    };
    addEventListener(GUIDE, on);
    return () => removeEventListener(GUIDE, on);
  }, []);
  return state;
}

/**
 * Calls `f` with the first of these whose top the visitor can see: on screen, above the dock, and not
 * under the notch while its answer is open (now, if one already is). Returns the cancel.
 */
export function whenSeen(els: Element[], f: (el: Element) => void) {
  const seen = () => {
    const notch = document.querySelector("[data-notch] [class*=drop-shadow]")?.getBoundingClientRect();
    const top = notch && notch.height > 60 ? notch.bottom + 24 : 110;
    return els.find((el) => {
      const r = el.getBoundingClientRect();
      return r.top > top - 4 && r.top < innerHeight - 140;
    });
  };
  const now = seen();
  if (now) {
    f(now);
    return () => {};
  }
  // Polled, not on scroll: closing the notch uncovers a place without a scroll.
  const id = setInterval(() => {
    const el = seen();
    if (!el) return;
    clearInterval(id);
    f(el);
  }, 200);
  return () => clearInterval(id);
}
