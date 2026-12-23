// The swift that SwiftUI lets out on Home: an original pixel swift on the Claudes' own grid (3px a
// pixel), not Apple's Swift mark. Decided in plans/swift-bird-decision.md.
import { claudes, inView, react, type C } from "../reactions";

const PX = 3;
const W = 17;
const H = 12;
export const BW = W * PX;
export const BH = H * PX;

const PAINT: Record<string, string> = {
  O: "oklch(0.65 0.199 31.6)",
  D: "oklch(0.5 0.165 31.6)",
  L: "oklch(0.87 0.065 42)",
  K: "oklch(0.146 0.004 285.9)",
};

// Facing right. Body, head and forked tail are shared; the wing is what changes.
const BLANK = ".".repeat(W);
const BODY = [
  BLANK,
  BLANK,
  BLANK,
  BLANK,
  BLANK,
  "........OOOOOO...",
  ".OO..OOOOOOOOKOO.",
  "...OOOOOOOOOOOOOD",
  ".OO..OOLLLLLLOO..",
  ".......LLLLL.....",
  BLANK,
  BLANK,
];
type Frame = "up" | "glide" | "down" | "sit";
const span = (y: number, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i): [number, number] => [a + i, y]);
const WINGS: Record<Frame, [number, number][]> = {
  up: [...span(1, 2, 3), ...span(2, 3, 5), ...span(3, 4, 7), ...span(4, 6, 9), ...span(5, 8, 10), ...span(6, 8, 10)],
  glide: [...span(3, 0, 1), ...span(4, 1, 5), ...span(5, 3, 10), ...span(6, 7, 10)],
  down: [...span(7, 8, 10), ...span(8, 6, 10), ...span(9, 4, 8), ...span(10, 2, 5), ...span(11, 1, 2)],
  sit: [...span(5, 7, 10), ...span(6, 0, 10)],
};

// One path per colour, so the bird has no seams between pixels when it pitches.
function paths(frame: Frame) {
  const grid = BODY.map((r) => r.split(""));
  for (const [x, y] of WINGS[frame]) grid[y][x] = "D";
  const by = new Map<string, string>();
  grid.forEach((row, y) => {
    for (let x = 0; x < W; ) {
      const c = row[x];
      if (c === ".") {
        x++;
        continue;
      }
      let j = x;
      while (j + 1 < W && row[j + 1] === c) j++;
      const w = j - x + 1.02;
      by.set(c, (by.get(c) ?? "") + `M${x} ${y}h${w}v1.02h${-w}z`);
      x = j + 1;
    }
  });
  return [...by].map(([c, d]) => `<path d="${d}" fill="${PAINT[c]}"/>`).join("");
}
const FRAMES: Frame[] = ["up", "glide", "down", "sit"];
const SVG = `<svg width="${BW}" height="${BH}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" style="display:block;overflow:visible">${FRAMES.map((f) => `<g data-f="${f}" style="display:none">${paths(f)}</g>`).join("")}</svg>`;

// Tuned on the panel: cruise 240px/s, turns 240°/s, 7Hz wingbeats, glides 0.45.
export const SPEED = 240;
const TURN = (240 / 180) * Math.PI;
const FLAP = 7;
const GLIDE = 0.45;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

