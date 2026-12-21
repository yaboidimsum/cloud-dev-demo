"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./kumo.css";

export const SKY = ["#00b4d8", "#0077ff", "#a5ecff", "#5e8bff"];

const HEAD =
  "M5.2 7.2C5.4 5.2 7.6 4.3 9.2 5.5L14 9.1C16.6 8.6 19.4 8.6 22 9.1L26.8 5.5C28.4 4.3 30.6 5.2 30.8 7.2L31.5 14.2C33.1 16.1 34 18.4 34 20.8C34 27.4 26.8 31.8 18 31.8C9.2 31.8 2 27.4 2 20.8C2 18.4 2.9 16.1 4.5 14.2Z";
// Where the light falls: x, y, radius, colour.
const LIGHTS = [
  [14.99, 8.44, 16.33, SKY[2]],
  [27.44, 12.82, 17.65, SKY[1]],
  [22.13, 25.75, 17.82, SKY[3]],
  [9.44, 20.72, 15.84, SKY[0]],
] as const;
// Every move is in kumo.css. He uses all of them, whatever he's doing.
const MOVES = [
  "slow-blink", "double-blink", "wink", "ear-flick", "head-tilt", "breathe", "doze", "glance", "purr", "loaf",
  "swell", "perk", "nod", "track", "lean-in", "glow", "sniff",
  "look-around", "look-up", "spin", "chatter", "wiggle", "chase", "tumble",
];
/**
 * Moving from one move to the next without a jump: before the swap, read where every part is right now,
 * then glide it back to rest while the next move waits (its CSS starts 240ms late, from rest).
 */
export function useGlide(svg: RefObject<SVGSVGElement | null>, move: string | undefined, prefix: string) {
  const parts = ["body", "lights", "eyes", "eye", "squint"].map((p) => `.${prefix}-${p}`);
  const from = useRef<{ transform: string; transformOrigin: string; opacity: string }[] | null>(null);
  const last = useRef(move);
  // Runs during render, before React swaps data-move: the old move is still on screen.
  if (last.current !== move && svg.current && !from.current) {
    from.current = parts.map((sel) => {
      const el = svg.current!.querySelector<SVGElement>(sel)!;
      const css = getComputedStyle(el);
      return { transform: css.transform, transformOrigin: css.transformOrigin, opacity: css.opacity };
    });
  }
  last.current = move;
  useLayoutEffect(() => {
    const start = from.current;
    from.current = null;
    if (!start || !svg.current) return;
    parts.forEach((sel, i) => {
      const el = svg.current!.querySelector<SVGElement>(sel)!;
      // A glide still running from an earlier swap: its value was read above, so it can go.
      el.getAnimations().forEach((a) => !(a instanceof CSSAnimation) && a.cancel());
      const { transform, transformOrigin, opacity } = start[i];
      if (transform === "none" && opacity === "1") return;
      el.animate(
        [
          { transform, transformOrigin, opacity },
          { transform: "none", transformOrigin, opacity: 1 },
        ],
        { duration: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [move]);
}

const any = () => MOVES[Math.floor(Math.random() * MOVES.length)];
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Kumo, the cat from my avatar, lit from inside. Listening or thinking, he picks a move at random and keeps it.
 * Resting and `lively`, he blinks, and every few seconds does one of his moves for a moment.
 */
export default function Kumo({ doing, lively = false, className = "size-[18px]" }: { doing?: "listening" | "thinking"; lively?: boolean; className?: string }) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const [move, setMove] = useState<string>();
  useGlide(svg, move, "kumo");

  useEffect(() => {
    if (still()) return;
    if (doing) {
      setMove(any());
      return;
    }
    setMove(undefined);
    if (!lively) return;
    let timer: ReturnType<typeof setTimeout>;
    const rest = () => {
      timer = setTimeout(() => {
        if (document.hidden) return rest();
        setMove(any());
        // One or two cycles of it, then back to resting.
        timer = setTimeout(() => {
          setMove(undefined);
          rest();
        }, 2400);
      }, 1500 + Math.random() * 3000);
    };
    rest();
    return () => clearTimeout(timer);
  }, [doing, lively]);

  return (
    <svg ref={svg} viewBox="0 0 36 36" aria-hidden="true" data-doing={doing} data-move={move} className={`kumo ${className} block shrink-0 overflow-visible`}>
      <defs>
        <clipPath id={`${id}head`}>
          <path d={HEAD} />
        </clipPath>
        {LIGHTS.map(([, , , color], i) => (
          <radialGradient key={color} id={`${id}${i}`}>
            <stop offset="0" stopColor={color} />
            <stop offset="0.45" stopColor={color} stopOpacity="0.75" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <g className="kumo-body">
        <g clipPath={`url(#${id}head)`}>
          <rect x="-6" y="-6" width="48" height="48" fill={SKY[2]} />
          <g className="kumo-lights">
            {LIGHTS.map(([x, y, r, color], i) => (
              <circle key={color} cx={x} cy={y} r={r} fill={`url(#${id}${i})`} />
            ))}
          </g>
        </g>
        <g className="kumo-eyes">
          <path className="kumo-squint" d="M9.2 16.6L13.6 19.1L9.2 21.8" fill="none" stroke="#000" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse className="kumo-eye" cx="24.6" cy="19.2" rx="2.1" ry="3.1" />
        </g>
      </g>
    </svg>
  );
}
