// Type "Sandevistan" into the notch and everyone out overclocks for a few seconds: each Claude dashes back
// and forth along its heading, Codex and the swift blink from place to place with a streak of themselves
// between, and every sprite leaves a trail of coloured copies. The rest of the page goes grey, then one
// green. Then everyone walks home. Decided in plans/sandevistan-decision.md.
import { CODEX } from "../codex/codex";
import { SIZE } from "../engine";
import { hold, type Egg, type Point } from "../hold";
import { claudes, direct, inView, still } from "../reactions";
import { SWIFT } from "../swift/swift";
import "./sandevistan.css";

const SECONDS = 6;
/** A dash, in px/s, and how far past 80px one may go. */
const SPEED = 800;
const REACH = 200;
/** Breath between dashes, and between blinks (× 2.2), in ms, give or take half. */
const PAUSE = 420;
/** How long a blink across the page takes, in ms. */
const BLINK = 110;
/** The copies: one each `SPACING` px moved, `COUNT` at most, the first at `HUE` and each next `STEP`° on. */
const TRAIL = { spacing: 12, count: 8, alpha: 0.6, hue: 190, step: 34, linger: 450 };
/** The page under them: fully grey, then multiplied by this green. Light parts take it, dark parts stay dark. */
const GREEN = { color: "oklch(0.7 0.2 148)", tint: 0.85 };
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

type Kind = "claude" | "codex" | "swift";
type Actor = { key: string; kind: Kind; root: HTMLElement; art: Element; layer: HTMLElement };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const onScreen = (a: Actor) => {
  if (getComputedStyle(a.layer).visibility === "hidden") return false;
  const r = a.root.getBoundingClientRect();
  return r.bottom > -80 && r.top < innerHeight + 80 && r.right > -80 && r.left < innerWidth + 80;
};

/** Everyone out and on screen: each Claude, Codex, the swift. */
function actors(): Actor[] {
  const out: Actor[] = [];
  document.querySelectorAll<HTMLElement>("[data-claude]").forEach((b) => {
    const root = b.parentElement;
    const art = b.firstElementChild;
    if (root?.parentElement && art) out.push({ key: `claude:${b.dataset.claude}`, kind: "claude", root, art, layer: root.parentElement });
  });
  document.querySelectorAll<HTMLElement>("[data-codex]").forEach((el) => {
    if (el.parentElement && el.firstElementChild) out.push({ key: "codex", kind: "codex", root: el, art: el.firstElementChild, layer: el.parentElement });
  });
  document.querySelectorAll<HTMLElement>("[data-swift-layer] > div").forEach((el, i) => {
    const art = el.querySelector("svg");
    if (el.parentElement && art) out.push({ key: `swift:${i}`, kind: "swift", root: el, art, layer: el.parentElement });
  });
  return out.filter(onScreen);
}

// The copies sit in a bare copy of the sprite's own layer, just under it, so they line up and stay below.
const shadows = new Map<HTMLElement, HTMLElement>();
function shadowOf(layer: HTMLElement) {
  const had = shadows.get(layer);
  if (had?.isConnected) return had;
  const g = layer.cloneNode(false) as HTMLElement;
  for (const k of Object.keys(g.dataset)) delete g.dataset[k];
  g.classList.add("sandy-ghosts");
  g.setAttribute("aria-hidden", "true");
  g.style.visibility = "";
  layer.before(g);
  shadows.set(layer, g);
  return g;
}
function tidy() {
  for (const [layer, g] of shadows)
    if (!g.childElementCount) {
      g.remove();
      shadows.delete(layer);
    }
}

/** Where its sprite is, in its layer (`translate`), with its turn and flip kept. */
const matrix = (a: Actor) => {
  const t = getComputedStyle(a.root).transform;
  return new DOMMatrix(t === "none" ? undefined : t);
};
const spot = (a: Actor): Point => {
  const m = matrix(a);
  return { x: m.m41, y: m.m42 };
};
const tone = (n: number) => `oklch(0.72 0.19 ${(TRAIL.hue + n * TRAIL.step) % 360})`;

/** A copy of the sprite as it is now, at `at` if given, the `n`th colour along. */
function ghost(a: Actor, n: number, at?: Point) {
  const g = document.createElement("div");
  const m = matrix(a);
  if (at) [m.m41, m.m42] = [at.x, at.y];
  g.className = "sandy-ghost";
  g.style.cssText = `position:absolute;left:0;top:0;width:${a.root.offsetWidth}px;height:${a.root.offsetHeight}px;transform:${m.toString()};transform-origin:${getComputedStyle(a.root).transformOrigin};opacity:${TRAIL.alpha}`;
  g.style.setProperty("--ghost", tone(n));
  g.append(a.art.cloneNode(true));
  shadowOf(a.layer).append(g);
  return g;
}
function retire(g: HTMLElement, ms = 160) {
  const gone = () => g.remove();
  g.animate([{ opacity: g.style.opacity || "1" }, { opacity: 0 }], { duration: ms, fill: "forwards" }).finished.then(gone, gone);
}

