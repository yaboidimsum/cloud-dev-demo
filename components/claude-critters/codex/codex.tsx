"use client";

// Codex's easter egg on Home: pressing Codex lets it out of its logo to pair with the Claudes, one at a
// time, at a little laptop: a review comment while the tests run, a flaky test, then the approval, a
// jump and a high five. Pressing it again sends it home. Decided in plans/home-eggs-decision.md (Desk+).
// Codex is an original character, a little terminal window with legs on the Claudes' own 3px grid; not
// OpenAI's mark.
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createFlag, EggButton, logo as mark } from "../egg-button";
import { SIZE, TALL } from "../engine";
import { HOLD, type Hold } from "../hold";
import { pageLayer } from "../overlay";
import { claudes, direct, inView, pick, react, rise, still, type C } from "../reactions";
import { isOut } from "../summon";

export const CODEX = "codex:toggle";

const flag = createFlag();
const usePressed = () => useSyncExternalStore(flag.subscribe, flag.get, () => false);

/** The intro's Codex, as a toggle: it lets Codex out to pair with the Claudes, and sends it home again. */
export function CodexToggle({ children }: { children: ReactNode }) {
  const pressed = usePressed();
  return (
    <EggButton name="codex" label="Codex. Let Codex pair with the Claudes" pressed={pressed} onClick={() => dispatchEvent(new Event(CODEX))}>
      {children}
    </EggButton>
  );
}

const WALK = 110; // px/s
export const TYPE = 26; // ms a letter
export const LINGER = 1500; // ms a line stays once it's typed
const GAP = 2000; // ms between one Claude and the next

export const INK: Record<string, string> = {
  B: "oklch(0.27 0.004 100)", // the case
  T: "oklch(0.52 0.004 100)", // its title bar
  S: "oklch(0.17 0.003 100)", // the screen
  W: "oklch(0.95 0 0)",
  G: "oklch(0.8 0.17 150)",
  A: "oklch(0.84 0.15 85)",
  R: "oklch(0.68 0.19 28)",
};
type Cell = [number, number, string];
const CASE = (up: boolean): Cell[] => {
  const out: Cell[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 16; x++) {
      if (x >= 2 && x <= 13) out.push([x, y, y === 0 ? "T" : y === 7 || x === 2 || x === 13 ? "B" : "S"]);
      else if (up ? y === 1 || y === 2 : y === 4 || y === 5) out.push([x, y, "B"]);
    }
  return out;
};
const LEGS = {
  still: ["...o.o....o.o...", "...o.o....o.o..."],
  a: ["...o.o....o.o...", ".....o......o..."],
  b: ["...o.o....o.o...", "...o......o....."],
};
const legs = (rows: string[]): Cell[] => rows.flatMap((r, y) => [...r].flatMap((ch, x) => (ch === "." ? [] : [[x, y + 8, "B"] as Cell])));
const on = (ink: string, xy: [number, number][]): Cell[] => xy.map(([x, y]) => [x, y, ink]);
const CHEVRON: [number, number][] = [[4, 2], [5, 3], [4, 4]];
const PARTS: Record<string, Cell[]> = {
  down: CASE(false),
  up: CASE(true),
  "legs-still": legs(LEGS.still),
  "legs-a": legs(LEGS.a),
  "legs-b": legs(LEGS.b),
  prompt: on("W", CHEVRON),
  cursor: on("W", [[7, 4], [8, 4]]),
  think: on("W", [[5, 4], [7, 4], [9, 4]]),
  ok: on("G", [[4, 3], [5, 4], [6, 5], [7, 4], [8, 3], [9, 2], [10, 1]]),
  nit: on("A", [[7, 1], [8, 1], [7, 2], [8, 2], [7, 3], [8, 3], [7, 5], [8, 5]]),
  fail: on("R", [[6, 2], [9, 2], [7, 3], [8, 3], [7, 4], [8, 4], [6, 5], [9, 5]]),
  "code-a": on("W", [...CHEVRON, [7, 2], [8, 2], [9, 2], [10, 2], [7, 4], [8, 4]]),
  "code-b": on("W", [...CHEVRON, [7, 2], [8, 2], [9, 2], [10, 2], [7, 4], [8, 4], [9, 4], [10, 4], [11, 4]]),
  "code-c": on("W", [...CHEVRON, [7, 2], [8, 2], [7, 4], [8, 4], [9, 4]]),
};
function path(cells: Cell[]) {
  const by = new Map<string, string>();
  for (const [x, y, ink] of cells) by.set(ink, (by.get(ink) ?? "") + `M${x} ${y}h1.02v1.02h-1.02z`);
  return [...by].map(([ink, d]) => `<path d="${d}" fill="${INK[ink]}"/>`).join("");
}
const SVG = `<svg width="${SIZE}" height="${TALL}" viewBox="0 0 16 10" shape-rendering="crispEdges" style="display:block;overflow:visible;filter:drop-shadow(0 2px 2px rgb(0 0 0/0.18))">${Object.entries(PARTS)
  .map(([k, cells]) => `<g data-p="${k}" style="display:none">${path(cells)}</g>`)
  .join("")}</svg>`;

