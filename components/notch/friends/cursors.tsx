"use client";

// Kumo's friends' cursors, on whatever page they share with you.
import { useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { arrivedAt, useWorld, type Friend } from "./world";

export default function Cursors() {
  const world = useWorld();
  const path = usePathname();
  const still = !!useReducedMotion();
  const height = useDocHeight();
  // After the new page has laid out.
  useEffect(() => {
    const t = setTimeout(arrivedAt, 400);
    return () => clearTimeout(t);
  }, [path]);
  const here = useMemo(
    () => (world.on ? world.friends.filter((f) => f.path === path) : []),
    [world.on, world.friends, path],
  );
  const shown = useLinger(here);
  if (!height) return null;
  return (
    // As tall as the page and clipped to it, so a cursor near the edge never makes the page scroll
    // sideways. Under the notch and the dock, over everything else, and nothing in it can be clicked.
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-30 w-full overflow-clip select-none"
      style={{ height }}
    >
      {shown.map(({ f, gone }) => (
        <Cursor key={f.id} f={f} gone={gone} still={still} />
      ))}
    </div>
  );
}

function Cursor({
  f,
  gone,
  still,
}: {
  f: Friend;
  gone: boolean;
  still: boolean;
}) {
  const away = f.doing === "away";
  const hand = useRef<HTMLDivElement>(null);
  useHand(hand, f.x, f.y, still ? 0 : f.ms, still || away);
  // Near the right edge the name goes on the cursor's left: moved by a transform, so the flip isn't a layout shift.
  const flip =
    typeof window !== "undefined" && f.x - scrollX > innerWidth - 160;
  return (
    // Fades in from @starting-style, and out while it lingers (see useLinger). Plain CSS: a cursor that
    // was mid-fade when it left could leave framer-motion's exit unfinished, stuck on the page.
    <div
      className={`absolute top-0 left-0 transition-opacity duration-300 ease-out starting:opacity-0 motion-reduce:transition-none ${gone || f.leaving ? "opacity-0" : away ? "opacity-45" : "opacity-100"}`}
    >
      <div ref={hand} className="will-change-transform">
        {/* One shape with one outline: the stroke is painted under the fill, so it only shows outside. */}
        <svg
          width="20"
          height="22"
          viewBox="0 0 20 22"
          className="block overflow-visible drop-shadow-[0_1px_2px_rgb(0_0_0/0.3)]"
        >
          <path
            d="M2.5 1.5 L2.5 17.2 L6.6 13.6 L9.4 19.8 L12.2 18.6 L9.5 12.6 L15 12.3 Z"
            fill={f.color}
            stroke="white"
            strokeWidth="2.4"
            strokeLinejoin="round"
            paintOrder="stroke"
          />
        </svg>
        <span
          className={`absolute top-[17px] flex h-5 items-center gap-1 rounded-full pr-2 pl-1 text-[11px] leading-none font-semibold whitespace-nowrap text-white shadow-[0_0_0_1.5px_white,0_1px_3px_rgb(0_0_0/0.25)] left-[12px] ${flip ? "-translate-x-full" : ""}`}
          style={{ background: f.color }}
        >
          {/* The cat is in the tag, a face with its ears, so the arrow stays a clean arrow. */}
          <svg
            viewBox="0 0 14 14"
            aria-hidden="true"
            className="size-3.5 shrink-0"
          >
            <path
              d="M2.2 5.6 L2.8 1.6 L5.6 3.8 Q7 3.4 8.4 3.8 L11.2 1.6 L11.8 5.6 Q12.6 7 12.4 8.4 Q11.6 12.4 7 12.4 Q2.4 12.4 1.6 8.4 Q1.4 7 2.2 5.6 Z"
              fill="white"
            />
            <circle cx="5.1" cy="8" r="0.9" fill={f.color} />
            <circle cx="8.9" cy="8" r="0.9" fill={f.color} />
          </svg>
          {f.name}
          {away && <span className="font-medium text-white/75">away</span>}
        </span>
      </div>
    </div>
  );
}

// ——— How a hand moves ———
// Not in a straight line at one speed: along a slight arc, fast off the mark and slow into the target
// (minimum-jerk), a little past it on long moves and back, and never quite still while resting.

/** Minimum-jerk: the speed profile of a reaching hand. */
const reach = (t: number) => t * t * t * (10 - 15 * t + 6 * t * t);
type P = { x: number; y: number };
const bezier = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return {
    x:
      u * u * u * a.x +
      3 * u * u * t * b.x +
      3 * u * t * t * c.x +
      t * t * t * d.x,
    y:
      u * u * u * a.y +
      3 * u * u * t * b.y +
      3 * u * t * t * c.y +
      t * t * t * d.y,
  };
};

