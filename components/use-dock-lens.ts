import { animate, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type PointerEvent } from "react";

const BIGGEST = 1.5;
const REACH = 48; // px from the pointer to where icons are back to their own size: one slot
const SETTLE = 0.28; // s

/**
 * A glass lens that slides under the pointer and magnifies the icon it's over, as in the macOS Dock,
 * but with nothing else moving out of the way. Mouse only.
 *
 * Icons to magnify are marked `data-magnify`.
 */
export function useDockLens() {
  const still = useReducedMotion();
  const dock = useRef<HTMLElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const near = useMotionValue(0); // 0 with the pointer away, 1 with it in the dock
  const at = useMotionValue(0);
  const pointer = useRef(0);
  // Measured on the way in, and never while magnified, so nothing chases its own size.
  const middles = useRef<number[]>([]);

  useEffect(() => {
    const draw = () => {
      const on = near.get();
      dock.current!.querySelectorAll<HTMLElement>("[data-magnify]").forEach((icon, i) => {
        const away = Math.min(1, Math.abs(pointer.current - middles.current[i]) / REACH);
        const swell = (BIGGEST - 1) * on * Math.cos((away * Math.PI) / 2) ** 2;
        icon.style.transform = swell > 0.001 ? `scale(${1 + swell})` : "";
      });
      const size = 0.86 + 0.14 * on;
      const stretch = Math.min(0.22, Math.abs(at.getVelocity()) / 5000);
      lens.current!.style.opacity = String(on);
      lens.current!.style.transform = `translateX(${at.get()}px) scale(${size * (1 + stretch)}, ${size * (1 - stretch / 2)})`;
    };
    const stop = [near.on("change", draw), at.on("change", draw)];
    return () => stop.forEach((s) => s());
  }, [near, at]);

  const show = (to: number) => animate(near, to, { type: "spring", visualDuration: SETTLE, bounce: 0, velocity: near.getVelocity() });

  const follow = (e: PointerEvent) => {
    const left = dock.current!.getBoundingClientRect().left;
    const arriving = near.get() < 0.01;
    if (arriving) {
      middles.current = [...dock.current!.querySelectorAll("[data-magnify]")].map((icon) => {
        const box = icon.getBoundingClientRect();
        return box.left + box.width / 2 - left;
      });
    }
    pointer.current = e.clientX - left;
    // Held by the nearest icon, but leaning towards the pointer.
    const nearest = middles.current.reduce((a, b) => (Math.abs(b - pointer.current) < Math.abs(a - pointer.current) ? b : a));
    const to = nearest + Math.max(-10, Math.min(10, (pointer.current - nearest) * 0.3));
    if (arriving) at.jump(to);
    else animate(at, to, { type: "spring", visualDuration: 0.16, bounce: 0.15, velocity: at.getVelocity() });
  };

  const mouse = (then: (e: PointerEvent) => void) => (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !still) then(e);
  };
  return {
    dock,
    lens,
    onPointerEnter: mouse((e) => {
      follow(e);
      show(1);
    }),
    onPointerMove: mouse(follow),
    onPointerLeave: () => show(0),
  };
}
