"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import folder from "@/components/folder/folder.module.css";
import { homeTime, HOME_ZONE, requestLinks, useBooking, type Booking, type Field } from "@/components/book-call/booking";
import { MenuBlank } from "./menu-blank";
import { fillClass, Roll, spring, tune, useFill } from "./parts";
import { WheelBlank } from "./wheel-blank";

export type Mode = "glide" | "wrap" | "fixed";
type Entry = {
  el: HTMLSpanElement;
  x: MotionValue<number>;
  y: MotionValue<number>;
  o: MotionValue<number>;
  gone: boolean;
  leaving?: boolean;
  at?: { left: number; top: number };
};
const Entries = createContext<RefObject<Map<string, Entry>> | null>(null);

/** A word or a blank: one thing that never breaks and moves as one. */
function Token({ id, gone = false, children }: { id: string; gone?: boolean; children: ReactNode }) {
  const entries = useContext(Entries)!;
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const o = useMotionValue(gone ? 0 : 1);
  const filter = useTransform(o, (v) => (v > 0.99 ? "none" : `blur(${((1 - v) * 3).toFixed(2)}px)`));
  useLayoutEffect(() => {
    entries.current.set(id, { ...entries.current.get(id), el: ref.current!, x, y, o, gone });
  });
  return (
    <motion.span
      ref={ref}
      aria-hidden={gone || undefined}
      style={{ x, y, opacity: o, filter }}
      className={`${gone ? "pointer-events-none absolute" : "relative"} inline-block whitespace-nowrap has-[[role=listbox]]:z-20`}
    >
      {children}
    </motion.span>
  );
}

