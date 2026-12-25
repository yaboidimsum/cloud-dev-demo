// The layers everything is drawn in, a clock that runs at the battle's speed, and its moves: ships jumping in
// and out, bolts, sparks, troopers on ropes, blades, and the big one.
import { QUIET, SIZE, TALL } from "@/components/claude-critters/engine";
import { hold, type Egg, type Point } from "@/components/claude-critters/hold";
import { claudes, direct, react, type C } from "@/components/claude-critters/reactions";
import type { Outfit } from "@/components/claude-critters/outfits";
import { BOLT, GUN, gunSvg, mulberry, ROBE, trooperSvg, type Rand } from "./art";

export const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const PX = SIZE / 16; // a Claude's pixel, 3px

export type Trooper = { el: HTMLElement; flip: HTMLElement; body: HTMLElement; x: number; y: number; facing: 1 | -1; alive: boolean; target?: string };
export type Blade = { key: string; swing: () => void; off: () => void };
export type Gun = { key: string; muzzle: () => Point; off: () => void };

const mk = (cls: string, parent: Element, tag = "div") => {
  const el = document.createElement(tag);
  el.className = cls;
  parent.appendChild(el);
  return el;
};

export class Stage {
  alive = true;
  r: Rand;
  sky: HTMLElement;
  shake: HTMLElement;
  cam: HTMLElement;
  ground: HTMLElement;
  front: HTMLElement;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private raf = 0;
  private ticks = new Set<() => void>();
  private blades = new Map<string, Blade>();
  private guns = new Map<string, Gun>();
  private lent = new Set<string>();
  /** Claudes called in from off the screen: where they live, and the edge they came in by. */
  private called = new Map<string, { home: Point; edge: Point }>();
  private dressed = new Set<string>();
  private eggs: Partial<Record<Egg, Point>> | null = null;
  private undo: (() => void)[] = [];

