// Things that fly. A craft flies an SVG path with `offset-path`. Dogfight flights run at a constant speed, so
// where a craft will be a moment from now is known exactly and a shot can lead it; a line of craft on one path
// at fixed gaps is a tail chase.
import type { Point } from "@/components/claude-critters/hold";
import { BOLT } from "./art";
import type { Stage } from "./stage";

export type Route = { d: string; len: number; at: (f: number) => Point };
type Flight = { route: Route; t0: number; ms: number; from: number; to: number };
export type Craft = { el: HTMLElement; depth: HTMLElement; body: HTMLElement; alive: boolean; flight?: Flight };

const NS = "http://www.w3.org/2000/svg";
/** A path, measured once, so any fraction along it is a point. */
export function route(s: Stage, d: string): Route {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", d);
  svg.append(p);
  s.sky.append(svg);
  const len = p.getTotalLength();
  const N = 120;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const q = p.getPointAtLength((len * i) / N);
    return { x: q.x, y: q.y };
  });
  svg.remove();
  return {
    d,
    len,
    at: (f) => {
      const t = Math.min(Math.max(f, 0), 1) * N;
      const i = Math.min(N - 1, Math.floor(t));
      const k = t - i;
      return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k };
    },
  };
}

/** A craft, parked off screen until it flies; one that doesn't `turn` keeps level whichever way it goes. Its depth scale and its roll each get their own wrapper: the
 * `scale` property on the path element would scale its place on the path too. */
export function craft(s: Stage, svg: string, turns = true): Craft {
  const el = document.createElement("div");
  el.className = "sw-fly";
  if (!turns) el.style.offsetRotate = "0deg";
  el.style.offsetPath = 'path("M -400 -400 L -400 -400")';
  const depth = document.createElement("div");
  const body = document.createElement("div");
  body.innerHTML = svg;
  depth.append(body);
  el.append(depth);
  s.cam.append(el);
  return { el, depth, body, alive: true };
}

/** Flies `c` along `r` from fraction `from` to `to`. Linear unless told otherwise; only linear flights can be
 * predicted. */
export function fly(s: Stage, c: Craft, r: Route, ms: number, from = 0, to = 1, o: { easing?: string; scale?: [number, number] } = {}) {
  c.el.getAnimations().forEach((a) => a.cancel());
  c.depth.getAnimations().forEach((a) => a.cancel());
  c.el.style.offsetPath = `path("${r.d}")`;
  const easing = o.easing ?? "linear";
  c.flight = easing === "linear" ? { route: r, t0: performance.now(), ms: ms / s.speed, from, to } : undefined;
  if (o.scale) s.anim(c.depth, [{ scale: `${o.scale[0]}` }, { scale: `${o.scale[1]}` }], { duration: ms, easing, fill: "forwards" });
  return s.anim(c.el, [{ offsetDistance: `${from * 100}%` }, { offsetDistance: `${to * 100}%` }], { duration: ms, easing, fill: "forwards" });
}

