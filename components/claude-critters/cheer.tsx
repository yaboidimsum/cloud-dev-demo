"use client";

// When a visitor changes the Book a call sentence, every Claude that's out runs over and cheers on top
// of it. When the visitor wanders off, they wait a few seconds, then trudge home glum. It borrows the
// Claudes through the engine's DIRECT and WHO events, so it never touches their own state. It tells
// anyone else who wants to join in (Codex and the swift, on Home) through PARTY, and keeps the talking
// down to three at a time, never two bubbles on top of each other, while it's on.
import { useEffect } from "react";
import { line as says } from "./cheer-lines";
import { DIRECT, QUIET, SIZE, TALL, WHO, type Direct, type Who } from "./engine";

const SPEED = 700; // px/s, running over
const WAIT = 3000; // ms after the visitor leaves before they go home
const HOP = 10; // px, each cheering hop
const GRAVITY = 2600; // the engine's
const BUBBLE = 320; // a bubble's width and a bit: two talking closer than this would overlap
const SENTENCE = ".text-\\[25px\\]";

type Here = { key: string; look: string; x: number; y: number; facing: 1 | -1 };

/** The party, for anyone joining in: it starts (who's there, and when they'll all have arrived), gets another cheer, and ends. */
export const PARTY = "claude:party";
export type Party = { phase: "start"; here: Here[]; arrive: number } | { phase: "more" | "end" };
const announce = (d: Party) => dispatchEvent(new CustomEvent<Party>(PARTY, { detail: d }));
const TALKERS = 3; // talking at once while the party's on, Codex included
const quiet = (n: number | null) => dispatchEvent(new CustomEvent<number | null>(QUIET, { detail: n }));

const tell = (d: Direct) => dispatchEvent(new CustomEvent<Direct>(DIRECT, { detail: d }));
/** Everyone out and free to borrow: not in the visitor's hands, not mid-throw. */
const roll = () => {
  let out: { key: string; look: string; x: number; y: number }[] = [];
  dispatchEvent(new CustomEvent<Who>(WHO, { detail: { reply: (r) => (out = r) } }));
  return out;
};
/** How long a hop of this height stays in the air. */
const air = (h: number) => Math.sqrt((8 * Math.max(1, h)) / GRAVITY);

/** A row standing on the sentence's first line, two rows if one won't fit (top left of each Claude). */
function spots(n: number, sec: Element) {
  const r = (sec.querySelector(SENTENCE) ?? sec).getBoundingClientRect();
  const left = r.left + scrollX;
  const top = r.top + scrollY - TALL + 6;
  const width = Math.min(r.width, innerWidth - 24);
  const per = Math.max(1, Math.floor((width - SIZE) / (SIZE * 0.8)) + 1);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / per);
    const inRow = Math.min(per, n - row * per);
    const j = i - row * per;
    const x = left + (inRow > 1 ? (j / (inRow - 1)) * (width - SIZE) : (width - SIZE) / 2) + (row ? SIZE * 0.4 : 0);
    return { x, y: top - row * 16, facing: (j < inRow / 2 ? 1 : -1) as 1 | -1 };
  });
}

