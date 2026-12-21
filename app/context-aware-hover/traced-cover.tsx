"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Bloom, type Point } from "@/components/selected-work/bloom";
import { COVERS } from "@/components/selected-work/covers";
import type { SharedCursor } from "./shared-cursor";

const COVER = COVERS["axen-software"];
const CENTRE: Point = { x: 0.5, y: 0.5 };
const TRAIL = 90; // positions kept, about 1.5s

/**
 * A Selected work cover with its working shown: the cursor's trail (blue), the point where it
 * crossed the edge, the reveal's circle and the gap between the two (orange).
 * Both sides run the same reveal. The plain one is always told to start from the middle.
 */
export function TracedCover({ cursor, aware, rate }: { cursor: SharedCursor; aware: boolean; rate: number }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<SVGSVGElement>(null);
  const trailRef = useRef<SVGPolylineElement>(null);
  const marksRef = useRef<SVGGElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const gapRef = useRef<SVGLineElement>(null);
  const entryRef = useRef<SVGCircleElement>(null);
  const bloomRef = useRef<Bloom | null>(null);
  const [gap, setGap] = useState<number | null>(null);

  useEffect(() => {
    if (bloomRef.current) bloomRef.current.rate = rate;
  }, [rate]);

  useEffect(() => {
    const panel = panelRef.current!;
    const box = boxRef.current!;
    const { props } = getImageProps({ src: COVER.shot.src, alt: "", width: 600, height: 338 });
    const bloom = new Bloom(canvasRef.current!, props.src, COVER.shot);
    bloomRef.current = bloom;
    bloom.load();
    const size = new ResizeObserver(() => bloom.resize());
    size.observe(box);

    const start = (at: Point) => (aware ? at : CENTRE);
    const trail: Point[] = [];
    let entry = CENTRE;
    const remove = cursor.add({
      panel,
      box,
      enter: (at) => {
        entry = at;
        bloom.open(start(at));
        const from = start(at);
        setGap(Math.round(Math.hypot((at.x - from.x) * box.clientWidth, (at.y - from.y) * box.clientHeight)));
      },
      leave: (at) => bloom.close(start(at)),
      move: (at) => {
        const pointer = pointerRef.current!;
        pointer.style.opacity = at ? "1" : "0";
        if (at) pointer.style.transform = `translate(${at.x}px, ${at.y}px)`;
        if (at) trail.push({ x: at.x - box.offsetLeft, y: at.y - box.offsetTop });
        else trail.length = 0;
        if (trail.length > TRAIL) trail.shift();
        trailRef.current!.setAttribute("points", trail.map((p) => `${p.x},${p.y}`).join(" "));
      },
    });

    let raf = 0;
    const draw = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      const { centre, radius } = bloom;
      const set = (el: SVGElement, attributes: Record<string, number>) => {
        for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, String(value));
      };
      marksRef.current!.style.opacity = radius > 0 ? "1" : "0";
      set(ringRef.current!, { cx: centre.x * w, cy: centre.y * h, r: radius });
      set(gapRef.current!, { x1: entry.x * w, y1: entry.y * h, x2: start(entry).x * w, y2: start(entry).y * h });
      set(entryRef.current!, { cx: entry.x * w, cy: entry.y * h });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      remove();
      size.disconnect();
      bloom.stop();
    };
  }, [cursor, aware]);

  return (
    <div ref={panelRef} data-panel className="relative flex min-h-0 flex-1 flex-col items-center justify-center">
      <div
        ref={boxRef}
        aria-hidden="true"
        className="relative isolate aspect-video w-[90%] [@container(max-aspect-ratio:1/1)]:aspect-[4/5]"
        style={{ "--corner": "max(8px, 1.8cqmin)" } as React.CSSProperties}
      >
        <div className="absolute inset-0 overflow-hidden rounded-(--corner)" style={{ background: COVER.background }}>
          <div className="@container absolute inset-0 grid grid-rows-[minmax(0,1fr)] place-items-center">{COVER.art}</div>
          <canvas ref={canvasRef} className="absolute inset-0 size-full" />
          <span className="absolute inset-0 rounded-(--corner) shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]" />
        </div>
        <svg className="absolute inset-0 size-full overflow-visible" fill="none" strokeWidth="2">
          <polyline ref={trailRef} stroke="#00b4d8" strokeLinecap="round" strokeLinejoin="round" />
          <g ref={marksRef} className="opacity-0" stroke="#ff5c1f">
            {/* Its own viewport, so the circle is cut off at the cover's edge. */}
            <svg className="size-full overflow-hidden">
              <circle ref={ringRef} />
            </svg>
            <line ref={gapRef} strokeDasharray="5 5" />
            <circle ref={entryRef} r="6" fill="#ff5c1f" stroke="#fff" />
          </g>
        </svg>
      </div>
      <p className="mt-[4cqmin] text-center text-[length:max(12px,2.2cqmin)] text-balance text-muted-foreground">
        <span
          className={`block text-[length:max(36px,8.5cqmin)] leading-none font-semibold tracking-[-0.04em] tabular-nums ${aware ? "text-foreground" : "text-[#d2440c] dark:text-[#ff7a45]"}`}
        >
          {gap === null ? "–" : `${gap}px`}
        </span>
        <span className="mt-[1cqmin] block">between the cursor and the start</span>
      </p>
      <svg
        ref={pointerRef}
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 -mt-1 -ml-1 size-[max(18px,3.6cqmin)] opacity-0 drop-shadow-[0_2px_3px_rgb(0_0_0/0.35)]"
      >
        <path
          d="M3 2v17.2l4.7-4.3 3 6.9 3.3-1.4-3-6.8 6.5-.4Z"
          fill="#111"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