/** Drives the cursor's transform frame by frame, outside React. */
function useHand(
  el: RefObject<HTMLDivElement | null>,
  x: number,
  y: number,
  ms: number,
  rest: boolean,
) {
  const at = useRef<P | null>(null);
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    const draw = (p: P) => {
      at.current = p;
      node.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    };
    const to = { x, y };
    // First placement, a jump (a new page, or reduced motion): straight there.
    if (!at.current || !ms) draw(to);
    if (rest && !ms) return;
    const from = { ...at.current! };
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const dir = dist ? { x: dx / dist, y: dy / dist } : { x: 0, y: 0 };
    const side = { x: -dir.y, y: dir.x };
    const bend = Math.min(70, dist * 0.16) * (Math.random() * 2 - 1);
    const over = dist > 140 ? Math.min(9, dist * 0.035) : 0;
    const end = { x: to.x + dir.x * over, y: to.y + dir.y * over };
    const c1 = {
      x: from.x + dx * 0.3 + side.x * bend,
      y: from.y + dy * 0.3 + side.y * bend,
    };
    const c2 = {
      x: from.x + dx * 0.75 + side.x * bend * 0.45,
      y: from.y + dy * 0.75 + side.y * bend * 0.45,
    };
    const travel = dist > 1 ? ms : 0;
    const settle = over ? 170 : 0;
    const seed = Math.random() * 100;
    const t0 = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const e = t - t0;
      if (e < travel) draw(bezier(from, c1, c2, end, reach(e / travel)));
      else if (e < travel + settle) {
        const u = reach((e - travel) / settle);
        draw({ x: end.x + (to.x - end.x) * u, y: end.y + (to.y - end.y) * u });
      } else if (rest) return draw(to);
      else {
        // A resting hand drifts by a pixel or so.
        const w = (e - travel - settle) / 1000;
        draw({
          x:
            to.x +
            Math.sin(w * 1.3 + seed) * 1.1 +
            Math.sin(w * 3.7 + seed) * 0.4,
          y:
            to.y +
            Math.cos(w * 1.1 + seed) * 0.9 +
            Math.sin(w * 2.9 + seed) * 0.35,
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [el, x, y, ms, rest]);
}

const LINGER = 320; // ms a cursor stays, fading, after its friend has gone

/** The friends to draw: those here, plus those who just left, for as long as they take to fade. */
function useLinger(here: Friend[]) {
  const [shown, setShown] = useState<
    { f: Friend; gone: boolean; since: number }[]
  >([]);
  useEffect(() => {
    const now = performance.now();
    const ids = new Set(here.map((f) => f.id));
    setShown((prev) => [
      ...here.map((f) => ({ f, gone: false, since: 0 })),
      ...prev
        .filter((p) => !ids.has(p.f.id))
        .map((p) => (p.gone ? p : { ...p, gone: true, since: now }))
        .filter((p) => now - p.since < LINGER),
    ]);
    const t = setTimeout(
      () =>
        setShown((prev) =>
          prev.filter((p) => !p.gone || performance.now() - p.since < LINGER),
        ),
      LINGER + 40,
    );
    return () => clearTimeout(t);
  }, [here]);
  return shown;
}

function useDocHeight() {
  const [h, setH] = useState(0);
  useEffect(() => {
    // The body's own height: scrollHeight would count this layer too, and never shrink on a shorter page.
    const read = () => setH(document.body.offsetHeight);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(document.body);
    return () => watch.disconnect();
  }, []);
  return h;
}