/** Two rings of copies off each one, all at once: the moment it kicks in. Reduced motion gets one still copy, fading. */
function kick(quiet: boolean) {
  for (const a of actors())
    for (let i = 0; i < (quiet ? 1 : 2); i++) {
      const g = ghost(a, i * 3);
      const frames = quiet ? [{ opacity: TRAIL.alpha }, { opacity: 0 }] : [{ scale: "1", opacity: TRAIL.alpha }, { scale: "1.9", opacity: 0 }];
      const gone = () => g.remove();
      g.animate(frames, { duration: quiet ? 600 : 460, delay: i * 90, easing: EASE, fill: "both" }).finished.then(gone, gone);
    }
  if (quiet) setTimeout(tidy, 1000);
}

/** Copies laid along a line from `from` to `to`, appearing in order over `ms`: a blink across the page. */
function streak(a: Actor, from: Point, to: Point, ms: number) {
  const n = Math.max(3, Math.min(14, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / Math.max(8, TRAIL.spacing * 2))));
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    const g = ghost(a, i, { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k });
    g.style.opacity = "0";
    setTimeout(() => {
      g.style.opacity = String(TRAIL.alpha * (0.3 + 0.7 * k));
      setTimeout(() => retire(g, 220), TRAIL.linger * 0.6 + (n - i) * 18);
    }, (ms * i) / n);
  }
}

/** A trail behind everyone until `stop()`; then the copies peel away, oldest first. */
function trail() {
  type S = Point & { n: number; ghosts: HTMLElement[]; last: number; peel: number };
  const state = new Map<string, S>();
  let on = true;
  let done = false;
  // Page sprites in page coordinates, so scrolling isn't moving; the swift is on the screen.
  const where = (a: Actor): Point => {
    const r = a.root.getBoundingClientRect();
    const page = a.kind !== "swift";
    return { x: r.left + r.width / 2 + (page ? scrollX : 0), y: r.top + r.height / 2 + (page ? scrollY : 0) };
  };
  const shade = (s: S) => s.ghosts.forEach((g, i) => (g.style.opacity = String((TRAIL.alpha * (i + 1)) / s.ghosts.length)));
  const frame = () => {
    if (done) return;
    const now = performance.now();
    if (on)
      for (const a of actors()) {
        const p = where(a);
        const s = state.get(a.key);
        if (!s) {
          state.set(a.key, { ...p, n: 0, ghosts: [], last: now, peel: 0 });
          continue;
        }
        if (Math.hypot(p.x - s.x, p.y - s.y) < TRAIL.spacing) continue;
        [s.x, s.y, s.last] = [p.x, p.y, now];
        s.ghosts.push(ghost(a, s.n++));
        while (s.ghosts.length > TRAIL.count) retire(s.ghosts.shift()!);
        shade(s);
      }
    let left = false;
    for (const s of state.values()) {
      if (s.ghosts.length && now - s.last > (on ? TRAIL.linger : 0) && now - s.peel > 55) {
        retire(s.ghosts.shift()!);
        s.peel = now;
        shade(s);
      }
      if (s.ghosts.length) left = true;
    }
    if (on || left) requestAnimationFrame(frame);
    else setTimeout(tidy, 400);
  };
  requestAnimationFrame(frame);
  return {
    stop: () => void (on = false),
    /** Gone at once, for a fresh start. */
    kill() {
      done = true;
      for (const s of state.values()) s.ghosts.forEach((g) => g.remove());
      tidy();
    },
  };
}

