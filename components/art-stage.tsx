"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// Art demo frames, on /art/[id] and the /art index cards. Wide on desktop; on phones they turn
// portrait and widen into the page's side padding, so pieces play at full size instead of
// being clipped. A piece that needs more width than a phone has declares `stageWidth`; below
// that it is laid out at its own width and scaled down to fit.
// Decided in plans/art-stage-decision.md and plans/art-card-decision.md.
export function ArtFrame({
  stageWidth,
  className,
  children,
}: {
  stageWidth?: number;
  className: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!stageWidth) return;
    const el = box.current!;
    const fit = () => {
      // 8px breathing room each side, so a scaled piece never touches the frame.
      const s = Math.min(1, (el.clientWidth - 16) / stageWidth);
      inner.current!.style.transform = s < 1 ? `scale(${s})` : "";
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [stageWidth]);

  return (
    <div ref={box} className={className}>
      {stageWidth ? (
        <div ref={inner} className="flex shrink-0 items-center justify-center" style={{ width: stageWidth }}>
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export function ArtStage({ stageWidth, children }: { stageWidth?: number; children: ReactNode }) {
  return (
    <ArtFrame
      stageWidth={stageWidth}
      className="relative mx-auto mb-10 flex aspect-[1344/620] w-full items-center justify-center overflow-hidden rounded-[12px] border border-zinc-200 bg-white select-none max-sm:-mx-6 max-sm:aspect-[1/1.15] max-sm:w-[calc(100%+3rem)] dark:border-zinc-800/80 dark:bg-zinc-950"
    >
      {children}
    </ArtFrame>
  );
}
