"use client";

// React's easter egg on Home: pressing React turns on highlighting, like React DevTools' "highlight
// updates", and it stays on until React is pressed again. Every component keeps an outline and a render
// count, and whatever re-renders flashes. The Claudes re-render as they walk, now and then blinking,
// getting a new hat, or trading places. Decided in plans/home-eggs-decision.md (Highlight+).
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createFlag, EggButton } from "../egg-button";
import { SIZE, TALL } from "../engine";
import { OUTFITS } from "../outfits";
import { pageLayer, screenLayer } from "../overlay";
import { claudes, direct, inView, pick, react, still, type C } from "../reactions";
import { BIRD, FIXED, KIDS, OURS, ROOT, TOP } from "./parts";

export const HIGHLIGHT = "react:highlight";

const flag = createFlag();
const usePressed = () => useSyncExternalStore(flag.subscribe, flag.get, () => false);

/** The intro's React, as a toggle: it turns highlighting on, and off again. */
export function ReactToggle({ children }: { children: ReactNode }) {
  const pressed = usePressed();
  return (
    <EggButton name="react" label="React. Highlight every component as it renders" pressed={pressed} onClick={() => dispatchEvent(new Event(HIGHLIGHT))}>
      {children}
    </EggButton>
  );
}

const CALM = "oklch(0.74 0.12 200 / 0.4)";
/** A render's flash, by how many times that component rendered in the last 3s: cool to hot. */
const HEAT = ["oklch(0.74 0.12 200)", "oklch(0.76 0.15 150)", "oklch(0.85 0.15 95)", "oklch(0.76 0.16 60)", "oklch(0.66 0.2 28)"];
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const STAGGER = 40; // ms between levels of the tree as it mounts
const FLASH = 1100; // ms a render's flash takes to fade
const BLINK = 340; // ms a Claude takes to blink out and back
const BLUR = 6; // px, at the bottom of the blink
const EXTRA = 0.7; // share of a Claude's re-renders that bring a blink or a new hat
const SWAP = 14_000; // ms at least between two Claudes trading places
const HATS = Object.values(OUTFITS);
const LINES = {
  on: ["Everything’s outlined. Is Highlight updates on?", "Did you just turn on Highlight updates?"],
  props: ["New props. New hat.", "Who changed my props?", "Did you just re-render me?", "Props changed. I can feel it."],
  swap: ["Same props, new key.", "Who changed my key?", "Wrong spot. React will sort it out."],
  hot: ["Okay, stop re-rendering us.", "Somebody memo this page.", "That’s a lot of renders. useMemo?"],
};

type Box = { el: Element | null; name?: string; depth: number; fixed: boolean; div: HTMLDivElement; tag?: HTMLSpanElement; n: number; recent: number[]; last: number };
type Seen = { walking: boolean; facing: number; lent: boolean; look: string; next: number };

const standing = () => claudes().filter((c) => inView(c) && !c.walking && !c.lent);
/** A Claude's own button, found where it stands. */
const critter = (c: C) => document.elementsFromPoint(c.cx, c.cy).find((e) => e.tagName === "BUTTON" && e.closest("[data-critters]")) as HTMLElement | undefined;