type Face = "prompt" | "think" | "ok" | "nit" | "fail" | "code";
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const clampX = (x: number) => Math.max(scrollX + 8, Math.min(scrollX + innerWidth - SIZE - 8, x));
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

/** Codex on the page layer: walks, hops, types into its own bubble, and makes faces on its screen. */
export class CodexSprite {
  x: number;
  y: number;
  facing: 1 | -1 = 1;
  face: Face = "prompt";
  up = false;
  walking = false;
  airborne = false;
  el: HTMLDivElement;
  body: HTMLDivElement;
  svg: SVGSVGElement;
  g: Record<string, SVGGElement> = {};
  shown = new Set<string>();
  move: { hop: boolean; x0: number; y0: number; x1: number; y1: number; h: number; t0: number; ms: number; done: () => void } | null = null;
  talk: { el: HTMLDivElement; side: "left" | "right"; below: boolean } | null = null;
  constructor(
    public layer: HTMLElement,
    x: number,
    y: number,
  ) {
    this.x = x;
    this.y = y;
    this.el = document.createElement("div");
    this.el.setAttribute("aria-hidden", "true");
    this.el.style.cssText = `position:absolute;left:0;top:0;width:${SIZE}px;height:${TALL}px;will-change:transform`;
    this.el.dataset.codex = "";
    this.body = document.createElement("div");
    this.body.style.cssText = "transform-origin:50% 100%";
    this.body.innerHTML = SVG;
    this.el.append(this.body);
    this.svg = this.body.querySelector("svg")!;
    this.svg.querySelectorAll("g").forEach((g) => (this.g[g.dataset.p!] = g));
    layer.append(this.el);
    this.frame(performance.now());
  }
  get cx() {
    return this.x - scrollX + SIZE / 2;
  }
  get cy() {
    return this.y - scrollY + TALL / 2;
  }
  frame(now: number) {
    const m = this.move;
    if (m) {
      const s = Math.min(1, (now - m.t0) / m.ms);
      this.x = m.x0 + (m.x1 - m.x0) * s;
      this.y = m.y0 + (m.y1 - m.y0) * s - (m.hop ? 4 * m.h * s * (1 - s) : 0);
      if (s >= 1) {
        this.move = null;
        this.walking = this.airborne = false;
        if (m.hop && !still()) this.body.animate([{ scale: "1.12 0.84" }, { scale: "1 1" }], { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        m.done();
      }
    }
    const want = new Set<string>([this.up ? "up" : "down"]);
    want.add(this.airborne ? "legs-a" : this.walking ? (Math.floor(now / 150) % 2 ? "legs-a" : "legs-b") : "legs-still");
    if (this.face === "code") want.add(`code-${"abc"[Math.floor(now / 180) % 3]}`);
    else want.add(this.face);
    if (this.face === "prompt" && Math.floor(now / 530) % 2) want.add("cursor");
    for (const k of this.shown) if (!want.has(k)) this.g[k].style.display = "none";
    for (const k of want) if (!this.shown.has(k)) this.g[k].style.display = "";
    this.shown = want;
    this.el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
    // What's on its screen, for React's highlighting to see it re-render.
    if (this.el.dataset.face !== this.face) this.el.dataset.face = this.face;
    this.svg.style.transform = this.facing < 0 ? "scaleX(-1)" : "";
    const t = this.talk;
    if (t) {
      const w = t.el.offsetWidth;
      const h = t.el.offsetHeight;
      let left = t.side === "left" ? this.x + SIZE / 2 + 18 - w : this.x + SIZE / 2 - 18;
      left = Math.max(scrollX + 8, Math.min(scrollX + innerWidth - w - 8, left));
      const top = t.below ? this.y + TALL + 8 : this.y - h - 10;
      // Placed with translate, so its own scale-in and scale-out stay put instead of sliding towards the page's corner.
      t.el.style.translate = `${left}px ${top}px`;
    }
  }
  private go(hop: boolean, x1: number, y1: number, ms: number, h = 0) {
    this.move?.done();
    return new Promise<void>((done) => {
      if (still()) {
        // No travel: it fades out where it is and in where it's going.
        this.el.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 360 });
        return setTimeout(() => ((this.x = x1), (this.y = y1), done()), 180);
      }
      this.facing = x1 < this.x ? -1 : 1;
      this.walking = !hop;
      this.airborne = hop;
      this.move = { hop, x0: this.x, y0: this.y, x1, y1, h, t0: performance.now(), ms, done };
    });
  }
  /** Walks along its line if it's close, hops if it's on another line or far off. */
  to(x: number, y: number) {
    const dx = x - this.x;
    const dy = y - this.y;
    if (Math.abs(dy) < 4 && Math.abs(dx) < 260) return this.go(false, x, y, Math.max(200, (Math.abs(dx) / WALK) * 1000));
    const d = Math.hypot(dx, dy);
    const h = 40 + Math.max(0, -dy) * 0.5 + d * 0.06;
    return this.go(true, x, y, Math.max(450, Math.min(900, 420 + d * 0.5)), h);
  }
  /** Types a line into its bubble, holds it, then puts the bubble away. */
  async say(line: string, side: "left" | "right" = "left", below = false) {
    this.hush();
    const el = document.createElement("div");
    el.style.cssText = `position:absolute;left:0;top:0;max-width:${Math.min(230, innerWidth - 32)}px;width:max-content;padding:8px 11px;border-radius:10px;background:oklch(0.17 0.003 100);color:oklch(0.95 0 0);font:12.5px/1.55 ${MONO};box-shadow:0 0 0 1px rgb(255 255 255/0.1),0 8px 24px -6px rgb(0 0 0/0.45);text-wrap:pretty;transform-origin:${side === "left" ? "100%" : "0"} ${below ? "0" : "100%"}`;
    el.innerHTML = `<p style="display:flex;gap:8px;margin:0"><span aria-hidden="true" style="color:oklch(0.8 0.17 150)">›</span><span style="display:grid;min-width:0"><span style="grid-area:1/1;visibility:hidden">${line}</span><span data-typed aria-hidden="true" style="grid-area:1/1"></span><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${line}</span></span></p>`;
    this.layer.append(el);
    this.talk = { el, side, below };
    this.frame(performance.now());
    el.animate([{ opacity: 0, scale: still() ? 1 : 0.92 }, { opacity: 1, scale: 1 }], { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    const typed = el.querySelector<HTMLElement>("[data-typed]")!;
    if (still()) typed.textContent = line;
    else
      for (let i = 1; i <= line.length; i++) {
        if (this.talk?.el !== el) return;
        typed.textContent = line.slice(0, i) + (i < line.length ? "▍" : "");
        await sleep(TYPE);
      }
    await sleep(LINGER);
    if (this.talk?.el === el) this.hush();
  }
  hush() {
    const t = this.talk;
    if (!t) return;
    this.talk = null;
    t.el.animate([{ opacity: 1 }, { opacity: 0, scale: still() ? 1 : 0.95 }], { duration: 140, easing: "ease-out", fill: "forwards" }).finished.then(() => t.el.remove(), () => t.el.remove());
  }
  remove() {
    this.move = null;
    this.talk?.el.remove();
    this.el.remove();
  }
}

/** The Codex logo in the intro, where Codex comes out of and goes back into, while it's on screen. */
function logo() {
  const r = mark("codex");
  return r && r.bottom > 80 && r.top < innerHeight - 100 ? { x: r.left + scrollX + r.width / 2 - SIZE / 2, y: r.top + scrollY + r.height - TALL } : null;
}
const find = (key: string) => claudes().find((c) => c.key === key);
const open = () => claudes().filter((c) => inView(c) && !c.lent && !c.walking);
/** Where Codex stands to pair with a Claude: on its left when there's room, so the two bubbles grow away from each other. */
function beside(c: C, gap: number) {
  const left = c.x - SIZE - gap;
  return left > scrollX + 8 ? { x: left, y: c.y, side: "left" as const } : { x: clampX(c.x + SIZE + gap), y: c.y, side: "right" as const };
}
const wait = (words: number) => 700 + words * 45 + 1100;

// ——— The desk: a laptop, test results, and what they say over it ———

const LAPTOP = [
  "..SSSSSSSSSS..",
  "..SggggggggS..",
  "..SgWWWgggS...",
  "..SggggWWgS...",
  "..SgWWgggS....",
  "..SSSSSSSSSS..",
  "BBBBBBBBBBBBBB",
];
export const LAPTOP_SVG = (() => {
  const ink: Record<string, string> = { S: "oklch(0.55 0.004 100)", g: "oklch(0.22 0.01 150)", W: "oklch(0.8 0.17 150)", B: "oklch(0.42 0.004 100)" };
  const by = new Map<string, string>();
  LAPTOP.forEach((r, y) => [...r].forEach((ch, x) => ch !== "." && by.set(ch, (by.get(ch) ?? "") + `M${x} ${y}h1.02v1.02h-1.02z`)));
  return `<svg width="42" height="21" viewBox="0 0 14 7" shape-rendering="crispEdges" style="display:block">${[...by].map(([c, d]) => `<path d="${d}" fill="${ink[c]}"/>`).join("")}</svg>`;
})();
export const TICK = ["...g", "..g.", "g.g.", ".g.."];
const CROSS = ["r..r", ".rr.", ".rr.", "r..r"];
export function pip(rows: string[], color: string) {
  const d = rows.flatMap((r, y) => [...r].flatMap((ch, x) => (ch === "." ? [] : [`M${x} ${y}h1.02v1.02h-1.02z`]))).join("");
  return `<svg width="12" height="12" viewBox="0 0 4 4" shape-rendering="crispEdges" style="display:block"><path d="${d}" fill="${color}"/></svg>`;
}

// A comment while the tests run, the Claude's answer, and the approval once they've passed.
const DESK_THREADS: [Face, string, string, string][] = [
  ["nit", "nit: your hat isn’t in the design system.", "It’s a feature.", "All green. Approving. Reluctantly."],
  ["nit", "Found a bug. You’re sitting on it.", "That’s a heading.", "My mistake. All green, LGTM."],
  ["think", "Why are you 2px off the grid?", "Character.", "Fair. Tests pass. Approved."],
  ["think", "Ship it tonight?", "On Christmas Eve?", "…Monday, then. LGTM."],
  ["think", "Did you write this section?", "Awan did. I just live here.", "Then it’s approved. LGTM."],
  ["nit", "One comment: nice work.", "That’s not a review.", "It is now. LGTM."],
];

/** Pairs with one Claude after another, for as long as it's out. */
function pairing() {
  let who = "";
  let bits: HTMLElement[] = [];
  let last = -1;
  const clear = () => {
    if (who) direct({ key: who, home: "walk" });
    who = "";
    bits.forEach((b) => b.remove());
    bits = [];
  };
  return {
    clear,
    async loop(k: CodexSprite, live: () => boolean, layer: HTMLElement) {
      while (live()) {
        const c = open().sort((a, b) => Math.abs(a.cy - k.cy) - Math.abs(b.cy - k.cy))[0];
        if (!c) {
          k.face = "think";
          await sleep(1500);
          continue;
        }
        const spot = beside(c, 56);
        const side = spot.side;
        const below = side === "right";
        k.face = "prompt";
        await k.to(spot.x, spot.y);
        if (!live()) return;
        const now = find(c.key);
        if (!now || now.lent || Math.abs(now.y - spot.y) > 30) continue;
        who = c.key;
        const toward: 1 | -1 = side === "left" ? 1 : -1;
        k.facing = toward;
        direct({ key: who, to: { x: now.x, y: now.y }, facing: toward === 1 ? -1 : 1, face: "open" });
        let n = Math.floor(Math.random() * DESK_THREADS.length);
        if (n === last) n = (n + 1) % DESK_THREADS.length;
        last = n;
        const [face, comment, answer, approval] = DESK_THREADS[n];

        // The laptop, between them.
        const mid = (spot.x + SIZE / 2 + now.x + SIZE / 2) / 2;
        const lap = document.createElement("div");
        lap.innerHTML = LAPTOP_SVG;
        lap.style.cssText = `position:absolute;left:${mid - 21}px;top:${now.y + TALL - 21}px`;
        layer.append(lap);
        bits.push(lap);
        lap.animate([{ opacity: 0, translate: still() ? "0 0" : "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        await k.say(pick(["Pairing. You drive, I review.", "I brought a laptop.", "Let’s write the tests first."]), side, below);
        if (!live() || !find(who)) continue;
        react({ key: who, say: pick(["Deal.", "Tests first? Fine.", "I’ll drive."]), move: "sit", ms: 0 });
        await sleep(wait(2));

        // The tests run. Partway through, the review comment; one test is flaky the first time.
        k.face = "code";
        const runs = 7;
        const flaky = 4 + Math.floor(Math.random() * 2);
        for (let i = 0; i < runs && live() && find(who); i++) {
          const bad = i === flaky;
          const p = document.createElement("div");
          p.innerHTML = pip(bad ? CROSS : TICK, bad ? INK.R : INK.G);
          p.style.cssText = `position:absolute;left:${mid - 6 + (i - (runs - 1) / 2) * 15}px;top:${now.y - 26}px`;
          layer.append(p);
          bits.push(p);
          p.animate([{ opacity: 0, translate: still() ? "0 0" : "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 240, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
          if (i === 2) {
            k.face = face;
            await k.say(comment, side, below);
            if (!live() || !find(who)) break;
            react({ key: who, say: answer, face: pick(["squint", "open"] as const), after: "open", ms: 1400 });
            await sleep(wait(answer.split(" ").length));
            k.face = "code";
          }
          if (bad) {
            k.face = "fail";
            react({ key: who, say: "Flaky test.", face: "cross", after: "open", ms: 1400 });
            await sleep(wait(2));
            await k.say("Re-running.", side, below);
            p.innerHTML = pip(TICK, INK.G);
            k.face = "code";
          }
          await sleep(520);
        }
        if (!live()) return;
        if (!find(who)) {
          clear();
          continue;
        }

        // Approved: the Claude gets up, jumps with its arms up, and they high-five over the laptop.
        k.face = "ok";
        await k.say(approval, side, below);
        if (!live()) return;
        react({ key: who, move: "wake", face: "happy", ms: 0 });
        await sleep(380);
        react({ key: who, say: pick(["Ship it!", "Merged!", "Shipping."]), face: "happy", move: "jump", arms: true, ms: 1800 });
        k.up = true;
        await k.to(spot.x + toward * 8, spot.y);
        rise("spark", { cx: mid - scrollX, cy: now.y - scrollY + 4 }, 0, 0, 18);
        await sleep(1400);
        k.up = false;
        bits.forEach((b) => b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }));
        await sleep(220);
        clear();
        k.face = "prompt";
        await sleep(GAP);
      }
    },
  };
}

/** Runs Codex while it's out, and puts it away when Home goes away. */
export default function Codex() {
  useEffect(() => {
    let k: CodexSprite | null = null;
    let layer: HTMLElement | null = null;
    let gen = 0;
    let raf = 0;
    const session = pairing();
    const tick = (now: number) => {
      k?.frame(now);
      raf = requestAnimationFrame(tick);
    };
    const letOut = async () => {
      const my = ++gen;
      flag.set(true);
      // It pairs with the Claudes, so it brings them out if they aren't.
      if (!isOut()) document.querySelector<HTMLButtonElement>('button[aria-label^="Claude."]')?.click();
      layer = pageLayer();
      const from = logo() ?? { x: scrollX - SIZE - 10, y: open()[0]?.y ?? scrollY + innerHeight / 2 };
      k = new CodexSprite(layer, from.x, from.y);
      if (!still() && logo()) k.body.animate([{ scale: "0.2" }, { scale: "1" }], { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      await sleep(still() ? 200 : 700);
      if (my === gen && k && layer) session.loop(k, () => my === gen && !!k, layer);
    };
    const sendHome = async () => {
      gen++;
      flag.set(false);
      session.clear();
      const c = k;
      const l = layer;
      if (!c || !l) return;
      c.hush();
      c.face = "prompt";
      c.up = false;
      const home = logo();
      // Back in the way it came out, getting smaller as it lands, or off the side if its logo is off screen.
      await c.to(home ? home.x : c.x < scrollX + innerWidth / 2 ? scrollX - SIZE - 20 : scrollX + innerWidth + 20, home ? home.y : c.y);
      if (home) await c.body.animate([{ scale: "1" }, { scale: "0.2", opacity: 0 }], { duration: 200, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
      // Pressed again while it was on its way home: the new Codex is already out.
      if (k !== c) return;
      c.remove();
      l.remove();
      k = null;
      layer = null;
    };
    const toggle = () => {
      if (k && flag.get()) sendHome();
      else {
        k?.remove();
        layer?.remove();
        letOut();
      }
    };
    // Held: it lets go of its Claude and hides where it stands, then goes on from where it's put back.
    let held = false;
    const onHold = (e: Event) => {
      const d = (e as CustomEvent<Hold>).detail;
      if (d.on) {
        if (!k || !layer || !flag.get() || held) return;
        held = true;
        gen++;
        session.clear();
        k.hush();
        k.up = false;
        const m = k.move;
        k.move = null;
        k.walking = k.airborne = false;
        m?.done();
        layer.style.visibility = "hidden";
        d.reply("codex", { x: k.x, y: k.y });
      } else if (held) {
        held = false;
        if (!k || !layer || !flag.get()) return;
        if (d.at?.codex) [k.x, k.y] = [d.at.codex.x, d.at.codex.y];
        k.face = "prompt";
        layer.style.visibility = "";
        const my = ++gen;
        session.loop(k, () => my === gen && !!k, layer);
      }
    };
    addEventListener(CODEX, toggle);
    addEventListener(HOLD, onHold);
    return () => {
      gen++;
      removeEventListener(CODEX, toggle);
      removeEventListener(HOLD, onHold);
      cancelAnimationFrame(raf);
      session.clear();
      k?.remove();
      layer?.remove();
      flag.set(false);
    };
  }, []);
  return null;
}
