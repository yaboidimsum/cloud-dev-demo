import type { Point } from "@/components/selected-work/bloom";

// One cursor over two panels: whatever happens in one happens at the same spot in the other, so
// the only thing that can differ is how each side reacts. Nobody pointing? It moves by itself.
export type Target = {
  panel: HTMLElement;
  box: HTMLElement;
  /** The point where the cursor crossed the box's edge, 0–1 on each axis. */
  enter: (at: Point) => void;
  leave: (at: Point) => void;
  /** Panel px; null when the cursor is gone. */
  move: (at: Point | null) => void;
};
type Rect = { x: number; y: number; w: number; h: number };

const SPEED = 0.95; // panel widths per second
const AWAY = 900; // ms after the visitor leaves before it moves by itself again

// The path, in shares of the box: in from one side, a pause, out by another.
const PATH: { points: Point[]; pause: number }[] = [
  { points: [{ x: -0.045, y: 0.9 }, { x: 0.22, y: 0.66 }], pause: 0.75 },
  { points: [{ x: 0.7, y: 0.4 }, { x: 1.045, y: 0.1 }], pause: 0.45 },
  { points: [{ x: 0.86, y: -0.2 }, { x: 0.72, y: 0.36 }], pause: 0.75 },
  { points: [{ x: 0.4, y: 0.62 }, { x: 0.14, y: 1.2 }], pause: 0.45 },
  { points: [{ x: 1.045, y: 0.8 }, { x: 0.74, y: 0.6 }], pause: 0.75 },
  { points: [{ x: 0.3, y: 0.34 }, { x: 0.18, y: -0.2 }], pause: 0.45 },
];

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const contains = (r: Rect, p: Point) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** Where the step a→b crosses the edge: the way in, or the way out. A fast pointer skips over it. */
function crossing(a: Point, b: Point, r: Rect, way: "in" | "out"): Point {
  let first = 0;
  let last = 1;
  for (const [from, step, min, size] of [
    [a.x, b.x - a.x, r.x, r.w],
    [a.y, b.y - a.y, r.y, r.h],
  ]) {
    if (!step) continue;
    const t1 = (min - from) / step;
    const t2 = (min + size - from) / step;
    first = Math.max(first, Math.min(t1, t2));
    last = Math.min(last, Math.max(t1, t2));
  }
  const t = way === "in" ? first : last;
  const share = (v: number) => Math.min(1, Math.max(0, v));
  return { x: share((a.x + (b.x - a.x) * t - r.x) / r.w), y: share((a.y + (b.y - a.y) * t - r.y) / r.h) };
}

/** A smooth (Catmull-Rom) curve through the points, as a dense polyline. */
function curve(points: Point[]) {
  const line: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const b = points[i];
    const c = points[i + 1];
    const a = points[i - 1] ?? b;
    const d = points[i + 2] ?? c;
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      const on = (axis: "x" | "y") =>
        0.5 *
        (2 * b[axis] +
          (c[axis] - a[axis]) * t +
          (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t +
          (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t ** 3);
      line.push({ x: on("x"), y: on("y") });
    }
  }
  line.push(points[points.length - 1]);
  return line;
}

function along(line: Point[], travelled: number): Point {
  let left = travelled;
  for (let i = 0; i < line.length - 1; i++) {
    const step = distance(line[i], line[i + 1]);
    if (left <= step && step > 0) {
      const t = left / step;
      return { x: line[i].x + (line[i + 1].x - line[i].x) * t, y: line[i].y + (line[i + 1].y - line[i].y) * t };
    }
    left -= step;
  }
  return line[line.length - 1];
}

export class SharedCursor {
  /** Playback speed of the self-driven path. */
  rate = 1;
  private targets: (Target & { rect: Rect; inside: boolean })[] = [];
  private at: Point | null = null;
  private raf = 0;
  private timer = 0;

  add(target: Target) {
    const entry = { ...target, rect: { x: 0, y: 0, w: 1, h: 1 }, inside: false };
    this.targets.push(entry);
    return () => {
      this.targets = this.targets.filter((t) => t !== entry);
    };
  }

  /** The visitor's pointer, in panel px. Null hands the cursor back. */
  drive(at: Point | null) {
    this.stop();
    if (at) this.measure();
    this.move(at);
    if (!at) this.play(AWAY);
  }

  /** For a pointer that jumps from one panel to the other: leave here, before arriving there. */
  lift() {
    this.move(null);
  }

  play(delay: number) {
    this.stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this.timer = window.setTimeout(() => this.run(), delay);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
  }

  private measure() {
    for (const t of this.targets) {
      const panel = t.panel.getBoundingClientRect();
      const box = t.box.getBoundingClientRect();
      t.rect = { x: box.left - panel.left, y: box.top - panel.top, w: box.width, h: box.height };
    }
  }

  private move(to: Point | null) {
    const from = this.at;
    this.at = to;
    for (const t of this.targets) {
      const inside = !!to && contains(t.rect, to);
      if (inside !== t.inside) {
        t.inside = inside;
        const a = (from ?? to)!;
        const b = (to ?? from)!;
        if (inside) t.enter(crossing(a, b, t.rect, "in"));
        else t.leave(crossing(a, b, t.rect, "out"));
      }
      t.move(to);
    }
  }

  private run() {
    this.measure();
    const target = this.targets[0];
    if (!target) return;
    const { rect } = target;
    const speed = target.panel.clientWidth * SPEED;
    const place = (p: Point) => ({ x: rect.x + p.x * rect.w, y: rect.y + p.y * rect.h });
    let here = this.at ?? place(PATH[PATH.length - 1].points[1]);
    let leg = 0;
    let time = 0;
    let line: Point[] = [];
    let length = 0;
    const begin = () => {
      line = curve([here, ...PATH[leg].points.map(place)]);
      length = line.slice(1).reduce((sum, p, i) => sum + distance(line[i], p), 0);
      time = 0;
    };
    begin();
    let last = performance.now();
    const frame = (now: number) => {
      time += (Math.min(50, now - last) / 1000) * this.rate;
      last = now;
      const duration = Math.max(0.35, length / speed);
      const t = Math.min(1, time / duration);
      this.move(along(line, t * t * (3 - 2 * t) * length));
      if (time >= duration + PATH[leg].pause) {
        here = line[line.length - 1];
        leg = (leg + 1) % PATH.length;
        begin();
      }
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }
}
