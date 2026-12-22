"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Critter } from "./critter";

// Decided in /proto/claude-hint as "Peek+": see plans/claude-critters-decision.md.
const DELAY = 3000; // on screen this long before the first knock
const EVERY = 6000; // between visits, while the intro stays in view
const TIMES = 3; // visits per page view, then it gives up
const HOP = 3; // px
const TILT = 8; // deg
const GAP = 200; // ms between the knock and the peek
const RISE = 9; // px of Claude above the tile
const HOLD = 1500; // ms up
const SIZE = 18; // px wide; one of the Claude's pixels is 1.125px
const MET = "claude-critters-met";

/** Two quick hops of the tile, like someone inside knocking. An opacity blink under reduced motion. */
function knock(tile: SVGElement, still: boolean) {
  tile.style.transformOrigin = "50% 100%";
  if (still) return tile.animate([{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 900, easing: "ease-in-out" }).finished;
  const up = "cubic-bezier(0.33, 1, 0.68, 1)";
  const down = "cubic-bezier(0.32, 0, 0.67, 0)";
  return tile.animate(
    [
      { transform: "none", easing: up },
      { transform: `translateY(${-HOP}px) rotate(${-TILT}deg)`, offset: 0.2, easing: down },
      { transform: "none", offset: 0.4, easing: up },
      { transform: `translateY(${-HOP * 0.7}px) rotate(${TILT * 0.6}deg)`, offset: 0.58, easing: down },
      { transform: "none", offset: 0.76 },
      { transform: "none" },
    ],
    { duration: 720 },
  ).finished;
}

/**
 * The hint that the intro's Claude tile can be pressed, for people who haven't found the Claudes yet.
 * The tile knocks twice and a Claude climbs out over its top edge, blinks, and ducks back, a few times
 * while the intro is in view. Hovering peeks too. Once someone has let the Claudes out, it never runs again.
 */
export function Peek({ out, children }: { out: boolean; children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  const still = !!useReducedMotion();
  const [found, setFound] = useState<boolean | null>(null); // null until storage is read
  const [at, setAt] = useState<{ left: number; top: number; size: number } | null>(null);
  const [up, setUp] = useState(false);
  const [blink, setBlink] = useState(false);
  const busy = useRef(false);
  const visits = useRef(0);
  const seen = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const alive = useRef(false);
  const later = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms));

  useEffect(() => {
    alive.current = true;
    const pending = timers.current;
    try {
      setFound((JSON.parse(localStorage.getItem(MET) ?? "[]") as string[]).length > 0);
    } catch {
      setFound(false);
    }
    return () => {
      alive.current = false;
      pending.forEach(clearTimeout);
    };
  }, []);
  useEffect(() => {
    if (out) setFound(true);
  }, [out]);

  // Where the tile sits in the wrapper, kept current as fonts load and the line rewraps.
  useLayoutEffect(() => {
    const el = box.current;
    const tile = el?.querySelector("svg");
    if (!el || !tile || found !== false) return;
    const read = () => {
      const a = el.getBoundingClientRect();
      const b = tile.getBoundingClientRect();
      setAt({ left: b.left - a.left, top: b.top - a.top, size: b.width });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    document.fonts?.ready.then(read);
    return () => ro.disconnect();
  }, [found]);

  /** Up, two blinks, down. */
  const peek = (then?: () => void) => {
    busy.current = true;
    setUp(true);
    later(HOLD * 0.3, () => setBlink(true));
    later(HOLD * 0.3 + 130, () => setBlink(false));
    later(HOLD * 0.3 + 300, () => setBlink(true));
    later(HOLD * 0.3 + 430, () => setBlink(false));
    later(HOLD, () => setUp(false));
    later(HOLD + 500, () => {
      busy.current = false;
      then?.();
    });
  };
  const visit = async () => {
    const tile = box.current?.querySelector("svg");
    if (!tile || busy.current || visits.current >= TIMES) return;
    busy.current = true;
    visits.current += 1;
    await knock(tile, still);
    if (!alive.current) return;
    later(GAP, () => peek(() => visits.current < TIMES && later(EVERY, () => seen.current && visit())));
  };

  // The first visit waits for the intro to have been on screen for DELAY in all, not counting time off screen or in a hidden tab.
  useEffect(() => {
    const el = box.current;
    if (!el || found !== false) return;
    let left = DELAY;
    let started = 0;
    let t: ReturnType<typeof setTimeout> | undefined;
    const pause = () => {
      if (t === undefined) return;
      clearTimeout(t);
      t = undefined;
      left -= Date.now() - started;
    };
    const run = () => {
      if (t !== undefined || left <= -1 || !seen.current || document.hidden) return;
      started = Date.now();
      t = setTimeout(() => {
        t = undefined;
        left = -1;
        visit();
      }, Math.max(0, left));
    };
    const io = new IntersectionObserver(([e]) => {
      seen.current = e.isIntersecting;
      if (seen.current) run();
      else pause();
    });
    io.observe(el);
    const vis = () => (document.hidden ? pause() : run());
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      clearTimeout(t);
    };
    // visit() only reads refs and stable values; restarting on every render would reset the clock.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found]);

  const hover = () => {
    if (!busy.current && found === false) peek();
  };
  return (
    <span
      ref={box}
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && hover()}
      onFocus={(e) => e.target.matches(":focus-visible") && hover()}
    >
      {children}
      {at && found === false && (
        // A window resting on the tile's top edge: the Claude waits below it, so it seems to climb out from behind the tile.
        <span
          aria-hidden="true"
          className="pointer-events-none absolute overflow-hidden"
          style={{ left: at.left + at.size / 2 - SIZE / 2, top: at.top - RISE, width: SIZE, height: RISE }}
        >
          <span
            className="absolute left-0 block"
            style={{
              top: RISE,
              transform: still || up ? `translateY(${-RISE}px)` : "none",
              opacity: still ? (up ? 1 : 0) : 1,
              transition: still
                ? "opacity 200ms ease-out"
                : up
                  ? "transform 340ms cubic-bezier(0.34, 1.45, 0.64, 1)"
                  : "transform 220ms cubic-bezier(0.55, 0, 1, 0.45)",
            }}
          >
            <Critter size={SIZE} walking={false} blinking={blink} flip={false} />
          </span>
        </span>
      )}
    </span>
  );
}