export default function Cheer() {
  useEffect(() => {
    const sec = document.querySelector('section[aria-labelledby="book-heading"]');
    if (!sec) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let here: Here[] = []; // who came over, and where each one stands
    let timers: ReturnType<typeof setTimeout>[] = [];
    let leave: ReturnType<typeof setTimeout> | undefined;
    let touched = 0; // when the visitor last pressed or typed in the section
    let party = 0; // when they all got there; 0 while they're still on their way
    let loud: ReturnType<typeof setTimeout> | undefined;
    const talking: { x: number; until: number }[] = [];
    const later = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    const clear = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    const free = () => new Set(roll().map((b) => b.key));

    /** Says it if nobody near is mid-sentence; otherwise waits for them to finish. */
    const say = (h: Here, text: string, extra: Partial<Direct> = {}) => {
      const now = Date.now();
      const busy = talking.filter((t) => t.until > now && Math.abs(t.x - h.x) < BUBBLE);
      const wait = busy.length ? Math.max(...busy.map((t) => t.until)) - now + 150 : 0;
      const words = text.split(" ").length;
      talking.push({ x: h.x, until: now + wait + 700 + words * 45 + Math.max(4000, words * 220) + 200 });
      later(wait, () => tell({ key: h.key, say: text, ...extra }));
    };

    const cheer = (first: boolean) => {
      // The ones furthest apart speak first, so their bubbles stay clear of each other. One that's been
      // thrown and isn't back yet sits this one out.
      const ok = free();
      const order = here.filter((h) => ok.has(h.key)).sort((a, b) => a.x - b.x);
      const speakers = first ? [order[0], order.at(-1)] : [order[Math.floor(Math.random() * order.length)]];
      [...new Set(speakers)].forEach((h, i) => h && later(i * 500, () => say(h, says(h.look, first ? "yay" : "more"), { face: "happy" })));
    };

    /** A hop each, in a wave along the row, until they're sent home. */
    const celebrate = () => {
      here.forEach((h, i) => {
        const bounce = () => {
          if (!here.includes(h)) return;
          // Thrown out of the party, it hops back to its spot on its own; it joins in again once it's there.
          if (free().has(h.key)) tell({ key: h.key, to: { x: h.x, y: h.y }, hop: air(HOP), arms: true, face: "happy" });
          later(900, bounce);
        };
        later(i * 90, bounce);
      });
    };

    const gather = () => {
      const all = roll();
      if (!all.length) return;
      // The sentence rolls through a word or two on its way to the new one: only a change after the
      // party has started, and not one right on top of the last, gets another cheer.
      if (here.length) {
        if (party && Date.now() - party > 1200) {
          party = Date.now();
          cheer(false);
          announce({ phase: "more" });
        }
        return;
      }
      quiet(TALKERS);
      clearTimeout(loud);
      if (still) {
        // No running about: the ones already in view cheer where they are, and come back there if thrown.
        here = all.map((b) => ({ ...b, facing: 1 }));
        here.forEach((h) => tell({ key: h.key, post: { x: h.x, y: h.y } }));
        party = Date.now();
        for (const h of here.slice(0, 2)) say(h, says(h.look, "yay"), { face: "happy", arms: true });
        announce({ phase: "start", here, arrive: 0 });
        return;
      }
      // The nearest get the nearest spots, so nobody runs through the crowd.
      const left = [...all];
      const run = (d: number) => Math.min(2600, Math.max(300, (d / SPEED) * 1000));
      let arrive = 0;
      here = spots(all.length, sec).map((p) => {
        left.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
        const b = left.shift()!;
        const ms = run(Math.hypot(b.x - p.x, b.y - p.y));
        arrive = Math.max(arrive, ms);
        tell({ key: b.key, to: { x: p.x, y: p.y }, ms, face: "wide", post: p });
        return { key: b.key, look: b.look, x: p.x, y: p.y, facing: p.facing };
      });
      announce({ phase: "start", here, arrive });
      // Faced the right way once they're all there, then the party.
      later(arrive + 50, () => {
        party = Date.now();
        here.forEach((h) => tell({ key: h.key, facing: h.facing, face: "happy", arms: true }));
        cheer(true);
        celebrate();
      });
    };

    const disband = () => {
      if (!here.length) return;
      const gone = here;
      here = [];
      party = 0;
      clear();
      announce({ phase: "end" });
      // Talking as usual once they're on their way home.
      loud = setTimeout(() => quiet(null), 4000);
      const ok = free();
      const order = gone.filter((h) => ok.has(h.key)).sort((a, b) => a.x - b.x);
      [order[0], order.at(-1)].filter((h, i, xs) => h && xs.indexOf(h) === i).forEach((h, i) => later(i * 400, () => say(h!, says(h!.look, "aw"), { face: "shut", arms: false })));
      for (const h of gone) tell({ key: h.key, face: "shut", arms: false });
      // A sigh, then a trudge home. Sending one home also takes its post away, so one still in the air lands home.
      gone.forEach((h, i) => later(1400 + i * 120, () => tell({ key: h.key, home: "walk", speed: 140 })));
    };

    const stay = () => {
      clearTimeout(leave);
      leave = undefined;
    };
    const wander = () => {
      if (!here.length || leave) return;
      leave = setTimeout(() => {
        leave = undefined;
        disband();
      }, WAIT);
    };

    // A change the visitor made: the sentence reads differently just after they pressed or typed in it.
    const sentence = () => sec.querySelector(SENTENCE)?.textContent ?? "";
    let was = sentence();
    let settle: ReturnType<typeof setTimeout>;
    const watch = new MutationObserver(() => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        const now = sentence();
        if (now === was) return;
        was = now;
        if (Date.now() - touched > 4000) return;
        stay();
        gather();
      }, 160);
    });
    watch.observe(sec, { subtree: true, childList: true, characterData: true });
    const press = () => (touched = Date.now());
    // Menus can open outside the section: pressing in one still counts. A tap anywhere else on a touch
    // screen is the visitor moving on.
    const anyPress = (e: Event) => {
      if (sec.contains(e.target as Node) || (e.target as Element).closest?.("[role=menu], [role=listbox], [role=dialog]")) press();
      else if ((e as PointerEvent).pointerType !== "mouse") wander();
    };
    const exit = (e: PointerEvent) => e.pointerType === "mouse" && wander();
    const view = new IntersectionObserver(([en]) => (en.isIntersecting ? stay() : wander()), { threshold: 0.15 });
    view.observe(sec);
    addEventListener("pointerdown", anyPress, true);
    addEventListener("keydown", press, true);
    sec.addEventListener("pointerenter", stay);
    sec.addEventListener("pointerleave", exit as EventListener);
    return () => {
      watch.disconnect();
      view.disconnect();
      removeEventListener("pointerdown", anyPress, true);
      removeEventListener("keydown", press, true);
      sec.removeEventListener("pointerenter", stay);
      sec.removeEventListener("pointerleave", exit as EventListener);
      clearTimeout(settle);
      clearTimeout(leave);
      clearTimeout(loud);
      clear();
      if (here.length) announce({ phase: "end" });
      quiet(null);
      for (const h of here) tell({ key: h.key, home: "walk" });
    };
  }, []);

  return null;
}