/** Turns highlighting on, and returns what turns it off. */
function highlight() {
  const page = pageLayer();
  const screen = screenLayer();
  const boxes = new Map<Element | string, Box>();
  const seen = new Map<string, Seen>();
  const timers: ReturnType<typeof setTimeout>[] = [];
  let lent: string[] = [];
  let said = 0;
  let swapped = performance.now();
  let hovered: Element | null = null;
  let codexFace: string | undefined;

  const label = (b: Box) => b.tag && (b.tag.textContent = `<${b.name}> ×${b.n}`);
  const make = (el: Element | null, name: string | undefined, depth: number, fixed: boolean): Box => {
    const div = document.createElement("div");
    div.style.cssText = `position:absolute;left:0;top:0;border:1px solid ${CALM};border-radius:3px`;
    let tag: HTMLSpanElement | undefined;
    if (name) {
      tag = document.createElement("span");
      tag.style.cssText = `position:absolute;left:-1px;top:-15px;padding:0 4px;border-radius:3px 3px 3px 0;background:${CALM};color:oklch(0.2 0 0);font:500 9.5px/15px ui-monospace,SFMono-Regular,Menlo,monospace;white-space:nowrap;font-variant-numeric:tabular-nums`;
      div.append(tag);
    }
    (fixed ? screen : page).append(div);
    const b: Box = { el, name, depth, fixed, div, tag, n: 1, recent: [], last: 0 };
    label(b);
    return b;
  };
  const box = (key: Element | string, el: Element | null, name: string | undefined, depth: number, fixed: boolean) => {
    let b = boxes.get(key);
    if (!b) boxes.set(key, (b = make(el, name, depth, fixed)));
    return b;
  };
  const drop = (key: Element | string) => {
    boxes.get(key)?.div.remove();
    boxes.delete(key);
  };
  const place = (b: Box, r: DOMRect) => {
    b.div.style.transform = `translate3d(${r.left + (b.fixed ? 0 : scrollX)}px, ${r.top + (b.fixed ? 0 : scrollY)}px, 0)`;
    b.div.style.width = `${r.width}px`;
    b.div.style.height = `${r.height}px`;
    b.div.style.display = r.width > 4 && r.height > 4 ? "" : "none";
    // The notch's label goes under it. A big box under the notch takes its label inside, clear of it;
    // a small one (a Claude) keeps it on top, or it would land on the next one's.
    if (b.tag) b.tag.style.top = b.fixed && r.top < 64 ? `${r.height}px` : !b.fixed && r.top < 64 && r.height > 100 ? `${64 - r.top}px` : "-15px";
  };
  /** One render: the count goes up and the box flashes, hotter the more it's rendered lately. */
  const pulse = (b: Box) => {
    const now = performance.now();
    if (now - b.last < 350) return 0;
    b.last = now;
    b.n++;
    b.recent = b.recent.filter((t) => t > now - 3000);
    b.recent.push(now);
    label(b);
    const color = HEAT[Math.min(HEAT.length, b.recent.length) - 1];
    b.div.animate([{ borderColor: color, boxShadow: `0 0 0 1px ${color}`, backgroundColor: `color-mix(in oklch, ${color} 12%, transparent)` }, { borderColor: CALM, boxShadow: "0 0 0 0 transparent", backgroundColor: "transparent" }], { duration: FLASH, easing: EASE });
    b.tag?.animate([{ backgroundColor: color }, { backgroundColor: CALM }], { duration: FLASH, easing: EASE });
    return b.recent.length;
  };
  const owner = (t: Element | null) => {
    for (let e = t; e; e = e.parentElement) {
      const b = boxes.get(e);
      if (b) return b;
    }
  };
  const talk = (key: string, line: string) => {
    const now = performance.now();
    if (now - said < 5000) return;
    said = now;
    react({ key, say: line, face: "wide", after: "open", ms: 1400 });
  };

  /** Every component, measured again: things grow, open and load. */
  const measure = () => {
    page.style.height = `${document.documentElement.scrollHeight}px`;
    const want: [Element, string | undefined, number][] = [];
    const main = document.querySelector("main");
    if (main) want.push([main, ROOT, 0]);
    for (const [s, name] of TOP) document.querySelectorAll(s).forEach((el) => want.push([el, name, 1]));
    for (const s of KIDS) document.querySelectorAll(s).forEach((el) => want.push([el, undefined, 2]));
    const bird = document.querySelector(BIRD);
    if (bird) want.push([bird, "Swift", 2]);
    const keep = new Set<Element>();
    for (const [el, name, depth] of want) {
      keep.add(el);
      place(box(el, el, name, depth, !!el.closest(FIXED)), el.getBoundingClientRect());
    }
    for (const k of [...boxes.keys()]) if (typeof k !== "string" && !keep.has(k)) drop(k);
  };

  /** Every frame: the Claudes' and Codex's boxes follow them, and a change in what a Claude is doing is a render. */
  let raf = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const now = performance.now();
    const all = claudes();
    const here = new Set(all.map((c) => c.key));
    for (const k of [...boxes.keys()]) if (typeof k === "string" && k !== "codex" && !here.has(k)) drop(k);
    for (const c of all) {
      const b = box(c.key, null, "Critter", 2, false);
      place(b, new DOMRect(c.cx - SIZE / 2, c.cy - TALL / 2, SIZE, TALL));
      const was = seen.get(c.key);
      // Walking, it also re-renders now and then on its own, like a parent passing it new props.
      const changed = !!was && (was.walking !== c.walking || was.facing !== c.facing || was.lent !== c.lent || was.look !== c.look || (c.walking && now > was.next));
      seen.set(c.key, { walking: c.walking, facing: c.facing, lent: c.lent, look: c.look, next: changed || !was ? now + 1200 + Math.random() * 2400 : was.next });
      if (!changed || !inView(c)) continue;
      const heat = pulse(b);
      if (!heat) continue;
      if (heat >= 4) talk(c.key, pick(LINES.hot));
      if (c.lent || Math.random() >= EXTRA) continue;
      if (Math.random() < 0.5) {
        // Remounted: it blinks out and back.
        critter(c)?.animate(
          still()
            ? [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }]
            : [{ opacity: 1, filter: "blur(0px)", scale: "1" }, { opacity: 0, filter: `blur(${BLUR}px)`, scale: "0.96", offset: 0.45 }, { opacity: 1, filter: "blur(0px)", scale: "1" }],
          { duration: BLINK, easing: "ease-in-out" },
        );
      } else {
        react({ key: c.key, wear: pick(HATS), ms: 3200 });
        if (Math.random() < 0.5) talk(c.key, pick(LINES.props));
      }
    }

    // Codex, when it's out, re-renders whenever its screen changes.
    const k = document.querySelector<HTMLElement>("[data-codex]");
    if (k) {
      const b = box("codex", null, "Codex", 2, false);
      place(b, k.getBoundingClientRect());
      if (k.dataset.face !== codexFace) {
        codexFace = k.dataset.face;
        pulse(b);
      }
    } else drop("codex");

    // Now and then two Claudes re-render with each other's keys, and trade places.
    if (!still() && !lent.length && now - swapped > SWAP) {
      swapped = now;
      const [a, b] = [...standing()].sort(() => Math.random() - 0.5);
      if (a && b) {
        direct({ key: a.key, to: { x: b.x, y: b.y }, hop: 0.6, face: "wide" });
        direct({ key: b.key, to: { x: a.x, y: a.y }, hop: 0.6, face: "wide" });
        lent = [a.key, b.key];
        talk(a.key, pick(LINES.swap));
        timers.push(setTimeout(home, 2600));
      }
    }
  };
  const home = () => {
    lent.forEach((key) => direct({ key, home: "hop" }));
    lent = [];
  };
  /** Pointing at a card is its hover state rendering, even where nothing in the page changes for it. */
  const point = (e: PointerEvent) => {
    const b = owner(e.target as Element);
    if (!b || b.depth < 2 || b.el === hovered) return;
    hovered = b.el;
    pulse(b);
  };
  // A part of the page rendered when React changed it: its classes, attributes, text or children.
  // Style writes are left out; those are animations, not renders.
  const watch = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "attributes" && m.attributeName === "style") continue;
      const t = m.target.nodeType === 1 ? (m.target as Element) : m.target.parentElement;
      if (!t || t.closest(OURS)) continue;
      const b = owner(t);
      if (b) pulse(b);
    }
  });

  measure();
  // Mounting: everything renders once, root first.
  for (const b of boxes.values()) b.div.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: b.depth * STAGGER, fill: "backwards" });
  const tick = setInterval(measure, 400);
  addEventListener("resize", measure);
  addEventListener("pointerover", point, true);
  watch.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
  raf = requestAnimationFrame(frame);
  const cs = standing();
  if (cs.length) talk(pick(cs).key, pick(LINES.on));

  return (fade: boolean) => {
    cancelAnimationFrame(raf);
    clearInterval(tick);
    removeEventListener("resize", measure);
    removeEventListener("pointerover", point, true);
    watch.disconnect();
    timers.forEach(clearTimeout);
    home();
    for (const l of [page, screen]) {
      if (!fade) {
        l.remove();
        continue;
      }
      l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" }).finished.then(() => l.remove(), () => l.remove());
    }
  };
}

/** Runs the highlighting while it's on, and turns it off when Home goes away. */
export default function Highlight() {
  useEffect(() => {
    let off: ((fade: boolean) => void) | null = null;
    const toggle = () => {
      if (off) {
        off(true);
        off = null;
      } else off = highlight();
      flag.set(!!off);
    };
    addEventListener(HIGHLIGHT, toggle);
    return () => {
      removeEventListener(HIGHLIGHT, toggle);
      off?.(false);
      flag.set(false);
    };
  }, []);
  return null;
}
