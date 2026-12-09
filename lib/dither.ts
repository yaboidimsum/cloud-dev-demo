// Dithered loading: an ordered-dither skeleton while content loads, and a spring-driven
// dithered reveal once it arrives. Values decided in plans/dither-loading-decision.md.

export const DITHER = {
  cell: 4, // CSS px per dither cell
  spring: 0.6, // perceptual duration, s (ω = 2π / duration)
  bounce: 0.15, // 0 = critically damped
  soft: 0.3, // width of the dithered edge, as a fraction of the box
  stagger: 0.35, // decode: gap between words, × spring duration × 0.3
  ink: 0.35, // skeleton density
  speed: 1, // skeleton scan speed
};

function bayer(n: number) {
  let m = [[0]];
  while (m.length < n) {
    const s = m.length;
    const next = Array.from({ length: s * 2 }, () => Array<number>(s * 2).fill(0));
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const v = m[y][x] * 4;
        next[y][x] = v;
        next[y][x + s] = v + 2;
        next[y + s][x] = v + 3;
        next[y + s][x + s] = v + 1;
      }
    m = next;
  }
  return m.map((row) => row.map((v) => (v + 0.5) / (n * n)));
}
/** 8×8 Bayer thresholds in (0, 1). */
export const B = bayer(8);

/** Spring position 0 → 1 at time t (s), from rest. Overshoots past 1 when bounce > 0. */
export function spring(t: number, duration = DITHER.spring, bounce = DITHER.bounce) {
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / duration;
  const z = 1 - bounce;
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}

/** Seconds until the spring is within 0.1% of rest. */
export const settleTime = (duration = DITHER.spring, bounce = DITHER.bounce) =>
  bounce <= 0 ? 1.5 * duration : 6.9 / ((1 - bounce) * ((2 * Math.PI) / duration));

let probe: CanvasRenderingContext2D | null = null;
/** Any CSS color → packed little-endian RGBA for a Uint32Array view of ImageData. Keeps alpha. */
export function packColor(css: string) {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

/** Resolve a Tailwind colour class to a packed colour, measured inside `host` so dark mode applies. */
export function classColor(host: HTMLElement, className: string) {
  const s = document.createElement("span");
  s.className = className;
  host.append(s);
  const c = packColor(getComputedStyle(s).color);
  s.remove();
  return c;
}

/** One scan band for the whole page, in page pixels, so every skeleton block shimmers together. */
export function scanBand(yPage: number, t: number) {
  const scan = ((t * 0.3 * DITHER.speed) % 1700) - 300;
  return Math.exp(-(((yPage - scan) / 110) ** 2));
}

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// One requestAnimationFrame for every dither surface on the page.
const frames = new Set<(now: number) => void>();
let raf = 0;
function tick(now: number) {
  frames.forEach((f) => f(now));
  raf = frames.size ? requestAnimationFrame(tick) : 0;
}
export function onFrame(f: (now: number) => void) {
  frames.add(f);
  if (!raf) raf = requestAnimationFrame(tick);
  return () => void frames.delete(f);
}

// Text only decodes when a dithered skeleton was on screen just before it: a route's loading UI
// was swapped for the page. Pages that arrive with their HTML never animate.
let skeletons = 0;
let skeletonGoneAt = -Infinity;
export function skeletonMounted() {
  skeletons++;
  return () => {
    skeletons--;
    skeletonGoneAt = performance.now();
  };
}
export const skeletonJustShown = () => skeletons > 0 || performance.now() - skeletonGoneAt < 400;
