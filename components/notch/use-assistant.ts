import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { IndexEntry } from "@/lib/search-index";
import { lit } from "./guide";
import { answer, pageOf, type Reply } from "./page";

export type Phase = "closed" | "menu" | "listening" | "thinking" | "answer";
type Asked = { id: number; question: string };

export const WORD = 170; // ms a tapped question takes per word, as if it were spoken
const SCROLLED = 24; // px
const SANDEVISTAN = /^\s*sandevistan[.!]*\s*$/i;
const STAR_WARS = /^\s*star\s*wars[.!]*\s*$/i;

/** What the notch is doing. Any of it can be cut short: a new question, or closing, cancels what was coming. */
export function useAssistant(available: boolean, entries: IndexEntry[], path: string) {
  const still = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("closed");
  const [asked, setAsked] = useState<Asked | null>(null);
  // The last question that has its answer, which is still there while the next one is thought about.
  const [shown, setShown] = useState<(Asked & { reply: Reply }) | null>(null);
  // The answer whose places on the page are being pointed at. It outlives the open notch: a touch to
  // scroll closes the notch, and that's exactly when the arrows are needed.
  const [guide, setGuide] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const focus = useRef<"none" | "keep" | "field">("none");

  const cancel = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const after = (ms: number, then: () => void) => timers.current.push(setTimeout(then, ms));

  const ask = (question: string, how: "tapped" | "typed") => {
    cancel();
    setGuide(null);
    focus.current = !root.current!.contains(document.activeElement) ? "none" : how === "typed" ? "field" : "keep";
    const next = { id: Date.now(), question };
    setAsked(next);
    // A tapped question is heard word by word. A typed one has already been said.
    const listening = how === "tapped" && !still ? question.split(" ").length * WORD + 350 : 0;
    setPhase(listening ? "listening" : "thinking");
    if (listening) after(listening, () => setPhase("thinking"));
    // Asked on its own, it isn't a question: everyone out overclocks, or the Claudes are attacked from orbit.
    // Loaded while Kumo thinks.
    const overclock = SANDEVISTAN.test(question) && import("@/components/claude-critters/sandevistan/sandevistan");
    const raid = STAR_WARS.test(question) && import("@/components/claude-critters/star-wars/star-wars");
    after(listening + 1000 + Math.random() * 1000, () => {
      if (raid) {
        setShown({ ...next, reply: { say: "Incoming! Something big just dropped out of hyperspace.", next: [] } });
        setPhase("answer");
        void raid.then((m) => m.starWars());
        return;
      }
      if (overclock) {
        setShown({ ...next, reply: { say: "Overclocking everyone for a few seconds. Try to keep up.", next: [] } });
        setPhase("answer");
        void overclock.then((m) => m.sandevistan());
        return;
      }
      setShown({ ...next, reply: answer(question, pageOf(path, entries), entries, available) });
      setPhase("answer");
      setGuide(next.id);
    });
  };
  const close = useCallback(
    (refocus = false) => {
      cancel();
      setPhase("closed");
      // Closed on purpose, with the button or Escape: the page comes back too.
      if (refocus) {
        setGuide(null);
        button.current!.focus({ preventScroll: true });
      }
    },
    [cancel],
  );
  const toggle = () => (phase === "closed" ? setPhase("menu") : close());
  useEffect(() => cancel, [cancel]);

  // The view that had focus is put away, so focus moves on: to the field for whoever is typing.
  useEffect(() => {
    if (focus.current === "none" || phase === "closed" || phase === "menu") return;
    const field = root.current!.querySelector<HTMLInputElement>("[data-live] input");
    if (phase === "answer" && focus.current === "field") field?.focus({ preventScroll: true });
    else if (!root.current!.contains(document.activeElement)) root.current!.focus({ preventScroll: true });
  }, [phase]);

  // Turning to anything else puts it away. An answer moves the page itself, so there scrolling doesn't.
  useEffect(() => {
    if (phase === "closed") return;
    const from = scrollY;
    const press = (e: PointerEvent) => {
      if (!root.current!.contains(e.target as Node) && !(e.target as Element).closest?.("[data-kumo-beacon]")) close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const scroll = () => {
      if (phase === "menu" && Math.abs(scrollY - from) > SCROLLED) close();
    };
    addEventListener("pointerdown", press);
    addEventListener("keydown", key);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("pointerdown", press);
      removeEventListener("keydown", key);
      removeEventListener("scroll", scroll);
    };
  }, [phase, close]);

  const endGuide = useCallback(() => setGuide(null), []);
  return { available, phase, asked, shown, root, button, ask, close, toggle, guide, endGuide };
}
export type Assistant = ReturnType<typeof useAssistant>;

/** On Home: scrolls to the section that answers, and dims the rest until the visitor scrolls on. */
export function useGuide(section: string | undefined, id: number | undefined) {
  const still = useReducedMotion();
  useEffect(() => {
    const heading = section && section !== "top" ? document.getElementById(section) : null;
    const target = section === "top" ? document.querySelector("main header") : heading?.closest("section");
    if (!target) return;
    const top = section === "top" ? 0 : heading!.getBoundingClientRect().top + scrollY - Math.min(260, innerHeight * 0.33);
    scrollTo({ top, behavior: still ? "instant" : "smooth" });

    const rest = [...target.parentElement!.children].filter((el): el is HTMLElement => el !== target && el instanceof HTMLElement);
    for (const el of rest) {
      el.style.transition = "opacity 450ms ease";
      el.style.opacity = "0.18";
    }
    lit([target]);
    const restore = () => {
      rest.forEach((el) => (el.style.opacity = ""));
      lit([]);
    };
    addEventListener("wheel", restore, { passive: true, once: true });
    addEventListener("touchmove", restore, { passive: true, once: true });
    return () => {
      restore();
      removeEventListener("wheel", restore);
      removeEventListener("touchmove", restore);
    };
  }, [section, id, still]);
}
