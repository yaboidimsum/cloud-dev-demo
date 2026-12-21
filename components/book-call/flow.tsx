"use client";

import { animate, motion, useMotionValue, type MotionValue } from "framer-motion";
import { createContext, useContext, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { glide } from "./roll";

type Piece = {
  el: HTMLSpanElement;
  x: MotionValue<number>;
  y: MotionValue<number>;
  opacity: MotionValue<number>;
  gone: boolean;
  /** Where it was last laid out. */
  at?: { left: number; top: number };
};
type Pieces = RefObject<Map<string, Piece>>;
const Pieces = createContext<Pieces | null>(null);

/**
 * Text that re-wraps without jumping. The new line breaks are laid out at once, then every `Piece`
 * glides from where it was to where it now belongs, and the height follows.
 * Animating a word's real width instead makes the line break halfway through, and the rest teleport.
 *
 * `layoutKey` changes with anything that can move a line. `instant` skips the glide.
 */
export function Flow({
  layoutKey,
  instant,
  className,
  children,
}: {
  layoutKey: string;
  instant: boolean;
  className: string;
  children: ReactNode;
}) {
  const pieces = useRef<Map<string, Piece>>(new Map());
  const box = useRef<HTMLDivElement>(null);
  const height = useMotionValue<number | string>("auto");
  const tall = useRef(0);

  useLayoutEffect(() => {
    const el = box.current!;
    const settle = (cut: boolean) => {
      const before = tall.current;
      tall.current = el.offsetHeight;
      if (cut || !before) height.jump(tall.current);
      else if (tall.current !== before) animate(height as MotionValue<number>, tall.current, glide());
      for (const piece of pieces.current.values()) place(piece, cut);
    };
    settle(instant);

    let width = el.offsetWidth;
    const watch = new ResizeObserver(() => {
      if (el.offsetWidth === width) return;
      width = el.offsetWidth;
      settle(true);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [layoutKey, instant, height]);

  return (
    <Pieces value={pieces}>
      <motion.div style={{ height }}>
        <div ref={box} className={`relative ${className}`}>
          {children}
        </div>
      </motion.div>
    </Pieces>
  );
}

function place(piece: Piece, cut: boolean) {
  const { el, x, y, opacity, at } = piece;
  if (piece.gone) {
    // Fades where it stood while the others close up.
    if (at) {
      el.style.left = `${at.left}px`;
      el.style.top = `${at.top}px`;
    }
    if (cut || !at) opacity.jump(0);
    else animate(opacity, 0, { duration: 0.12 });
    piece.at = undefined;
    return;
  }

  const now = { left: el.offsetLeft, top: el.offsetTop };
  piece.at = now;
  if (cut || !at) {
    x.jump(0);
    y.jump(0);
    if (cut) opacity.jump(1);
    else if (opacity.get() < 1) animate(opacity, 1, { duration: 0.24, delay: 0.08 });
    return;
  }
  // Mid-glide, it carries on from where it is, at the speed it has.
  for (const [value, moved] of [
    [x, at.left - now.left],
    [y, at.top - now.top],
  ] as const) {
    if (!moved) continue;
    const velocity = value.getVelocity();
    value.jump(value.get() + moved);
    animate(value, 0, glide(velocity));
  }
}

/** A word or a blank inside a `Flow`: it never breaks, and it moves as one. `gone` takes it out of the line. */
export function Piece({ id, gone = false, children }: { id: string; gone?: boolean; children: ReactNode }) {
  const pieces = useContext(Pieces)!;
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(gone ? 0 : 1);
  // Runs before the Flow's own effect, which reads these.
  useLayoutEffect(() => {
    pieces.current.set(id, { at: pieces.current.get(id)?.at, el: ref.current!, x, y, opacity, gone });
  });
  return (
    <motion.span
      ref={ref}
      aria-hidden={gone || undefined}
      style={{ x, y, opacity }}
      // An open menu or wheel stays over the pieces after it.
      className={`${gone ? "pointer-events-none absolute" : "relative"} inline-block whitespace-nowrap has-[[role=listbox]]:z-20`}
    >
      {children}
    </motion.span>
  );
}
