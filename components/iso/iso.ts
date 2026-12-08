// A trimmed TypeScript port of iso-engine.js from the flat-isometric-motion skill (MIT):
// 3D points are re-projected to SVG paths every frame, so outlines never get scaled.
//
// `echo` and `travel` port the "Echo" motion blur from @web-kits/motion-blur.
// MIT License, Copyright (c) 2026 Raphael Salaja.
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software
// and associated documentation files (the "Software"), to deal in the Software without
// restriction, including without limitation the rights to use, copy, modify, merge, publish,
// distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
// Software is furnished to do so, subject to the following conditions: The above copyright notice
// and this permission notice shall be included in all copies or substantial portions of the
// Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
// INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE
// AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

export type Vec3 = [number, number, number];
export type Vec2 = [number, number];

const NS = "http://www.w3.org/2000/svg";

export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

// Rodrigues rotation of p around unit axis k by angle a (radians).
export function rot(p: Vec3, k: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const d = dot(k, p);
  const x = cross(k, p);
  return [
    p[0] * c + x[0] * s + k[0] * d * (1 - c),
    p[1] * c + x[1] * s + k[1] * d * (1 - c),
    p[2] * c + x[2] * s + k[2] * d * (1 - c),
  ];
}

export type Projector = ((p: Vec3) => Vec2) & { V: Vec3 };

// P(x,y,z) = origin + x·ex + y·ey − (0,z). V points at the viewer: draw a face when dot(n, V) > 0.
export function projector(origin: Vec2, ex: Vec2, ey: Vec2): Projector {
  const P = ((p: Vec3): Vec2 => [
    origin[0] + p[0] * ex[0] + p[1] * ey[0],
    origin[1] + p[0] * ex[1] + p[1] * ey[1] - p[2],
  ]) as Projector;
  let V = cross([ex[0], ey[0], 0], [ex[1], ey[1], -1]);
  if (V[2] < 0) V = [-V[0], -V[1], -V[2]];
  const l = Math.hypot(...V);
  P.V = [V[0] / l, V[1] / l, V[2] / l];
  return P;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export const pathOf = (pts: Vec2[], close = true) =>
  `M${pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join("L")}${close ? "Z" : ""}`;

export const pathMany = (list: Vec2[][]) => list.map((pts) => pathOf(pts)).join("");

// Monotone-chain convex hull of 2D points.
export function hull(pts: Vec2[]): Vec2[] {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: Vec2, a: Vec2, b: Vec2) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Vec2[] = [];
  const up: Vec2[] = [];
  for (const x of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], x) <= 0) lo.pop();
    lo.push(x);
  }
  for (let i = p.length - 1; i >= 0; i--) {
    const x = p[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], x) <= 0) up.pop();
    up.push(x);
  }
  up.pop();
  lo.pop();
  return lo.concat(up);
}

export function el(tag: string, attrs: Record<string, string>, parent?: Element) {
  const n = document.createElementNS(NS, tag) as SVGElement;
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent?.appendChild(n);
  return n;
}

// Furthest travel between two sets of projected points, in screen px.
export function travel(a: Vec2[], b: Vec2[], pxPerUnit: number) {
  let m = 0;
  for (let i = 0; i < a.length; i++) {
    m = Math.max(m, Math.hypot(b[i][0] - a[i][0], b[i][1] - a[i][1]));
  }
  return m * pxPerUnit;
}

export type Blur = { enabled: boolean; shutter: number; spacing: number; copies: number };

// Shutter 90° keeps mid-flight items readable; the package default of 180° smears them.
export const blurDefaults = (): Blur => ({ enabled: true, shutter: 90, spacing: 1.5, copies: 16 });

