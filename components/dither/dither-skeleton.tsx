"use client";

import { useLayoutEffect, useRef, type HTMLAttributes } from "react";
import { B, DITHER, classColor, onFrame, reducedMotion, scanBand, skeletonMounted } from "@/lib/dither";

type Block = { x0: number; x1: number; y0: number; y1: number; r: number; paper: boolean };

// Ghost mode: the box of every visible text line, image and icon under `root`, cut to whatever
// clips it, so truncated, line-clamped and sr-only text count only for what shows.
function ghostBoxes(root: HTMLElement) {
  const boxes: { box: DOMRect; radius: number }[] = [];
  const add = (r: DOMRect, from: HTMLElement | null, inset: number, radius = 0) => {
    let { left, right } = r;
    let top = r.top + inset;
    let bottom = r.bottom - inset;
    for (let p = from; p && p !== root; p = p.parentElement) {
      if (getComputedStyle(p).overflow === "visible") continue;
      const c = p.getBoundingClientRect();
      left = Math.max(left, c.left);
      right = Math.min(right, c.right);
      top = Math.max(top, c.top);
      bottom = Math.min(bottom, c.bottom);
    }
    if (right - left > 2 && bottom - top > 2)
      boxes.push({ box: new DOMRect(left, top, right - left, bottom - top), radius });
  };
  const range = document.createRange();
  const text = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (text.nextNode()) {
    range.selectNodeContents(text.currentNode);
    // 2px off the top and bottom keeps a gap between wrapped lines.
    for (const r of range.getClientRects()) add(r, text.currentNode.parentElement, 2);
  }
  for (const media of root.querySelectorAll<HTMLElement>("img, svg")) {
    const parent = media.parentElement!;
    const { overflow, borderTopLeftRadius } = getComputedStyle(parent);
    add(media.getBoundingClientRect(), parent, 0, overflow === "visible" ? 4 : parseFloat(borderTopLeftRadius) || 0);
  }
  return boxes;
}

// Wraps a loading skeleton. Every `.dither-block` inside is painted as ordered dither by one
// canvas, under a scan band shared by the whole page. Until the canvas is ready the blocks
// keep their plain pulse, so the skeleton never renders empty.
//
// `ghost` takes the page's real markup instead of hand-sized blocks: its text and images turn
// invisible and inert, and each one's own box is dithered, so the skeleton can't be a different
// size from the page.
export function DitherSkeleton({
  className = "",
  ghost = false,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { ghost?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const cell = DITHER.cell;
    const unmark = skeletonMounted();
    let cols = 0, rows = 0, top = 0;
    let img!: ImageData, buf!: Uint32Array, blocks: Block[] = [];
    let ink = 0, paper = 0;

    const setup = () => {
      const r = el.getBoundingClientRect();
      // Whole cells only, so a canvas pixel is exactly `cell` CSS px and blocks land on their rects.
      cols = Math.max(1, Math.floor(r.width / cell));
      rows = Math.max(1, Math.floor(r.height / cell));
      top = r.top + scrollY;
      cv.width = cols;
      cv.height = rows;
      cv.style.width = `${cols * cell}px`;
      cv.style.height = `${rows * cell}px`;
      img = ctx.createImageData(cols, rows);
      buf = new Uint32Array(img.data.buffer);
      ink = classColor(el, "text-muted-foreground/50");
      paper = classColor(el, "text-muted");
      blocks = [...el.querySelectorAll<HTMLElement>(".dither-block")].map((b) => {
        const br = b.getBoundingClientRect();
        return {
          x0: Math.floor((br.left - r.left) / cell),
          x1: Math.ceil((br.right - r.left) / cell),
          y0: Math.floor((br.top - r.top) / cell),
          y1: Math.ceil((br.bottom - r.top) / cell),
          r: parseFloat(getComputedStyle(b).borderTopLeftRadius) / cell || 0,
          // Image-sized blocks get a tinted ground; text lines are ink on the page.
          paper: br.height > 48,
        };
      });
      const ghosted = el.querySelector<HTMLElement>(":scope > [data-ghost]");
      if (!ghosted) return;
      for (const { box, radius } of ghostBoxes(ghosted))
        blocks.push({
          x0: Math.round((box.left - r.left) / cell),
          x1: Math.round((box.right - r.left) / cell),
          y0: Math.round((box.top - r.top) / cell),
          y1: Math.round((box.bottom - r.top) / cell),
          // rounded-full computes to a huge radius; cap it at a circle.
          r: Math.min(radius, box.width / 2, box.height / 2) / cell,
          paper: false,
        });
    };

    const draw = (t: number) => {
      buf.fill(0);
      for (const b of blocks) {
        for (let y = Math.max(0, b.y0); y < Math.min(rows, b.y1); y++) {
          const v = DITHER.ink * (b.paper ? 0.35 + 1.3 * scanBand(top + y * cell, t) : 1.3 + 1.2 * scanBand(top + y * cell, t));
          for (let x = Math.max(0, b.x0); x < Math.min(cols, b.x1); x++) {
            if (b.r > 0.5) {
              // Round the corners to the block's own radius.
              const dx = Math.max(b.x0 + b.r - x - 0.5, x + 0.5 - (b.x1 - b.r), 0);
              const dy = Math.max(b.y0 + b.r - y - 0.5, y + 0.5 - (b.y1 - b.r), 0);
              if (dx * dx + dy * dy > b.r * b.r) continue;
            }
            buf[y * cols + x] = B[y & 7][x & 7] < v ? ink : b.paper ? paper : 0;
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    setup();
    const reduce = reducedMotion();
    draw(0);
    el.dataset.ditherReady = "";
    // Reduced motion: one still frame, redrawn only on resize. Otherwise animate while on screen.
    let off: (() => void) | null = null;
    const io = new IntersectionObserver(([e]) => {
      if (reduce) return;
      if (e.isIntersecting) off ??= onFrame(draw);
      else {
        off?.();
        off = null;
      }
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      setup();
      draw(0);
    });
    ro.observe(el);
    // Theme toggles swap the html class; re-read ink and ground.
    const mo = new MutationObserver(() => {
      setup();
      draw(0);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      off?.();
      mo.disconnect();
      io.disconnect();
      ro.disconnect();
      unmark();
    };
  }, []);

  return (
    <div ref={root} {...rest} className={`relative ${className}`}>
      {ghost ? (
        <div data-ghost="" inert>
          {children}
        </div>
      ) : (
        children
      )}
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 [image-rendering:pixelated]"
      />
    </div>
  );
}