/** The rest of the page, grey and then green, under the sprites and the notch. */
function world() {
  const layer = (name: string) => {
    const el = document.createElement("div");
    el.className = name;
    el.setAttribute("aria-hidden", "true");
    return el;
  };
  // Siblings, not parent and child: a blend inside the grey layer would only see the grey layer.
  const grey = layer("sandy-world");
  const wash = layer("sandy-wash");
  // On Home the swift flies inside the page's own z-10 layer, under anything laid over the whole page, so
  // there the overlay goes in beside it, just under the bird. Everywhere else it covers the whole page.
  const swift = document.querySelector("[data-swift-layer]");
  if (swift) swift.before(grey, wash);
  else (document.getElementById("main-content")?.closest(".isolate") ?? document.body).append(grey, wash);
  wash.style.background = GREEN.color;
  const fade = (el: HTMLElement, to: number, ms: number, easing: string) => el.animate({ opacity: to }, { duration: ms, easing, fill: "forwards" });
  fade(grey, 1, 220, EASE);
  fade(wash, GREEN.tint, 220, EASE);
  const gone = () => {
    grey.remove();
    wash.remove();
  };
  return {
    hide() {
      fade(wash, 0, 320, "ease-out");
      fade(grey, 0, 320, "ease-out").finished.then(gone, gone);
    },
    remove: gone,
  };
}

/** One run. The function it returns stops it at once and puts everyone back. */
function overdrive() {
  const end = performance.now() + SECONDS * 1000;
  let alive = true;
  let holding = false;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, f: () => void) => timers.push(setTimeout(() => alive && f(), ms));

  kick(false);
  const tr = trail();
  const w = world();

  // Each Claude in view: dash, catch its breath, dash the other way, until time's up.
  const mine = claudes().filter(inView);
  const dash = (key: string, x: number, y: number) => {
    if (performance.now() > end) return direct({ key, home: "walk", speed: 320 });
    const lo = scrollX + 8;
    const hi = scrollX + innerWidth - SIZE - 8;
    let to = x + (Math.random() < 0.5 ? -1 : 1) * rand(80, REACH + 80);
    if (to < lo || to > hi) to = x - (to - x);
    to = Math.max(lo, Math.min(hi, to));
    const ms = Math.max(60, (Math.abs(to - x) / SPEED) * 1000);
    direct({ key, to: { x: to, y }, ms, facing: to < x ? -1 : 1 });
    later(ms + PAUSE * rand(0.5, 1.5), () => dash(key, to, y));
  };
  mine.forEach((m, i) => later(i * 70, () => dash(m.key, m.x, m.y)));

  // Codex and the swift step aside, and come back somewhere else with a streak of themselves between.
  const blink = () => {
    if (performance.now() > end) return;
    const was = actors();
    const got: Partial<Record<Egg, Point>> = {};
    hold({ on: true, reply: (egg, at) => (got[egg] = at) });
    if (!got.codex && !got.swift) return;
    holding = true;
    const at: Partial<Record<Egg, Point>> = {};
    const codex = was.find((a) => a.kind === "codex");
    if (got.codex && codex) {
      const to = { x: rand(scrollX + 16, scrollX + innerWidth - SIZE - 16), y: got.codex.y };
      streak(codex, spot(codex), to, BLINK);
      at.codex = to;
    }
    const swift = was.find((a) => a.kind === "swift");
    if (got.swift && swift) {
      const to = { x: rand(60, innerWidth - 60), y: rand(120, Math.max(160, innerHeight - 180)) };
      streak(swift, spot(swift), { x: to.x - swift.root.offsetWidth / 2, y: to.y - swift.root.offsetHeight / 2 }, BLINK);
      at.swift = to;
    }
    later(BLINK, () => {
      holding = false;
      hold({ on: false, at });
    });
    later(BLINK + PAUSE * 2.2, blink);
  };
  later(180, blink);

  later(SECONDS * 1000, () => {
    w.hide();
    tr.stop();
  });

  return () => {
    alive = false;
    timers.forEach(clearTimeout);
    if (holding) hold({ on: false });
    if (performance.now() < end) for (const m of mine) direct({ key: m.key, home: "walk", speed: 320 });
    w.remove();
    tr.kill();
  };
}

/** Lets out whoever isn't out yet, on Home: the Claudes, Codex, the swift. Resolves once they're there. */
async function summon() {
  let asked = false;
  if (!document.querySelector("[data-claude]")) {
    const b = document.querySelector<HTMLButtonElement>('button[aria-label^="Claude."]');
    if (b) {
      b.click();
      asked = true;
    }
  }
  if (!document.querySelector("[data-codex]") && document.querySelector('[data-egg="codex"]')) {
    dispatchEvent(new Event(CODEX));
    asked = true;
  }
  const swift = document.querySelector("[data-swift-layer]");
  if (swift && !swift.childElementCount) {
    dispatchEvent(new Event(SWIFT));
    asked = true;
  }
  if (asked) await wait(1400);
}

let stop = () => {};
let runs = 0;
/** Asked again while it plays, it starts over. */
export async function sandevistan() {
  const my = ++runs;
  stop();
  stop = () => {};
  await summon();
  if (my !== runs) return;
  if (still()) kick(true);
  else stop = overdrive();
}