/** Where a craft is, or will be `ahead` real ms from now, on the camera. */
export function where(c: Craft, ahead = 0): Point {
  const f = c.flight;
  if (!f) {
    const r = c.el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  const k = Math.min(Math.max((performance.now() + ahead - f.t0) / f.ms, 0), 1);
  return f.route.at(f.from + (f.to - f.from) * k);
}

/** Where to shoot from `from` so a bolt at `speed` meets `prey`. */
export function lead(s: Stage, from: Point, prey: Craft, speed: number): Point {
  let p = where(prey);
  for (let i = 0; i < 3; i++) {
    const ms = Math.max(110, (Math.hypot(p.x - from.x, p.y - from.y) / speed) * 1000) / s.speed;
    p = where(prey, ms);
  }
  return p;
}

/** Several craft on one path, front first, each `gap` of the path behind the one before: a tail chase. Each
 * flies all of it, off the screen to off the screen, the ones behind setting off later, so whoever is left
 * after a kill flies on out of sight instead of stopping short. */
export function train(s: Stage, line: Craft[], r: Route, ms: number, gap: number) {
  line.forEach((c, i) => (i ? s.later(i * gap * ms, () => c.alive && fly(s, c, r, ms)) : fly(s, c, r, ms)));
}

/** Gone in a small burst where it is. */
export function explode(s: Stage, c: Craft, at: Point = where(c), size = 34) {
  if (!c.alive) return;
  c.alive = false;
  c.el.getAnimations().forEach((a) => a.cancel());
  c.el.remove();
  s.boom(at, size, { flash: 0, shake: 2, ring: false, debris: 6 });
}

/** The fraction of `r` that is `k` of the way across the screen, in the direction it flies. */
function across(r: Route, k: number) {
  const x = r.at(1).x >= r.at(0).x ? innerWidth * k : innerWidth * (1 - k);
  let best = 0.5;
  let off = Infinity;
  for (let i = 0; i <= 200; i++) {
    const e = Math.abs(r.at(i / 200).x - x);
    if (e < off) [off, best] = [e, i / 200];
  }
  return best;
}

/** A bolt speed that catches `prey`: at least `min`, and well over the craft's own speed. A shot only a little
 * faster than what it chases meets it far past the edge of the screen, where no one sees the kill. */
function catching(s: Stage, prey: Craft, min: number) {
  const f = prey.flight;
  if (!f) return min;
  const perMs = (f.route.len * Math.abs(f.to - f.from)) / f.ms;
  return Math.max(min, (perMs * 2600) / s.speed);
}

/** `hunter` shoots at `prey` on their next flights: call it before they set off. The misses go wide and the
 * last shot ends it ("kill"), only marks it ("hurt") or misses too ("miss"). That last one is timed to land
 * when the prey is `at` of the way across the screen, so a kill always happens where it can be seen. */
export function duel(
  s: Stage,
  hunter: Craft,
  prey: Craft,
  o: {
    shots: number;
    end: "kill" | "hurt" | "miss";
    color: keyof typeof BOLT;
    speed: number;
    at?: number;
    down?: (c: Craft, at: Point) => void;
    killed?: (at: Point) => void;
    hurt?: () => void;
  },
) {
  const since = performance.now();
  const shoot = (last: boolean, speed: number) => {
    if (!hunter.alive || !prey.alive || !hunter.el.isConnected) return;
    const from = where(hunter);
    let to = lead(s, from, prey, speed);
    const hits = last && o.end !== "miss";
    if (!hits) {
      const a = s.r() * Math.PI * 2;
      const d = s.rand(18, 32);
      to = { x: to.x + Math.cos(a) * d, y: to.y + Math.sin(a) * d };
    }
    void s.bolt(from, to, o.color, speed).then(() => {
      if (!hits || !prey.alive || !s.alive) return;
      if (o.end === "kill") {
        (o.down ?? ((c, p) => explode(s, c, p)))(prey, to);
        o.killed?.(to);
      } else {
        s.spark(to, BOLT[o.color], 6, 12);
        o.hurt?.();
      }
    });
  };
  // In a tail chase the ones behind set off a moment later: plan once both are on their way.
  const stop = s.tick(() => {
    if (!hunter.alive || !prey.alive) return stop();
    const pf = prey.flight;
    if (!pf || pf.t0 < since || !hunter.flight || hunter.flight.t0 < since) return;
    stop();
    const speed = catching(s, prey, o.speed);
    const f = across(pf.route, o.at ?? 0.6);
    const tHit = pf.t0 + ((f - pf.from) / (pf.to - pf.from)) * pf.ms;
    const spot = pf.route.at(f);
    let tFire = tHit - 200;
    for (let i = 0; i < 4; i++) {
      const h = where(hunter, tFire - performance.now());
      tFire = tHit - Math.max(110, (Math.hypot(spot.x - h.x, spot.y - h.y) / speed) * 1000) / s.speed;
    }
    const lastIn = Math.max(0, tFire - performance.now());
    const step = Math.min(260, lastIn / Math.max(1, o.shots));
    for (let k = 0; k < o.shots; k++) s.later(Math.max(0, lastIn - (o.shots - 1 - k) * step) * s.speed, () => shoot(k === o.shots - 1, speed));
  });
}

/** Smoke off a craft for as long as it's flying. Returns the stop. */
export function trail(s: Stage, c: Craft) {
  let last = 0;
  return s.tick(() => {
    const now = performance.now();
    if (now - last < 60 || !c.el.isConnected) return;
    last = now;
    s.puff(where(c));
  });
}