/** One swift: a node on the layer, flown by steering toward a point, in flapping bursts and glides. */
export class Bird {
  x: number;
  y: number;
  a: number;
  v = 120;
  flip: 1 | -1 = 1;
  frame: Frame | null = null;
  el: HTMLDivElement;
  g: Record<string, SVGGElement> = {};
  beats = 4;
  phase = 0;
  gliding = 0;
  burst = 0;
  sitting = false;
  scale = 1;
  constructor(layer: HTMLElement, x: number, y: number, a = -Math.PI / 2, onPoke?: () => void) {
    this.x = x;
    this.y = y;
    this.a = a;
    this.el = document.createElement("div");
    this.el.setAttribute("aria-hidden", "true");
    this.el.style.cssText = `position:absolute;left:0;top:0;width:${BW}px;height:${BH}px;transform-origin:50% 50%;will-change:transform;${onPoke ? "pointer-events:auto;cursor:pointer" : ""}`;
    this.el.innerHTML = SVG;
    this.el.querySelectorAll("g").forEach((g) => (this.g[g.dataset.f!] = g));
    if (onPoke) this.el.addEventListener("pointerdown", onPoke);
    layer.appendChild(this.el);
    this.flip = Math.cos(a) < 0 ? -1 : 1;
    this.setFrame("glide");
    this.draw();
  }
  setFrame(f: Frame) {
    if (f === this.frame) return;
    if (this.frame) this.g[this.frame].style.display = "none";
    this.g[f].style.display = "";
    this.frame = f;
  }
  /** Turns toward a point (at most TURN × `turn` a second) and flies on. A startle (`burst`) nearly doubles its speed. */
  fly(dt: number, tx: number, ty: number, { turn = 1, speed = 1 } = {}) {
    this.sitting = false;
    const max = TURN * turn * dt;
    this.a = wrap(this.a + Math.max(-max, Math.min(max, wrap(Math.atan2(ty - this.y, tx - this.x) - this.a))));
    const cruise = SPEED * speed * (this.burst > 0 ? 1.9 : 1);
    this.burst = Math.max(0, this.burst - dt);
    const flapping = this.gliding <= 0;
    this.v += ((flapping ? cruise * 1.08 : cruise * 0.82) - this.v) * Math.min(1, dt * (flapping ? 3 : 1.2));
    this.x += Math.cos(this.a) * this.v * dt;
    this.y += Math.sin(this.a) * this.v * dt;
    if (flapping) {
      this.phase += FLAP * (this.burst > 0 ? 1.5 : 1) * dt;
      if (this.phase >= 1) {
        this.phase -= 1;
        if (--this.beats <= 0) this.gliding = rand(0.4, 1.6) * GLIDE;
      }
      const p = this.phase;
      this.setFrame(p < 0.25 ? "up" : p < 0.5 ? "glide" : p < 0.75 ? "down" : "glide");
    } else {
      this.gliding -= dt;
      this.setFrame("glide");
      if (this.gliding <= 0) this.beats = Math.round(rand(3, 6));
    }
    const c = Math.cos(this.a);
    if (Math.abs(c) > 0.25) this.flip = c < 0 ? -1 : 1;
  }
  /** Sitting at a point with its wings folded, facing `facing`. */
  sit(x: number, y: number, facing: 1 | -1) {
    this.sitting = true;
    this.x = x;
    this.y = y;
    this.v = 0;
    this.flip = facing;
    this.setFrame("sit");
  }
  dist(x: number, y: number) {
    return Math.hypot(x - this.x, y - this.y);
  }
  draw() {
    let rot = 0;
    if (!this.sitting) {
      const nose = this.flip > 0 ? this.a : wrap(this.a - Math.PI);
      rot = Math.max(-0.6, Math.min(0.6, nose * 0.7));
    }
    this.el.style.transform = `translate3d(${this.x - BW / 2}px, ${this.y - BH / 2}px, 0) rotate(${rot}rad) scale(${this.flip * this.scale}, ${this.scale})`;
  }
  remove() {
    this.el.remove();
  }
}

/** Somewhere to fly to: clear of the notch above and the dock below. */
export const anywhere = () => ({ x: rand(40, innerWidth - 40), y: rand(90, Math.max(120, innerHeight - 140)) });
/** The same, for a point it was going to fly to anyway. */
export const safe = (p: { x: number; y: number }) => ({ x: Math.max(30, Math.min(innerWidth - 30, p.x)), y: Math.max(80, Math.min(innerHeight - 120, p.y)) });
/** Where it sits on a Claude: its belly (12px under its middle) on the top of the Claude's head. */
export const head = (c: C) => ({ x: c.cx + c.facing * 4, y: c.cy - 27 });
export const watching = () => claudes().filter((c) => inView(c) && !c.walking);

/**
 * The Claudes notice the swift: any one within reach turns to watch it, and the first one it flies
 * right past goes wide-eyed and says something. No more than one line every 6s, 12s each.
 */
const NOTICE = 200;
const QUIET = 6000;
export function watcher() {
  const facing = new Map<string, 1 | -1>();
  const told = new Map<string, number>();
  let last = -Infinity;
  const say = (c: C, line: string, extra: Partial<Parameters<typeof react>[0]> = {}) => {
    last = performance.now();
    told.set(c.key, last);
    react({ key: c.key, say: line, ...extra });
  };
  const look = (b: Bird, line: () => string) => {
    const now = performance.now();
    let spoke = false;
    for (const c of claudes()) {
      if (!inView(c) || c.lent) continue;
      const d = b.dist(c.cx, c.cy);
      const f: 1 | -1 = b.x < c.cx ? -1 : 1;
      if (d < NOTICE * 2.4 && !c.walking && facing.get(c.key) !== f) {
        facing.set(c.key, f);
        react({ key: c.key, facing: f, ms: 0 });
      }
      if (!spoke && d < NOTICE && now - last > QUIET && now - (told.get(c.key) ?? -Infinity) > 12000) {
        spoke = true;
        say(c, line(), { face: "wide", after: "happy", move: "jump", ms: 1300 });
      }
    }
  };
  return { say, look };
}