  constructor(
    seed: number,
    public speed: number,
  ) {
    this.r = mulberry(seed);
    const root = document.getElementById("main-content")?.closest(".isolate") ?? document.body;
    this.sky = mk("sw-sky", root);
    this.shake = mk("sw-shake", this.sky);
    this.cam = mk("sw-cam", this.shake);
    this.ground = mk("sw-ground", root);
    this.front = mk("sw-front", root);
    this.sky.setAttribute("aria-hidden", "true");
    this.ground.setAttribute("aria-hidden", "true");
    const loop = () => {
      if (!this.alive) return;
      this.ticks.forEach((f) => f());
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
    // Two or three talking at once, at most.
    dispatchEvent(new CustomEvent(QUIET, { detail: 3 }));
  }

  // ——— Time, at the battle's speed ———
  later(ms: number, f: () => void) {
    this.timers.push(setTimeout(() => this.alive && f(), ms / this.speed));
  }
  wait(ms: number) {
    return new Promise<void>((res) => this.later(ms, res));
  }
  anim(el: Element, frames: Keyframe[], o: KeyframeAnimationOptions) {
    const a = el.animate(frames, o);
    a.playbackRate = this.speed;
    return a;
  }
  tick(f: () => void) {
    this.ticks.add(f);
    return () => void this.ticks.delete(f);
  }
  rand(a: number, b: number) {
    return a + this.r() * (b - a);
  }
  pick<T>(xs: T[]) {
    return xs[Math.floor(this.r() * xs.length)];
  }

  // ——— The Claudes ———
  live() {
    return claudes().filter((c) => c.cy > 110 && c.cy < innerHeight - 90);
  }
  find(key?: string) {
    return key ? claudes().find((c) => c.key === key) : undefined;
  }
  say(c: C | undefined, line: string, face?: "happy" | "wide" | "squint") {
    if (c) react({ key: c.key, say: line, ...(face && { face, ms: 1600 }) });
  }
  hit(c: C, line?: string) {
    react({ key: c.key, face: this.r() < 0.5 ? "dizzy" : "cross", move: "jump", ms: 1100, ...(line && { say: line }) });
  }
  /** Lends a Claude out to walk somewhere; it walks home at the end. */
  send(key: string, to: Point, ms: number, facing?: 1 | -1) {
    this.lent.add(key);
    direct({ key, to, ms, ...(facing && { facing }) });
  }
  /** Every Claude out, on the screen or not. */
  everyone() {
    return claudes();
  }
  /** Calls a Claude in from off the screen: it appears just past `edge` and walks in to `to` (page
   * coordinates). At the end it walks back out that way and is put home. */
  callIn(c: C, edge: Point, to: Point, ms: number) {
    this.called.set(c.key, { home: { x: c.x, y: c.y }, edge });
    direct({ key: c.key, to: edge, ms: 0 });
    this.later(40, () => direct({ key: c.key, to, ms, facing: to.x < edge.x ? -1 : 1 }));
  }
  /** Turns a Claude where it stands. */
  turn(key: string, facing: 1 | -1) {
    const c = this.find(key);
    if (c) this.send(key, { x: c.x, y: c.y }, 0, facing);
  }
  dress(key: string, outfit: Outfit = ROBE, face: "squint" | "happy" = "squint") {
    this.dressed.add(key);
    react({ key, wear: outfit, face, ms: 0 });
  }
  /** Codex and the swift step aside for this; `release` brings them back where they were. */
  holdEggs() {
    const got: Partial<Record<Egg, Point>> = {};
    hold({ on: true, reply: (egg, at) => (got[egg] = at) });
    this.eggs = got;
  }
  release() {
    if (this.eggs) hold({ on: false, at: this.eggs });
    this.eggs = null;
  }

  // ——— Sky things ———
  ship(svg: string, x: number, y: number, parent: HTMLElement = this.cam) {
    const el = mk("sw-ship", parent);
    const inner = mk("", el);
    inner.innerHTML = svg;
    el.style.transform = `translate(${x}px, ${y}px)`;
    this.anim(inner, [{ translate: "0 0" }, { translate: "0 -3px" }], { duration: 1700, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
    return el;
  }
  /** Out of hyperspace: stretched and far, then here. `from` is the side it comes from. */
  jumpIn(el: HTMLElement, x: number, y: number, from: 1 | -1, ms = 440) {
    const w = el.offsetWidth;
    for (let i = 0; i < 3; i++) {
      const s = mk("sw-streak", this.cam);
      const len = this.rand(120, 260);
      const sy = y + el.offsetHeight * (0.25 + i * 0.25);
      s.style.width = `${len}px`;
      // The bright end leads: flipped in the transform itself, so the flip can't move it.
      const flip = from < 0 ? ` translateX(${len}px) scaleX(-1)` : "";
      const at = from > 0 ? x + w * 0.5 : x + w * 0.5 - len;
      this.anim(s, [
        { transform: `translate(${at + from * innerWidth * 0.5}px, ${sy}px)${flip}`, opacity: 0 },
        { transform: `translate(${at}px, ${sy}px)${flip}`, opacity: 1, offset: 0.6 },
        { transform: `translate(${at}px, ${sy}px)${flip}`, opacity: 0 },
      ], { duration: ms + 120, delay: i * 40, easing: EASE, fill: "both" }).finished.then(() => s.remove(), () => s.remove());
    }
    return this.anim(el, [
      { transform: `translate(${x + from * innerWidth * 0.6}px, ${y}px) scaleX(2.6)`, opacity: 0 },
      { transform: `translate(${x}px, ${y}px) scaleX(1)`, opacity: 1 },
    ], { duration: ms, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" });
  }
  shudder(el: HTMLElement) {
    const inner = el.firstElementChild;
    if (inner) this.anim(inner, [{ rotate: "0deg" }, { rotate: "1.2deg" }, { rotate: "-0.8deg" }, { rotate: "0deg" }], { duration: 260, easing: "ease-out" });
  }

  /** A bolt from `from` to `to`, on the screen. Resolves when it gets there. */
  bolt(from: Point, to: Point, color: keyof typeof BOLT, speed: number) {
    const el = mk("sw-bolt", this.cam);
    el.style.setProperty("--bolt", BOLT[color]);
    const ang = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
    const ms = Math.max(110, (Math.hypot(to.x - from.x, to.y - from.y) / speed) * 1000);
    const a = this.anim(el, [
      { transform: `translate(${from.x}px, ${from.y}px) rotate(${ang}deg)` },
      { transform: `translate(${to.x}px, ${to.y}px) rotate(${ang}deg)` },
    ], { duration: ms, easing: "linear", fill: "forwards" });
    return a.finished.then(
      () => void el.remove(),
      () => void el.remove(),
    );
  }
  /** A few hot pixels off a point on the screen, on the page so they stay with what was hit. */
  spark(at: Point, color: string = BOLT.red, n = 6, reach = 16) {
    const g = mk("sw-burst", this.ground);
    g.style.transform = `translate(${at.x + scrollX}px, ${at.y + scrollY}px)`;
    for (let i = 0; i < n; i++) {
      const p = mk("sw-pix", g);
      p.style.background = i % 2 ? "oklch(0.98 0.03 95)" : color;
      const a = this.r() * Math.PI * 2;
      const d = this.rand(reach * 0.5, reach);
      this.anim(p, [
        { transform: "translate(-1.5px, -1.5px)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * d - 1.5}px, ${Math.sin(a) * d - 1.5}px) scale(0.5)`, opacity: 0 },
      ], { duration: 340, easing: EASE, fill: "forwards" });
    }
    this.later(420, () => g.remove());
  }

  // ——— Troopers ———
  trooper(x: number, y: number, facing: 1 | -1 = 1): Trooper {
    const el = mk("sw-trooper", this.ground);
    const flip = mk("", el);
    const body = mk("", flip);
    body.innerHTML = trooperSvg(PX);
    const t: Trooper = { el, flip, body, x, y, facing, alive: true };
    this.place(t);
    this.face(t, facing);
    return t;
  }
  place(t: Trooper) {
    t.el.style.transform = `translate(${t.x - 8 * PX}px, ${t.y - 12 * PX}px)`;
  }
  face(t: Trooper, f: 1 | -1) {
    t.facing = f;
    t.flip.style.transform = f < 0 ? "scaleX(-1)" : "";
  }
  /** Down a rope from the cruiser's belly (`top`, on the page) to `feet`. */
  drop(x: number, top: number, feet: number, ms: number, target?: string): Trooper {
    const t = this.trooper(x, top + 12 * PX);
    t.target = target;
    const rope = mk("sw-rope", this.ground);
    rope.style.cssText += `;left:${x}px;top:${top}px;height:${Math.max(20, feet - 12 * PX + 4 - top)}px`;
    this.anim(rope, [{ scale: "1 0" }, { scale: "1 1" }], { duration: 200, easing: EASE, fill: "backwards" });
    this.anim(t.el, [
      { transform: `translate(${x - 8 * PX}px, ${top}px)` },
      { transform: `translate(${x - 8 * PX}px, ${feet - 12 * PX}px)` },
    ], { duration: ms, delay: 160, easing: "cubic-bezier(0.55, 0.1, 0.85, 0.6)", fill: "both" }).finished.then(() => {
      t.y = feet;
      this.place(t);
      this.anim(t.body, [{ scale: "1.1 0.86" }, { scale: "1 1" }], { duration: 260, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
      this.anim(rope, [{ scale: "1 1" }, { scale: "1 0" }], { duration: 240, easing: "ease-in", fill: "forwards" }).finished.then(() => rope.remove(), () => rope.remove());
    }, () => {});
    return t;
  }
  walk(t: Trooper, x: number, speed = 90) {
    const ms = Math.min(1800, (Math.abs(x - t.x) / speed) * 1000);
    if (ms < 30) return Promise.resolve();
    this.face(t, x < t.x ? -1 : 1);
    t.el.classList.add("sw-walk");
    const from = t.el.style.transform;
    t.x = x;
    const to = `translate(${x - 8 * PX}px, ${t.y - 12 * PX}px)`;
    const a = this.anim(t.el, [{ transform: from }, { transform: to }], { duration: ms, easing: "linear", fill: "forwards" });
    return a.finished.then(
      () => {
        t.el.classList.remove("sw-walk");
        t.el.style.transform = to;
        a.cancel();
      },
      () => {},
    );
  }
  /** A trooper says something: a small light bubble over its helmet that goes wherever it goes. */
  talk(t: Trooper, line: string) {
    // One trooper at a time: bubbles side by side over a squad would cover each other.
    if ([...this.ground.querySelectorAll(".sw-say")].some((b) => !t.el.contains(b))) return;
    t.el.querySelector(".sw-say")?.remove();
    const b = mk("sw-say", t.el);
    b.textContent = line;
    // Kept on the screen: nudged in from whichever edge it would cross.
    const r = b.getBoundingClientRect();
    const over = Math.max(0, r.right - (innerWidth - 8)) - Math.max(0, 8 - r.left);
    if (over) b.style.translate = `calc(-50% - ${over}px) 0`;
    const ms = Math.min(2600, 1300 + line.length * 45);
    this.anim(b, [{ opacity: 0, scale: "0.9" }, { opacity: 1, scale: "1" }], { duration: 180, easing: EASE, fill: "backwards" });
    this.anim(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: ms, easing: "ease-out", fill: "forwards" }).finished.then(() => b.remove(), () => {});
  }
  /** Where its blaster's end is, on the screen. */
  muzzle(t: Trooper): Point {
    return { x: t.x - 8 * PX + (t.facing > 0 ? 19 : -3) * PX - scrollX, y: t.y - 12 * PX + 6.5 * PX - scrollY };
  }
  middle(t: Trooper): Point {
    return { x: t.x - scrollX, y: t.y - 6 * PX - scrollY };
  }
  /** Shot: falls back, lies a moment, fades. */
  fall(t: Trooper) {
    if (!t.alive) return;
    t.alive = false;
    t.el.classList.remove("sw-walk");
    this.anim(t.body, [{ rotate: "0deg" }, { rotate: "-84deg" }], { duration: 340, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" });
    this.anim(t.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 900, fill: "forwards" }).finished.then(() => t.el.remove(), () => t.el.remove());
  }
  /** Knocked flying by a blade, away along `dir`. */
  fling(t: Trooper, dir: 1 | -1) {
    if (!t.alive) return;
    t.alive = false;
    t.el.classList.remove("sw-walk");
    const x = t.x - 8 * PX;
    const y = t.y - 12 * PX;
    this.anim(t.el, [
      { transform: `translate(${x}px, ${y}px)`, opacity: 1 },
      { transform: `translate(${x + dir * 120}px, ${y - 90}px)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x + dir * 230}px, ${y + 30}px)`, opacity: 0 },
    ], { duration: 820, easing: "cubic-bezier(0.33, 1, 0.68, 1)", fill: "forwards" }).finished.then(() => t.el.remove(), () => t.el.remove());
    this.anim(t.body, [{ rotate: "0deg" }, { rotate: `${dir * 600}deg` }], { duration: 820, easing: "ease-out", fill: "forwards" });
  }
  /** Runs for the nearest edge, and is gone. */
  flee(t: Trooper) {
    if (!t.alive) return;
    t.alive = false;
    const edge = t.x - scrollX < innerWidth / 2 ? scrollX - 80 : scrollX + innerWidth + 80;
    this.walk(t, edge, 260).then(() => t.el.remove());
  }

  // ——— Blades ———
  blade(key: string, color: string): Blade {
    const el = mk("sw-blade", this.ground);
    el.style.setProperty("--blade", color);
    const swing = mk("sw-swing", el);
    mk("sw-hilt", swing);
    const beam = mk("sw-beam", swing);
    let f = 1;
    const follow = () => {
      const c = claudes().find((x) => x.key === key);
      el.style.opacity = c ? "" : "0";
      if (!c) return;
      f = c.facing;
      el.style.transform = `translate(${c.x + (f > 0 ? 15.5 : 0.5) * PX}px, ${c.y + 4.5 * PX}px) rotate(${f * 28}deg)`;
    };
    follow();
    const off = this.tick(follow);
    this.anim(beam, [{ scale: "1 0", opacity: 0.6 }, { scale: "1 1.06", opacity: 1, offset: 0.7 }, { scale: "1 1", opacity: 1 }], { duration: 200, easing: EASE, fill: "backwards" });
    const b: Blade = {
      key,
      swing: () => void this.anim(swing, [{ rotate: "0deg" }, { rotate: `${-f * 70}deg`, offset: 0.35 }, { rotate: `${f * 24}deg`, offset: 0.7 }, { rotate: "0deg" }], { duration: 320, easing: EASE }),
      off: () => {
        this.blades.delete(key);
        this.anim(beam, [{ scale: "1 1" }, { scale: "1 0" }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished.then(() => {
          off();
          el.remove();
        }, () => {});
      },
    };
    this.blades.set(key, b);
    return b;
  }

  // ——— Blasters ———
  /** A rebel's blaster, in its hand, pointing the way it faces. */
  gun(key: string): Gun {
    const el = mk("sw-gun", this.ground);
    el.innerHTML = gunSvg(PX);
    let f = 1;
    let at = { x: 0, y: 0 };
    const follow = () => {
      const c = claudes().find((x) => x.key === key);
      el.style.opacity = c ? "" : "0";
      if (!c) return;
      f = c.facing;
      at = { x: c.x + (f > 0 ? 15 : 1) * PX, y: c.y + 4.5 * PX };
      el.style.transform = `translate(${at.x}px, ${at.y - PX}px) scaleX(${f})`;
    };
    follow();
    const untick = this.tick(follow);
    this.anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
    const g: Gun = {
      key,
      muzzle: () => ({ x: at.x + f * GUN * PX - scrollX, y: at.y - 0.5 * PX - scrollY }),
      off: () => {
        this.guns.delete(key);
        untick();
        el.remove();
      },
    };
    this.guns.set(key, g);
    return g;
  }

  /** A puff of smoke on the camera, drifting up as it goes. */
  puff(at: Point) {
    const p = mk("sw-smoke", this.cam);
    const d = this.rand(4, 8);
    p.style.cssText += `;width:${d}px;height:${d}px`;
    this.anim(p, [
      { transform: `translate(${at.x - d / 2}px, ${at.y - d / 2}px) scale(1)`, opacity: 0.8 },
      { transform: `translate(${at.x - d / 2 + this.rand(-10, 10)}px, ${at.y - d / 2 - this.rand(6, 18)}px) scale(1.8)`, opacity: 0 },
    ], { duration: 800, easing: "ease-out", fill: "forwards" }).finished.then(() => p.remove(), () => {});
  }

  // ——— The big one ———
  /** At `at` on the camera, about `size` across: a core, fire, a flat ring, debris, the page flashing once. */
  boom(at: Point, size: number, o: { flash: number; shake: number; ring: boolean; debris: number }) {
    const core = mk("sw-core", this.cam);
    const s = size * 1.3;
    core.style.cssText += `;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px`;
    core.style.translate = `${at.x}px ${at.y}px`;
    this.anim(core, [{ scale: "0.2", opacity: 1 }, { scale: "1.5", opacity: 0.9, offset: 0.35 }, { scale: "1.8", opacity: 0 }], { duration: 700, easing: EASE, fill: "forwards" }).finished.then(() => core.remove(), () => {});
    const fire = ["oklch(0.99 0.02 95)", "oklch(0.93 0.14 95)", "oklch(0.8 0.16 62)", "oklch(0.64 0.2 35)"];
    for (let i = 0; i < 30; i++) {
      const p = mk("sw-pix", this.cam);
      const big = this.rand(4, 9);
      p.style.cssText += `;width:${big}px;height:${big}px;background:${fire[i % 4]}`;
      const a = this.r() * Math.PI * 2;
      const d = this.rand(size * 0.25, size * 0.95);
      this.anim(p, [
        { transform: `translate(${at.x}px, ${at.y}px) scale(1)`, opacity: 1 },
        { transform: `translate(${at.x + Math.cos(a) * d}px, ${at.y + Math.sin(a) * d}px) scale(0.3)`, opacity: 0 },
      ], { duration: this.rand(650, 1050), easing: EASE, fill: "forwards" }).finished.then(() => p.remove(), () => {});
    }
    for (let i = 0; i < o.debris; i++) {
      const p = mk("sw-pix", this.cam);
      const big = this.rand(3, 7);
      p.style.cssText += `;width:${big}px;height:${big}px;background:${i % 3 ? "oklch(0.6 0.012 255)" : "oklch(0.46 0.014 255)"}`;
      const a = this.r() * Math.PI * 2;
      const d = this.rand(size * 0.8, size * 2.2);
      this.anim(p, [
        { transform: `translate(${at.x}px, ${at.y}px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${at.x + Math.cos(a) * d}px, ${at.y + Math.sin(a) * d + 30}px) rotate(${this.rand(-540, 540)}deg)`, opacity: 0 },
      ], { duration: this.rand(1100, 1600), easing: "cubic-bezier(0.2, 0.8, 0.4, 1)", fill: "forwards" }).finished.then(() => p.remove(), () => {});
    }
    if (o.ring) {
      const ring = mk("sw-ring", this.cam);
      ring.style.cssText += `;width:${size}px;height:${size * 0.22}px;margin:${-size * 0.11}px 0 0 ${-size / 2}px`;
      ring.style.translate = `${at.x}px ${at.y}px`;
      this.anim(ring, [{ scale: "0.2", opacity: 1 }, { scale: "4.2", opacity: 0 }], { duration: 1300, delay: 120, easing: EASE, fill: "both" }).finished.then(() => ring.remove(), () => {});
    }
    if (o.flash > 0) {
      const f = mk("sw-flash", this.front);
      this.anim(f, [{ opacity: 0 }, { opacity: o.flash, offset: 0.12 }, { opacity: 0 }], { duration: 700, easing: "ease-out", fill: "forwards" }).finished.then(() => f.remove(), () => {});
    }
    if (o.shake > 0) {
      const k = o.shake;
      this.anim(this.shake, [0, 1, -1, 0.7, -0.5, 0.3, 0].map((m, i) => ({ transform: `translate(${m * k}px, ${(i % 2 ? -m : m) * k * 0.6}px)` })), { duration: 480, easing: "linear" });
    }
  }

  // ——— Ending ———
  /** Everyone back as they were: blades out, robes off, the lent ones home, the eggs back. */
  restore() {
    for (const b of [...this.blades.values()]) b.off();
    for (const g of [...this.guns.values()]) g.off();
    for (const key of this.dressed) react({ key, wear: null, face: "open", ms: 0 });
    for (const key of this.lent) if (!this.called.has(key)) direct({ key, home: "walk", speed: 320 });
    // The ones called in leave the way they came, then they're home.
    for (const [key, { home, edge }] of this.called) {
      const c = this.find(key);
      const ms = c ? Math.min(1600, Math.max(500, (Math.abs(edge.x - c.x) / 320) * 1000)) : 0;
      direct({ key, to: edge, ms });
      setTimeout(() => {
        direct({ key, to: home, ms: 0 });
        direct({ key, home: "walk" });
      }, ms + 40);
    }
    this.called.clear();
    this.dressed.clear();
    this.lent.clear();
    this.release();
    dispatchEvent(new CustomEvent(QUIET, { detail: null }));
  }
  onStop(f: () => void) {
    this.undo.push(f);
  }
  /** Fades it all out, then stops. */
  async finish() {
    this.restore();
    for (const el of [this.sky, this.ground, this.front]) this.anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-out", fill: "forwards" });
    await this.wait(460);
    this.stop();
  }
  /** At once: for a fresh start, or leaving. */
  stop() {
    if (!this.alive) {
      return;
    }
    this.restore();
    this.alive = false;
    cancelAnimationFrame(this.raf);
    this.timers.forEach(clearTimeout);
    this.undo.forEach((f) => f());
    this.sky.remove();
    this.ground.remove();
    this.front.remove();
  }
}

export const feet = (c: C) => c.y + TALL;