/** Lays the sentence out once, then carries every token from where it is to where it now belongs. */
function useFlow(mode: Mode, key: string, instant: boolean) {
  const entries = useRef(new Map<string, Entry>());
  const box = useRef<HTMLDivElement>(null);
  const height = useMotionValue<number | string>("auto");
  const last = useRef(0);

  useLayoutEffect(() => {
    const settle = (cut: boolean) => {
      const tall = box.current!.offsetHeight;
      if (cut || !last.current) height.jump(tall);
      else if (tall !== last.current) animate(height as MotionValue<number>, tall, spring());
      last.current = tall;

      for (const t of entries.current.values()) {
        const { el, x, y, o } = t;
        if (t.gone) {
          // Fades where it stood; the others close up without it.
          el.style.left = `${t.at?.left ?? 0}px`;
          el.style.top = `${t.at?.top ?? 0}px`;
          if (cut || !t.at) o.jump(0);
          else animate(o, 0, { duration: 0.12 / tune.speed });
          t.at = undefined;
          continue;
        }
        const was = t.at;
        const now = { left: el.offsetLeft, top: el.offsetTop };
        t.at = now;
        if (cut || !was) {
          x.jump(0);
          y.jump(0);
          t.leaving = false;
          if (cut) o.jump(1);
          else animate(o, 1, { duration: 0.24 / tune.speed, delay: o.get() < 1 ? 0.08 / tune.speed : 0 });
          continue;
        }
        const dx = was.left - now.left;
        const dy = was.top - now.top;
        if (!dx && !dy) continue;
        const vx = x.getVelocity();
        const vy = y.getVelocity();
        x.jump(x.get() + dx);
        y.jump(y.get() + dy);
        if (t.leaving) continue; // still fading out: it lands on the new spot either way
        if (mode === "wrap" && Math.abs(dy) > 8) {
          // Off one end of its line, in at the other end of the next, the way text wraps.
          const way = dy < 0 ? 1 : -1; // 1 down a line, -1 up a line
          t.leaving = true;
          animate(x, x.get() + way * 10, { duration: 0.1 / tune.speed, ease: "easeOut" });
          animate(o, 0, {
            duration: 0.1 / tune.speed,
            ease: "easeOut",
            onComplete: () => {
              if (!t.leaving) return;
              t.leaving = false;
              x.jump(way * -16);
              y.jump(0);
              animate(x, 0, spring());
              animate(o, 1, { duration: 0.2 / tune.speed, ease: "easeOut" });
            },
          });
        } else {
          animate(x, 0, spring(vx));
          animate(y, 0, spring(vy));
        }
      }
    };
    settle(instant);

    let width = box.current!.offsetWidth;
    const watch = new ResizeObserver(() => {
      if (box.current!.offsetWidth === width) return;
      width = box.current!.offsetWidth;
      settle(true);
    });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [mode, key, instant, height]);

  return { entries, box, height };
}

const TOUCH = "(pointer: coarse)";
const watchTouch = (changed: () => void) => {
  const query = matchMedia(TOUCH);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

export function FlowBookCall({ mode }: { mode: Mode }) {
  const touch = useSyncExternalStore<boolean | null>(watchTouch, () => matchMedia(TOUCH).matches, () => null);
  return touch === null ? <div className="h-[250px]" /> : <Request touch={touch} mode={mode} />;
}

function Request({ touch, mode }: { touch: boolean; mode: Mode }) {
  const [zone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone || HOME_ZONE);
  const booking = useBooking(zone);
  const [wheel, setWheel] = useState<string | null>(null);
  const still = useReducedMotion();
  const { topic, length, day, time } = booking.fields;
  const texts = [topic, length, day, time].map((f) => f.options[f.index].text);
  const before = useRef(texts);
  const byKey = [topic, length, day].some((f, i) => texts[i] !== before.current[i] && f.how === "key");
  useEffect(() => {
    before.current = texts;
  });
  const { entries, box, height } = useFlow(mode, texts.join("|"), byKey || !!still);

  const blank = (field: Field) =>
    touch ? (
      <WheelBlank
        field={field}
        open={wheel === field.id}
        setOpen={(open) => setWheel((now) => (open ? field.id : now === field.id ? null : now))}
      />
    ) : (
      <MenuBlank field={field} />
    );
  const plain = `transition-opacity duration-200 ease-out ${wheel ? "opacity-35" : ""}`;
  const word = (id: string, text: string, gone?: boolean) => (
    <Token id={id} gone={gone}>
      <span className={plain}>{text}</span>
    </Token>
  );
  const fixed = mode === "fixed";
  const phone = fixed && <br className="md:hidden" />;

  return (
    <Entries value={entries}>
      <motion.div style={{ height }}>
        <div
          ref={box}
          className={`relative leading-[1.65] font-medium tracking-[-0.022em] text-foreground sm:text-[30px] ${fixed ? "text-[clamp(20px,6.5vw,25px)] whitespace-nowrap" : "text-[25px]"}`}
        >
          {word("lets", "Let’s")} {word("talk", "talk")} {word("about", "about")} {phone}
          <Token id="topic">{blank(topic)}</Token> {fixed && <br />}
          {word("for", "for")} <Token id="length">{blank(length)}</Token> {word("on", "on", booking.dayIsNear)} {phone}
          <Token id="day">{blank(day)}</Token> {word("at", "at")}{" "}
          <Token id="time">
            {blank(time)}
            <span className={plain}>.</span>
          </Token>
        </div>
      </motion.div>
      <Send booking={booking} />
    </Entries>
  );
}

const HINT = "Opens Google Calendar with me as a guest. I’ll confirm from there.";

function Send({ booking }: { booking: Booking }) {
  const { calendar, email } = requestLinks(booking);
  const { ref: fill, ...hover } = useFill();
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!opened) return;
    const timer = setTimeout(() => setOpened(false), 2600);
    return () => clearTimeout(timer);
  }, [opened]);

  const home = homeTime(booking);
  const { direction, how } = booking.fields.time;
  const label =
    "relative col-start-1 row-start-1 inline-flex items-center gap-1.5 justify-self-center transition-[color,opacity,filter,translate] duration-200 ease-out [@media(hover:hover)]:group-hover:text-(--f-ink)";

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={calendar}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpened(true)}
          {...hover}
          className={`${folder.folder} group relative inline-grid h-11 touch-manipulation items-center overflow-hidden rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-[scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]`}
        >
          <span ref={fill} aria-hidden="true" className={`${fillClass} bg-(--f-back)`} />
          <span className={`${label} ${opened ? "-translate-y-2 opacity-0 blur-[2px] motion-reduce:translate-none" : ""}`}>
            Send an invite
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-[translate] duration-200 ease-out motion-safe:[@media(hover:hover)]:group-hover:translate-x-0.5 motion-safe:[@media(hover:hover)]:group-hover:-translate-y-0.5"
            />
            <span className="sr-only"> (opens Google Calendar in a new tab)</span>
          </span>
          <span
            aria-live="polite"
            className={`${label} ${opened ? "" : "translate-y-2 opacity-0 blur-[2px] motion-reduce:translate-none"}`}
          >
            {opened && (
              <>
                <Check aria-hidden="true" className="size-4" />
                Opened
              </>
            )}
          </span>
        </a>
        <a
          href={email}
          className="inline-flex h-11 touch-manipulation items-center rounded-full px-4 text-[15px] max-[379px]:px-0 font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]"
        >
          Email me instead
        </a>
      </div>
      <p className="mt-3 text-[13px] text-pretty text-muted-foreground">
        {home ? (
          <>
            Your time. That’s <Roll text={home.time} direction={direction} instant={how === "key"} />
            {home.day} for me in Jakarta.
          </>
        ) : (
          HINT
        )}
      </p>
    </div>
  );
}
