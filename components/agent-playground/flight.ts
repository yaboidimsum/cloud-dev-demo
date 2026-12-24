// The swift from Home (its Bird, unchanged), flown inside the house's box: along waypoints, onto a perch
// that can move (a head that walks), moving between the layer behind the front wall and the one in front
// of it as it goes through a window.
import { Bird } from "@/components/claude-critters/swift/bird";

/** Its cruise speed in the house, as a share of its speed on Home. */
const FLY = 0.7;

export type P = { x: number; y: number; facing?: 1 | -1 };
export type Way = P & { layer?: HTMLElement };

export class Swift {
  b: Bird;
  path: Way[] = [];
  /** Where it's landing, asked every frame: a head moves. Null means there's nowhere to land any more. */
  land: (() => P | null) | null = null;
  /** Where it's sitting, asked every frame. */
  perch: (() => P | null) | null = null;
  done: (() => void) | null = null;
  lost: (() => void) | null = null;
  /** Between fading out and fading in, with reduced motion. */
  hold = false;
  constructor(layer: HTMLElement, x: number, y: number, u: number, onPoke?: () => void) {
    this.b = new Bird(layer, x, y, -Math.PI / 2, onPoke);
    this.b.scale = u / 3;
    this.b.draw();
  }
  set unit(u: number) {
    this.b.scale = u / 3;
  }
  get flying() {
    return !this.perch;
  }
  /** Off along `path`, then down onto `land`. */
  go(path: Way[], land: () => P | null, done?: () => void, still = false) {
    this.perch = null;
    this.path = [...path];
    this.land = land;
    this.done = done ?? null;
    if (still) {
      // No flight: it fades out here and in where it lands.
      const last = [...path].reverse().find((w) => w.layer)?.layer;
      const d = this.done;
      this.path = [];
      this.land = null;
      this.done = null;
      this.hold = true;
      this.b.el.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 400 });
      setTimeout(() => {
        if (last) last.append(this.b.el);
        this.hold = false;
        this.perch = land;
        d?.();
      }, 200);
      return;
    }
    this.b.a = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    this.b.v = 90;
    this.b.beats = 4;
    this.b.gliding = 0;
  }
  private settle() {
    const land = this.land;
    this.perch = land;
    this.land = null;
    const d = this.done;
    this.done = null;
    d?.();
  }
  sitOn(perch: () => P | null) {
    this.path = [];
    this.land = null;
    this.perch = perch;
  }
  step(dt: number) {
    const b = this.b;
    if (this.hold) return;
    if (this.perch) {
      const p = this.perch();
      if (!p) {
        this.perch = null;
        this.lost?.();
      } else b.sit(p.x, p.y, p.facing ?? b.flip);
      b.draw();
      return;
    }
    const way = this.path[0];
    if (way) {
      b.fly(dt, way.x, way.y, { turn: 3, speed: FLY });
      if (b.dist(way.x, way.y) < 18) {
        if (way.layer && b.el.parentElement !== way.layer) way.layer.append(b.el);
        this.path.shift();
      }
      b.draw();
      return;
    }
    const to = this.land?.();
    if (!to) {
      b.fly(dt, b.x + Math.cos(b.a) * 50, b.y - 10, { speed: FLY });
      b.draw();
      if (this.land) {
        this.land = null;
        this.lost?.();
      }
      return;
    }
    const d = b.dist(to.x, to.y);
    if (d > 28) b.fly(dt, to.x, to.y, { turn: 3.5, speed: FLY });
    else {
      // The last bit straight in, slowing, wings out.
      const s = Math.min(d, Math.max(70, d * 6) * dt);
      b.x += ((to.x - b.x) / (d || 1)) * s;
      b.y += ((to.y - b.y) / (d || 1)) * s;
      b.setFrame("glide");
      if (Math.abs(to.x - b.x) > 1) b.flip = to.x < b.x ? -1 : 1;
      if (d < 1.5) {
        b.sit(to.x, to.y, to.facing ?? b.flip);
        this.settle();
      }
    }
    b.draw();
  }
  remove() {
    this.b.remove();
  }
}

/** A loop that calls `f` with the seconds since the last frame, until stopped. */
export function frames(f: (dt: number) => void) {
  let last = performance.now();
  let id = requestAnimationFrame(function tick(now) {
    f(Math.min(0.05, (now - last) / 1000));
    last = now;
    id = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(id);
}

/** The top of someone's head, read off the page: where the house's Walker (or Codex) is drawn right now. */
export function headOn(scope: Element | null, key: string, u: number, lift: number): P | null {
  const el = scope?.querySelector<HTMLElement>(`[data-agent="${key}"] > div`);
  if (!el) return null;
  const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
  const svg = el.querySelector("svg");
  const facing: 1 | -1 = svg?.style.transform.includes("-1") ? -1 : 1;
  // Its belly (4 cells under its middle) on the top of the hat.
  return { x: m.m41 + 8 * u + facing * 2 * u, y: m.m42 - lift * u - 4 * u, facing };
}