// Echo blur: under 0.5px of streak one sharp copy, otherwise `count` re-projected copies at
// whole-255ths opacity (they sum to 255, so solids stay solid) added with plus-lighter
// inside an isolated group.
export function echo<L extends { g?: SVGGElement }>(
  parent: Element,
  makeCopy: (g: SVGGElement, i: number) => L,
  blur: Blur,
) {
  const host = el("g", {}, parent) as SVGGElement;
  host.style.isolation = "isolate";
  const layers: (L & { g: SVGGElement })[] = [];
  const layer = (i: number) => {
    if (layers[i]) return layers[i];
    const g = el("g", {}, host) as SVGGElement;
    const L = makeCopy(g, i);
    layers[i] = Object.assign(L, { g: L.g ?? g });
    return layers[i];
  };
  layer(0);
  let blurred = false;

  return {
    host,
    open: () => (blur.enabled ? blur.shutter / 360 : 0),
    // drawAt(copy, u) draws one copy at shutter position u in [-0.5, 0.5]. Returns the copy count.
    paint(drawAt: (L: L, u: number) => void, streak: number) {
      if (!blur.enabled || !(streak > 0.5)) {
        if (blurred) {
          blurred = false;
          layers.forEach((L, i) => {
            if (i === 0) {
              L.g.style.removeProperty("opacity");
              L.g.style.removeProperty("mix-blend-mode");
            } else L.g.style.display = "none";
          });
        }
        drawAt(layer(0), 0);
        return 1;
      }
      blurred = true;
      const count = Math.min(blur.copies, Math.max(2, Math.ceil(streak / blur.spacing)));
      for (let i = 0; i < Math.max(count, layers.length); i++) {
        if (i >= count) {
          layers[i].g.style.display = "none";
          continue;
        }
        const L = layer(i);
        const share = Math.round(((i + 1) * 255) / count) - Math.round((i * 255) / count);
        L.g.style.display = "";
        L.g.style.opacity = String(share / 255);
        L.g.style.mixBlendMode = "plus-lighter";
        drawAt(L, i / (count - 1) - 0.5);
      }
      return count;
    },
  };
}

type SceneOptions = {
  viewBox: { w: number; h: number };
  loop: number;
  // The representative frame shown while paused (reduced motion, or the visitor's choice).
  stillAt: number;
  // Start paused: pass the motion preference read at mount, so a paused scene never moves.
  paused: boolean;
  blur: Blur;
  // Called with loop time, display frame time and screen px per viewBox unit.
  render: (t: number, dt: number, pxPerUnit: number) => void;
};

// Drives a scene: sets --k (stroke scale, always drawn px / 380) on the svg and runs one rAF
// loop while the svg is on screen. Paused, it jumps to the still frame with no blur copies and
// stops the loop; playing again continues from there. Returns dispose and setPaused.
export function runScene(svg: SVGSVGElement, o: SceneOptions) {
  let pxPerUnit = 1;
  const measure = () => {
    const r = svg.getBoundingClientRect();
    const drawn = Math.min(r.width, (r.height * o.viewBox.w) / o.viewBox.h) || o.viewBox.w;
    svg.style.setProperty("--k", String(drawn / 380));
    pxPerUnit = drawn / o.viewBox.w;
  };
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(svg);

  let t = 0;
  let last = 0;
  let raf = 0;
  let visible = false;
  let paused = o.paused;

  const frame = (now: number) => {
    const dt = last ? Math.min(1 / 24, Math.max(1 / 240, (now - last) / 1000)) : 1 / 60;
    last = now;
    t = (t + dt) % o.loop;
    o.render(t, dt, pxPerUnit);
    raf = requestAnimationFrame(frame);
  };

  const sync = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (paused) {
      o.blur.enabled = false;
      t = o.stillAt;
      o.render(t, 1 / 60, pxPerUnit);
      return;
    }
    o.blur.enabled = true;
    if (visible) raf = requestAnimationFrame(frame);
    else o.render(t, 1 / 60, pxPerUnit);
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    sync();
  });
  io.observe(svg);
  sync();

  return {
    setPaused(next: boolean) {
      if (next === paused) return;
      paused = next;
      sync();
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    },
  };
}
