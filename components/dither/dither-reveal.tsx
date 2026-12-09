"use client";

import { useLayoutEffect, useRef } from "react";
import { B, DITHER, classColor, onFrame, reducedMotion, scanBand, settleTime, spring } from "@/lib/dither";

// Drop inside a positioned, overflow-hidden image box, after the <Image>. While the image is
// still loading it paints a dithered skeleton over the box; on load a dithered edge springs
// top to bottom and uncovers it. Images that are already loaded (cached, preloaded) are left
// alone, and nothing covers the image before hydration.
export function DitherReveal() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const cv = canvas.current!;
    const box = cv.parentElement!;
    // The visible image; decorative copies (a blurred backdrop) are aria-hidden.
    const img = box.querySelector<HTMLImageElement>("img:not([aria-hidden])");
    if (!img || (img.complete && img.naturalWidth > 0)) return;

    const ctx = cv.getContext("2d")!;
    const cell = DITHER.cell;
    const reduce = reducedMotion();
    let cols = 0, rows = 0, top = 0, visible = true, start = 0;
    let data!: ImageData, buf!: Uint32Array;
    let ink = classColor(box, "text-muted-foreground/40");
    let paper = classColor(box, "text-muted");

    const setup = () => {
      const r = box.getBoundingClientRect();
      cols = Math.max(1, Math.ceil(r.width / cell));
      rows = Math.max(1, Math.ceil(r.height / cell));
      top = r.top + scrollY;
      cv.width = cols;
      cv.height = rows;
      cv.style.width = `${cols * cell}px`;
      cv.style.height = `${rows * cell}px`;
      data = ctx.createImageData(cols, rows);
      buf = new Uint32Array(data.data.buffer);
    };

    const skeleton = (t: number) => {
      for (let y = 0; y < rows; y++) {
        const v = DITHER.ink * (0.35 + 1.3 * scanBand(top + y * cell, t));
        for (let x = 0; x < cols; x++) buf[y * cols + x] = B[y & 7][x & 7] < v ? ink : paper;
      }
    };

    // Straight wipe: one spring drives a dithered edge from top to bottom.
    const reveal = (t: number) => {
      const p = spring(t) * (1 + DITHER.soft);
      for (let y = 0; y < rows; y++) {
        const d = y / rows;
        for (let x = 0; x < cols; x++) buf[y * cols + x] = p < d + B[y & 7][x & 7] * DITHER.soft ? paper : 0;
      }
      return t >= settleTime();
    };

    setup();
    skeleton(0);
    ctx.putImageData(data, 0, 0);
    cv.hidden = false;

    const frame = (now: number) => {
      if (start) {
        const done = reveal((now - start) / 1000);
        ctx.putImageData(data, 0, 0);
        if (done) finish();
      } else {
        skeleton(now);
        ctx.putImageData(data, 0, 0);
      }
    };
    // On the shared frame loop only while on screen, so off-screen lazy images cost nothing.
    let off: (() => void) | null = null;
    const sub = () => (off ??= onFrame(frame));
    const unsub = () => {
      off?.();
      off = null;
    };
    const finish = () => {
      unsub();
      if (reduce && visible) {
        cv.style.transition = "opacity 150ms ease-out";
        cv.style.opacity = "0";
        cv.addEventListener("transitionend", () => (cv.hidden = true), { once: true });
      } else cv.hidden = true;
    };

    // An image that finishes loading off-screen is simply uncovered; nobody saw it arrive.
    const onLoad = () => {
      if (reduce || !visible) finish();
      else {
        start = performance.now();
        sub();
      }
    };
    const onError = () => finish();
    img.addEventListener("load", onLoad, { once: true });
    img.addEventListener("error", onError, { once: true });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce) sub();
      else if (!visible && !start) unsub();
    });
    io.observe(box);
    const ro = new ResizeObserver(() => {
      setup();
      if (start) return;
      skeleton(0);
      ctx.putImageData(data, 0, 0);
    });
    ro.observe(box);
    // Theme toggles swap the html class; re-read ink and ground.
    const mo = new MutationObserver(() => {
      ink = classColor(box, "text-muted-foreground/40");
      paper = classColor(box, "text-muted");
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      unsub();
      mo.disconnect();
      io.disconnect();
      ro.disconnect();
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      hidden
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 [image-rendering:pixelated]"
    />
  );
}
