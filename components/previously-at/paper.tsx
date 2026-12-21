"use client";

import { animate, useReducedMotion, type AnimationPlaybackControls } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const CORNER = 18; // px folded over at rest

type Point = [x: number, y: number];
const polygon = (points: Point[]) => `polygon(${points.map(([x, y]) => `${x}px ${y}px`).join(",")})`;

/**
 * A w × h sheet creased along the 45° line x + y = `crease`. The face is what's left before the
 * crease; the flap is everything past it, mirrored back over the face.
 */
function fold(w: number, h: number, crease: number) {
  const s = Math.max(0, crease);
  const face: Point[] = [[0, 0]];
  const past: Point[] = [];
  if (s >= w) {
    face.push([w, 0], [w, s - w]);
    past.push([w, s - w], [w, h]);
  } else {
    face.push([s, 0]);
    past.push([s, 0], [w, 0], [w, h]);
  }
  if (s >= h) {
    face.push([s - h, h], [0, h]);
    past.push([s - h, h]);
  } else {
    face.push([0, s]);
    past.push([0, h], [0, s]);
  }
  return { face: polygon(face), flap: polygon(past.map(([x, y]) => [s - y, s - x])) };
}

// The resting fold in plain CSS, so the server's HTML already has it.
const REST = {
  face: `polygon(0 0, 100% 0, 100% calc(100% - ${CORNER}px), calc(100% - ${CORNER}px) 100%, 0 100%)`,
  flap: `polygon(calc(100% - ${CORNER}px) calc(100% - ${CORNER}px), 100% calc(100% - ${CORNER}px), calc(100% - ${CORNER}px) 100%)`,
};

/** A paper card with a folded corner. `open` peels it right off what's `under` it. */
export function Paper({ open = false, under, children }: { open?: boolean; under?: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLSpanElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  const flap = useRef<HTMLSpanElement>(null);
  const peeled = useRef(0); // 0 at rest, 1 off
  const running = useRef<AnimationPlaybackControls | null>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const target = open ? 1 : 0;
    if (peeled.current === target) return;
    const draw = (t: number) => {
      peeled.current = t;
      const { offsetWidth: w, offsetHeight: h } = root.current!;
      const clip = t === 0 ? REST : fold(w, h, (w + h - CORNER) * (1 - t));
      face.current!.style.clipPath = clip.face;
      flap.current!.style.clipPath = clip.flap;
    };
    if (still) {
      draw(target);
      return;
    }
    // A spring, so letting go half way runs back from there.
    running.current = animate(peeled.current, target, {
      type: "spring",
      duration: open ? 0.55 : 0.4,
      bounce: 0,
      onUpdate: draw,
      onComplete: () => draw(target),
    });
    return () => running.current?.stop();
  }, [open, still]);

  return (
    <span ref={root} className="relative block h-22 w-full overflow-hidden rounded-md">
      {under}
      <span
        ref={face}
        className="absolute inset-0 grid place-items-center bg-white dark:bg-[#1e1e1d]"
        style={{ clipPath: REST.face }}
      >
        {children}
      </span>
      <span
        ref={flap}
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(135deg,#ececea,#d6d6d2)] dark:bg-[linear-gradient(135deg,#343432,#2a2a28)]"
        style={{ clipPath: REST.flap }}
      />
    </span>
  );
}
