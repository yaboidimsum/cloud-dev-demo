"use client";

import { useEffect, useRef, useState } from "react";
import { useEffectsOn } from "@/components/background-effects";

const DENSITY = 96;
const OPACITY = 0.95;
const WIND = 0.4;
const SIZE = 0.6;
const BAND_HEIGHT = 480;
const MAX_DEPTH = 10;
const STICK_RATE = 0.42;
const MELT = 0.18;
const PRE_FILL = 0.55;
const SEED = 1225;
const BIN_PX = 4;

// Light: #b0b0ac · Dark: #919191
const LIGHT_RGB: readonly [number, number, number] = [176, 176, 172];
const DARK_RGB: readonly [number, number, number] = [145, 145, 145];

type Particle = {
  x: number;
  y: number;
  r: number;
  depth: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
};

type Ledge = {
  x: number;
  y: number;
  width: number;
};

function isDecember(date = new Date()): boolean {
  return date.getMonth() === 11;
}

function createRng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePool(): Particle[] {
  const rand = createRng(SEED * 7919 + 12082026);
  return Array.from({ length: DENSITY }, () => {
    const depth = rand();
    return {
      x: rand(),
      y: rand(),
      r: 0.9 + depth * 2.1,
      depth,
      vy: 14 + depth * 26,
      swayAmp: 6 + (1 - depth) * 14,
      swayFreq: 0.45 + rand() * 0.75,
      phase: rand() * Math.PI * 2,
      alpha: 0.32 + depth * 0.58,
    };
  });
}

function relaxHeightField(heights: Float32Array, maxSlope: number) {
  const n = heights.length;
  if (n < 3) return;
  const rightBias = Math.max(-0.22, Math.min(0.22, WIND * 0.16));

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < n - 1; i++) {
      const h = heights[i];
      const diffL = h - heights[i - 1];
      const diffR = h - heights[i + 1];
      if (diffL > maxSlope) {
        const move = (diffL - maxSlope) * (0.34 - rightBias * 0.5);
        heights[i] -= move;
        heights[i - 1] += move;
      }
      if (diffR > maxSlope) {
        const move = (diffR - maxSlope) * (0.34 + rightBias * 0.5);
        heights[i] -= move;
        heights[i + 1] += move;
      }
    }
    heights[0] *= 0.86;
    heights[n - 1] *= 0.86;
  }
}

function seedInitialDrift(heights: Float32Array) {
  const n = heights.length;
  if (n === 0) return;
  const rand = createRng(SEED * 3571 + 42);
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const p3 = rand() * Math.PI * 2;
  const target = PRE_FILL * MAX_DEPTH;

  for (let i = 0; i < n; i++) {
    const t = i / Math.max(1, n - 1);
    const envelope = Math.pow(Math.sin(t * Math.PI), 0.45);
    const windTilt = 1 + (t - 0.5) * Math.max(-0.5, Math.min(0.5, WIND * 0.65));
    const wave =
      0.72 +
      0.24 * Math.sin(t * Math.PI * 2.4 + p1) +
      0.16 * Math.sin(t * Math.PI * 5.3 + p2) +
      0.08 * Math.sin(t * Math.PI * 10.7 + p3);
    heights[i] = Math.max(0, Math.min(MAX_DEPTH, target * envelope * windTilt * wave));
  }
  relaxHeightField(heights, 0.75);
}

function SnowfallCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = makePool();
    const rand = createRng(SEED * 1009 + 99);

    let isDark = document.documentElement.classList.contains("dark");
    let reduced = false;
    let hidden = document.hidden;
    let inView = true;
    let raf = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let width = 0;
    let height = 0;

    let ledge: Ledge | null = null;
    let heights = new Float32Array(0);
    let hasSeeded = false;

    const syncLedge = () => {
      const host = container.parentElement;
      const dl = host?.querySelector<HTMLElement>(
        'section[aria-labelledby="now-heading"] dl'
      );
      if (!dl) {
        ledge = null;
        heights = new Float32Array(0);
        return;
      }
      const cRect = canvas.getBoundingClientRect();
      const dRect = dl.getBoundingClientRect();
      ledge = {
        x: dRect.left - cRect.left,
        y: dRect.top - cRect.top,
        width: dRect.width,
      };

      const nextBins = Math.max(8, Math.ceil(ledge.width / BIN_PX) + 1);
      if (heights.length !== nextBins) {
        const next = new Float32Array(nextBins);
        if (hasSeeded && heights.length > 0) {
          for (let i = 0; i < nextBins; i++) {
            const src = Math.min(
              heights.length - 1,
              Math.round((i / (nextBins - 1)) * (heights.length - 1))
            );
            next[i] = heights[src];
          }
        } else {
          seedInitialDrift(next);
          hasSeeded = true;
        }
        heights = next;
      }
    };

    let size = "";
    const resize = () => {
      container.style.width = `${document.documentElement.clientWidth}px`;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // A phone fires resize whenever its URL bar shows or hides. Setting canvas.width wipes
      // the canvas, so only touch it when the size really changed, then repaint at once.
      const next = `${rect.width}x${rect.height}@${dpr}`;
      if (next === size) return;
      size = next;
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncLedge();
      drawFrame(0);
    };

    const drawFrame = (dt: number) => {
      const [cr, cg, cb] = isDark ? DARK_RGB : LIGHT_RGB;
      elapsed += dt;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const prevPy = p.y * height;

        if (!reduced && dt > 0) {
          p.y += (p.vy * dt) / height;
          p.x += (WIND * (14 + p.depth * 22) * dt) / width;

          const sway = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
          const nextPx = p.x * width + sway;
          const nextPy = p.y * height;

          if (
            ledge &&
            heights.length > 2 &&
            nextPx >= ledge.x &&
            nextPx <= ledge.x + ledge.width
          ) {
            const bin = Math.min(
              heights.length - 1,
              Math.max(0, Math.round((nextPx - ledge.x) / BIN_PX))
            );
            const surfaceY = ledge.y - heights[bin];
            if (prevPy <= surfaceY && nextPy >= surfaceY && rand() < STICK_RATE) {
              const deposit = 0.35 + p.r * SIZE * 0.42;
              heights[bin] = Math.min(MAX_DEPTH, heights[bin] + deposit);
              if (bin > 0) {
                heights[bin - 1] = Math.min(MAX_DEPTH, heights[bin - 1] + deposit * 0.45);
              }
              if (bin < heights.length - 1) {
                heights[bin + 1] = Math.min(MAX_DEPTH, heights[bin + 1] + deposit * 0.45);
              }
              p.y = -0.02 - rand() * 0.06;
              p.x = rand();
              continue;
            }
          }

          if (p.y > 1.04) {
            p.y = -0.04;
            p.x = ((p.x % 1) + 1) % 1;
          }
          if (p.x > 1.04) p.x -= 1.08;
          if (p.x < -0.04) p.x += 1.08;
        }

        const sway = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
        const px = p.x * width + sway;
        const py = p.y * height;

        const edgeIn = Math.min(1, Math.max(0, py / 28));
        const edgeOut = Math.min(1, Math.max(0, (height - py) / (height * 0.42)));
        const alpha = p.alpha * OPACITY * edgeIn * edgeOut * (0.68 + p.depth * 0.32);
        if (alpha <= 0.01) continue;

        ctx.beginPath();
        ctx.arc(px, py, p.r * SIZE, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha})`;
        ctx.fill();
      }

      if (ledge && heights.length > 2) {
        if (!reduced && dt > 0) {
          relaxHeightField(heights, 0.72);
          const meltRate = MELT * 0.28 * dt;
          for (let i = 0; i < heights.length; i++) {
            if (heights[i] > 0) {
              heights[i] = Math.max(
                0,
                heights[i] - meltRate * (0.4 + heights[i] / MAX_DEPTH)
              );
            }
          }
        }

        const n = heights.length;
        const baseY = ledge.y + 0.5;
        ctx.beginPath();
        ctx.moveTo(ledge.x, baseY);

        for (let i = 0; i < n; i++) {
          const x = ledge.x + (i / (n - 1)) * ledge.width;
          const y = baseY - heights[i];
          if (i === 0) {
            ctx.lineTo(x, y);
          } else {
            const prevX = ledge.x + ((i - 1) / (n - 1)) * ledge.width;
            const prevY = baseY - heights[i - 1];
            ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2);
          }
        }
        ctx.lineTo(ledge.x + ledge.width, baseY);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, baseY - MAX_DEPTH, 0, baseY);
        grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${OPACITY * 0.92})`);
        grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, ${OPACITY * 0.72})`);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      drawFrame(dt);
      if (!reduced && !hidden && inView) {
        raf = requestAnimationFrame(tick);
      }
    };

    const startOrRenderStill = () => {
      cancelAnimationFrame(raf);
      resize();
      if (reduced) {
        drawFrame(0);
      } else if (!hidden && inView) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) drawFrame(0);
    });
    ro.observe(canvas);
    if (container.parentElement) ro.observe(container.parentElement);

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
      if (reduced) drawFrame(0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced = mql.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      startOrRenderStill();
    };
    mql.addEventListener("change", onMotionChange);

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) cancelAnimationFrame(raf);
      else startOrRenderStill();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      // Cancel first: this fires once on mount while the loop is already running.
      cancelAnimationFrame(raf);
      if (inView && !hidden && !reduced) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);

    window.addEventListener("resize", resize, { passive: true });
    startOrRenderStill();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      mql.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-1/2 z-0 -translate-x-1/2 select-none overflow-hidden md:-top-6 lg:-top-8"
      style={{
        height: `${BAND_HEIGHT}px`,
        maskImage:
          "linear-gradient(to bottom, black 0%, black 72%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, black 0%, black 72%, transparent 100%)",
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

// Active only in December (month index 11); renders nothing Jan–Nov, or when the visitor has
// turned background effects off from the dock.
export default function SeasonalSnowfall() {
  const [active, setActive] = useState(false);
  const effectsOn = useEffectsOn();

  useEffect(() => {
    setActive(isDecember());
  }, []);

  if (!active || !effectsOn) return null;
  return <SnowfallCanvas />;
}
