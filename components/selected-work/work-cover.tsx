"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { Bloom, type Framing, type Point } from "./bloom";

const CENTRE: Point = { x: 0.5, y: 0.5 };

/**
 * A cover that dissolves into a screenshot of the product: from the pointer on mouse hover, from
 * the middle on keyboard focus, and on touch screens while the card is mid-screen.
 * Listens on the enclosing <li>, so the title under the cover counts too.
 */
export function WorkCover({ shot, children }: { shot: Framing & { src: string }; children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { src, x, y, zoom } = shot;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const card = canvas.closest("li")!;
    // 600 wide resolves to the 1200px file: enough for a 2x screen at the tightest framing.
    const { props } = getImageProps({ src, alt: "", width: 600, height: 338 });
    const bloom = new Bloom(canvas, props.src, { x, y, zoom });

    const at = (e: PointerEvent): Point => {
      const box = canvas.getBoundingClientRect();
      const share = (v: number) => Math.min(1, Math.max(0, v));
      return { x: share((e.clientX - box.left) / box.width), y: share((e.clientY - box.top) / box.height) };
    };
    const events = new AbortController();
    const { signal } = events;
    card.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && bloom.open(at(e)), { signal });
    card.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && bloom.close(at(e)), { signal });
    card.addEventListener(
      "focusin",
      (e) => (e.target as HTMLElement).matches(":focus-visible") && bloom.open(CENTRE),
      { signal },
    );
    card.addEventListener("focusout", () => bloom.close(), { signal });

    const size = new ResizeObserver(() => bloom.resize());
    size.observe(canvas);

    // Fetched as the card comes near the screen, so the first reveal has it.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        bloom.load();
        near.disconnect();
      },
      { rootMargin: "200px" },
    );
    near.observe(card);

    // No hover on touch: the card crossing the middle of the screen opens, one at a time.
    // Left out for reduced motion, where it would flick between pictures on every scroll.
    const middle = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? bloom.open(CENTRE) : bloom.close()),
      { rootMargin: "-49% 0px -49% 0px" },
    );
    if (matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches) middle.observe(card);

    return () => {
      events.abort();
      size.disconnect();
      near.disconnect();
      middle.disconnect();
      bloom.stop();
    };
  }, [src, x, y, zoom]);

  return (
    <>
      {children}
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
    </>
  );
}
