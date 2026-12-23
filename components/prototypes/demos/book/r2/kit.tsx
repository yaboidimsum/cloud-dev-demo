"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { createContext, use, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from "react";
import folder from "@/components/folder/folder.module.css";
import { HOURS, keyOf, requestLinks, time, type Booking, type Field } from "./booking";

export const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
/** 1 normally, 4 in slow motion. */
export const Slow = createContext(1);
export const useSpring = () => {
  const k = use(Slow);
  return (duration: number, bounce = 0) => ({ type: "spring" as const, duration: duration * k, bounce });
};

/** A word that rolls the way it changed: later or longer comes up from below, earlier drops in from above. */
export function Roll({ text, dir, instant }: { text: string; dir: number; instant: boolean }) {
  const sizer = useRef<HTMLSpanElement>(null);
  const width = useMotionValue(0);
  const first = useRef(true);
  const spring = useSpring();
  const springRef = useRef(spring);
  useEffect(() => { springRef.current = spring; });
  const still = useReducedMotion();
  useLayoutEffect(() => {
    const w = sizer.current!.getBoundingClientRect().width;
    if (first.current || instant || still) { width.set(w); first.current = false; return; }
    const run = animate(width, w, springRef.current(0.35));
    return () => run.stop();
  }, [text, instant, still, width]);
  useEffect(() => {
    let last = innerWidth;
    const resize = () => { if (innerWidth !== last) { last = innerWidth; width.set(sizer.current!.getBoundingClientRect().width); } };
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, [width]);
  const t = instant || still ? { duration: 0 } : spring(0.35);
  return (
    <motion.span className="relative inline-block text-left whitespace-nowrap tabular-nums" style={{ width }}>
      {"​"}
      <span ref={sizer} aria-hidden="true" className="invisible absolute top-0 left-0">{text}</span>
      <AnimatePresence initial={false} custom={dir}>
        <motion.span
          key={text}
          custom={dir}
          variants={{ from: (d: number) => ({ y: `${d * 60}%`, opacity: 0, filter: "blur(3px)" }), here: { y: "0%", opacity: 1, filter: "blur(0px)" }, gone: (d: number) => ({ y: `${d * -60}%`, opacity: 0, filter: "blur(3px)" }) }}
          initial="from" animate="here" exit="gone" transition={t}
          className="absolute top-0 left-0"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

/** The fill opens where the cursor comes in and closes toward where it leaves. */
export function useFill() {
  const ref = useRef<HTMLSpanElement>(null);
  const spot = (e: PointerEvent, r: string) => {
    const b = ref.current!.getBoundingClientRect();
    const c = (v: number) => Math.min(100, Math.max(0, v * 100));
    return `circle(${r} at ${c((e.clientX - b.left) / b.width)}% ${c((e.clientY - b.top) / b.height)}%)`;
  };
  const state = useRef(false);
  return {
    ref,
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const f = ref.current!;
      if (!state.current && f.getAnimations().length === 0) { f.style.transitionDuration = "0s"; f.style.clipPath = spot(e, "0%"); void f.offsetWidth; f.style.transitionDuration = ""; }
      state.current = true;
      f.style.clipPath = spot(e, "150%");
    },
    onPointerLeave: (e: PointerEvent) => { if (e.pointerType !== "mouse") return; state.current = false; ref.current!.style.clipPath = spot(e, "0%"); },
  };
}
export const fillClass = "absolute inset-0 transition-[clip-path] duration-[calc(320ms*var(--k))] ease-(--ease-smooth-out) [clip-path:circle(0%_at_50%_50%)] motion-reduce:transition-none";

export function Chip({ field, lit = false, children, className = "", fill, ...props }: { field: Field; lit?: boolean; fill: ReturnType<typeof useFill>; children?: ReactNode } & ComponentProps<"button">) {
  return (
    <button type="button" {...props} className={`${folder.folder} relative inline-block cursor-pointer rounded-[0.28em] leading-[1.38] bg-(--f-front) px-[0.32em] text-(--f-ink) transition-[scale] duration-150 ease-out before:absolute before:-inset-y-[0.1em] before:inset-x-0 active:scale-[0.97] ${ring} ${className}`}>
      <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[inherit]">
        <span ref={fill.ref} className={`${fillClass} bg-(--f-back)`} />
        <span className={`absolute inset-0 bg-(--f-back) transition-opacity duration-150 ${lit ? "" : "opacity-0"}`} />
      </span>
      <span className="relative">
        <Roll text={field.options[field.index].text} dir={field.dir} instant={field.how === "key"} />
        {children}
      </span>
    </button>
  );
}
export function Caret({ open }: { open: boolean }) {
  return <svg viewBox="0 0 10 6" aria-hidden="true" className={`ml-[0.28em] inline-block w-[0.42em] align-[0.14em] transition-[rotate] duration-[calc(200ms*var(--k))] ease-(--ease-smooth-out) ${open ? "rotate-180" : ""}`}><path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/** The sentence itself. "on" goes away when the day is today or tomorrow. */
export function Sentence({ book, dim = false, blank }: { book: Booking; dim?: boolean; blank: (f: Field) => ReactNode }) {
  const { topic, length, day, time: at } = book.fields;
  const word = `transition-opacity duration-200 ${dim ? "opacity-35" : ""}`;
  return (
    <div data-sentence className="text-[25px] leading-[1.65] font-medium tracking-[-0.022em] text-foreground sm:text-[30px]">
      <span className={word}>Let’s talk about </span>{blank(topic)}<span className={word}> for </span>{blank(length)}
      <span className={word}>{book.isNear ? " " : " on "}</span>{blank(day)}<span className={word}> at </span>{blank(at)}<span className={word}>.</span>
    </div>
  );
}

export function Actions({ book }: { book: Booking }) {
  const l = requestLinks(book.slot, book.length, book.zone, `Call with Awan about ${book.topic}`);
  const [sent, setSent] = useState(false);
  useEffect(() => { if (!sent) return; const t = setTimeout(() => setSent(false), 2600); return () => clearTimeout(t); }, [sent]);
  const fill = useFill();
  const away = book.zone !== HOURS.zone;
  const mine = time(book.slot, HOURS.zone);
  const nextDay = keyOf(book.slot, HOURS.zone) !== keyOf(book.slot, book.zone);
  const swap = "col-start-1 row-start-1 inline-flex items-center gap-1.5 transition-[opacity,filter,translate] duration-[calc(200ms*var(--k))] ease-out motion-reduce:translate-y-0";
  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-2">
        <a href={l.calendar} target="_blank" rel="noopener noreferrer" onClick={() => setSent(true)} onPointerEnter={fill.onPointerEnter} onPointerLeave={fill.onPointerLeave}
          className={`${folder.folder} group relative inline-grid h-11 items-center overflow-hidden rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-[scale] duration-150 ease-out active:scale-[0.97] ${ring}`}>
          <span ref={fill.ref} aria-hidden="true" className={`${fillClass} bg-(--f-back)`} />
          <span className={`relative transition-colors duration-200 [@media(hover:hover)]:group-hover:text-(--f-ink) ${swap} ${sent ? "-translate-y-2 opacity-0 blur-[2px]" : ""}`}>
            Send an invite
            <ArrowUpRight aria-hidden="true" className="size-4 transition-[translate] duration-200 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5 motion-reduce:translate-none" />
          </span>
          <span aria-live="polite" className={`relative justify-self-center transition-colors duration-200 [@media(hover:hover)]:group-hover:text-(--f-ink) ${swap} ${sent ? "" : "translate-y-2 opacity-0 blur-[2px]"}`}>{sent && <><Check aria-hidden="true" className="size-4" />Opened</>}</span>
        </a>
        <a href={l.email} className={`inline-flex h-11 items-center rounded-full px-4 text-[15px] font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-secondary active:scale-[0.97] ${ring}`}>Email me instead</a>
      </div>
      <p className="mt-3 text-[13px] text-muted-foreground">
        {away ? <>Your time. That’s <Roll text={mine} dir={book.fields.time.dir} instant={book.fields.time.how === "key"} /> {nextDay ? "the next day " : ""}for me in Jakarta.</> : "Opens Google Calendar with me as a guest. I’ll confirm from there."}
      </p>
    </div>
  );
}
