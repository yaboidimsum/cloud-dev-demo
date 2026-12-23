"use client";

import { useEffect, useRef } from "react";
import { FireField } from "./engine";

interface FireFieldProps {
  reduced?: boolean;
}

export default function FireFieldComponent({ reduced }: FireFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      reduced ??
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const engine = new FireField(container, { reduced: prefersReduced });
    let isIntersecting = true;

    const syncRunState = () => {
      if (isIntersecting && !document.hidden) {
        engine.start();
      } else {
        engine.stop();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      engine.resize();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isIntersecting = entry.isIntersecting;
        syncRunState();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibility = () => syncRunState();
    document.addEventListener("visibilitychange", handleVisibility);

    syncRunState();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      engine.destroy();
    };
  }, [reduced]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Interactive pixel fire canvas"
      className="relative flex h-full min-h-[220px] w-full cursor-crosshair touch-pan-y items-center justify-center overflow-hidden rounded-[10px] bg-zinc-950"
    />
  );
}
