"use client";

import { useEffect, useRef, useState } from "react";
import { useEffectsOn } from "@/components/background-effects";
import { useIsoPaused } from "@/components/iso/iso-motion";
import { OceanEngine } from "@/lib/ascii-sharks/engine";
import type { SharkKind, SharkSpec } from "@/lib/ascii-sharks/world";
import { OCEAN } from "./config";

const MIXED: SharkKind[] = ["hammerhead", "mako", "nurse", "whale"];

function roster(): SharkSpec[] {
  const count = Math.min(4, Math.max(1, Math.round(OCEAN.sharks)));
  return Array.from({ length: count }, (_, i) => ({
    kind: OCEAN.cast === "mixed" ? MIXED[i % MIXED.length] : OCEAN.cast,
    size: 1 - i * 0.12,
  }));
}

function useDarkTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const read = () => setDark(html.classList.contains("dark"));
    read();
    const observer = new MutationObserver(read);
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

// Fixed behind the page content (its parent isolates the stacking context). Sized to the large
// viewport (lvh), which stays put while a phone's URL bar shows and hides; dvh would resize, and
// so wipe, the canvas on every scroll. The blend drops the
// renderer's own stage colour, so only the glyphs tint the page: multiply on paper, screen on black.
export function AsciiOcean() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<OceanEngine | null>(null);
  const dark = useDarkTheme();
  // The site-wide iso pause toggle (and prefers-reduced-motion) freezes it on one still frame.
  const paused = useIsoPaused();
  // The dock's background-effects switch removes it entirely.
  const on = useEffectsOn() && OCEAN.enabled;

  useEffect(() => {
    if (!on) return;
    const engine = new OceanEngine(canvasRef.current!, roster(), {
      fish: OCEAN.fish,
      theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
      stage: OCEAN.stage,
      pointer: false,
      clearCentre: false,
      still: paused,
      smooth: OCEAN.smooth,
      cellSize: OCEAN.cellSize || undefined,
    });
    engine.timeScale = OCEAN.speed;
    engine.world.sharkSpeed = OCEAN.sharkSpeed;
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [paused, on]);

  // Read the class, not `dark`: on first render `dark` is still false and would flash paper.
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    engineRef.current?.renderer.setTheme(isDark ? "dark" : "light");
  }, [dark]);

  if (!on) return null;

  return (
    <canvas
      ref={canvasRef}
      data-ascii-ocean=""
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 -z-10 h-lvh w-full select-none font-mono"
      style={{
        opacity: OCEAN.opacity,
        filter: OCEAN.blur ? `blur(${OCEAN.blur}px)` : undefined,
        mixBlendMode: dark ? "screen" : "multiply",
      }}
    />
  );
}
