"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { Bubble, STREAM, THINK } from "./bubble";
import { Critter, type Face } from "./critter";
import styles from "./critters.module.css";
import { DIZZY, pick, SHARKS, SPOTS } from "./lines";
import { label, type Look } from "./looks";
import { reach, type Outfit } from "./outfits";
import { nearestShark, sharksOn, watchMeals } from "./sharks";
import { setOut, SUMMON } from "./summon";

export const SIZE = 48; // px wide
export const TALL = (SIZE * 10) / 16;
const SPEED = 45; // px a second, walking
const HOLD = 4000; // a bubble stays at least this long,
const WORD = 220; // or this long a word, if that's longer
const GAP = 8000; // someone pipes up every 30–70% of this
// A throw, as decided in /proto/clawds: gravity in px/s², the share of speed a bounce keeps, air drag
// per second, degrees of spin per px of sideways travel, and how long a hard landing leaves it dizzy.
const GRAVITY = 2600;
const BOUNCE = 0.45;
const AIR = 0.3;
const SPIN = 0.35;
const DIZZY_FOR = 1400;
const SIT = 6000; // how long one sits where it landed before hopping home
// The sharks behind the page: how close one swims before a Claude notices (px), and how quiet they
// keep about sharks in between (ms, all of them, then each one).
const SHARK_NEAR = 120;
const SHARK_QUIET = 15000;
const SHARK_QUIET_EACH = 45000;

export type Member = { key: string; spot: string; look: Look };
/**
 * Something on the page can borrow a Claude: walk it (`ms`) or hop it (`hop`, seconds in the air) to a
 * spot in page coordinates, change its face or arms, have it say something, and send it home, walking or
 * hopping, to carry on as before. Until it's sent home, it's out of the chatter and its pacing stops.
 * `post` is where it belongs while it's lent out: picked up and thrown, it hops back there instead of
 * home. Sending it home, or `post: null`, takes the post away.
 */
export type Post = { x: number; y: number; facing?: 1 | -1 };
export type Direct = { key: string; to?: { x: number; y: number }; ms?: number; hop?: number; facing?: 1 | -1; face?: Face; arms?: boolean; say?: string; home?: "walk" | "hop"; speed?: number; post?: Post | null };
export const DIRECT = "claude:direct";
/** Asks where everyone is: the engine answers through `reply`, with each one's spot in page coordinates. */
export const WHO = "claude:who";
export type Who = { reply: (out: { key: string; look: string; x: number; y: number; walking: boolean; facing: 1 | -1; lent: boolean }[]) => void };
/**
 * A moment's reaction that doesn't lend the Claude out: a face, its arms, a line, a hat to wear, a turn,
 * a tilt (degrees, from its feet), a little move. After `ms` the face, arms, hat and tilt go back to what
 * they were, or the face to `after`, unless something else has changed them since; `ms: 0` keeps them.
 * One that arrives while the Claude is being pressed makes the press something other than a tap.
 */
export type Reaction = {
  key: string;
  face?: Face;
  after?: Face;
  arms?: boolean;
  say?: string;
  wear?: Outfit | null;
  facing?: 1 | -1;
  tilt?: number;
  move?: "wriggle" | "jump" | "sit" | "wake";
  ms?: number;
};
export const REACT = "claude:react";
/** At most this many talking at once (null: no limit). Lines over it go unsaid. */
export const QUIET = "claude:quiet";

// While something asks for quiet: who's talking, and where. Anyone with a bubble (Codex too) asks for the
// floor first, so there are never more than a few at once and no two bubbles land on each other.
const NEAR = 320; // px apart, about a bubble's width
let cap: number | null = null;
let floor: { key: string; x: number; until: number }[] = [];
/** May this one, standing at x (page), talk for ms? If so, it has the floor for that long. */
export function room(key: string, x: number, ms: number) {
  if (cap === null) return true;
  const now = performance.now();
  floor = floor.filter((f) => f.until > now && f.key !== key);
  if (floor.length >= cap || floor.some((f) => Math.abs(f.x - x) < NEAR)) return false;
  floor.push({ key, x, until: now + ms });
  return true;
}
type Bug = { key: string; x: number; y: number; ms: number; walking: boolean; facing: 1 | -1; blinking: boolean; face: Face; arms: boolean; wear?: Outfit | null };
type Said = { key: string; line: string; n: number; out: boolean };
// Where each one stood (how far along its heading) and how far through its lines it got, so letting
// them out again, even after a reload, picks up where they left off.
type Left = { at: Record<string, { dx: number; facing: 1 | -1 }>; said: Record<string, number> };
type Nodes = { wrap: HTMLDivElement | null; spin: HTMLSpanElement | null; squash: HTMLSpanElement | null };
export type Perch = { x1: number; x2: number; y: number; name: string };
/** A Claude's own stretch: the line it stands on (y), and how far along it may pace, in page coordinates. */
export type Turf = { y: number; min: number; max: number };

/** The heading a section's Claude lives on, and the stretch of it they pace, in page coordinates. */
function territory(id: string): Turf | null {
  let anchor: Element | null = null;
  let area: Element | null = null;
  if (id === "top") anchor = area = document.querySelector("main header h1");
  else if (id === "press") anchor = area = [...document.querySelectorAll("main header *")].find((x) => x.childElementCount === 0 && x.textContent === "In the press")?.closest("button, a, div") ?? null;
  else if (id === "footer") anchor = area = document.querySelector("footer");
  else {
    anchor = document.getElementById(id);
    area = anchor?.closest("section") ?? null;
  }
  if (!anchor || !area) return null;
  const r = anchor.getBoundingClientRect();
  const box = area.getBoundingClientRect();
  const heading = anchor.tagName.startsWith("H");
  let start = r.left + scrollX + 8;
  if (heading) {
    const range = document.createRange();
    range.selectNodeContents(anchor);
    start = range.getBoundingClientRect().right + scrollX + 12; // just past the heading's words
  }
  // The door beside Awan's name belongs to the name: the intro's Claude paces past it, not in front of it.
  const door = id === "top" ? document.querySelector("[data-door]") : null;
  if (door) start = Math.max(start, door.getBoundingClientRect().right + scrollX + 8);
  // The name is only as wide as its word, so the intro's one walks to the profile links instead.
  const nav = id === "top" ? document.querySelector("main header nav") : null;
  const edge = Math.min((nav ? nav.getBoundingClientRect().left : box.right) + scrollX, innerWidth + scrollX) - SIZE - 8;
  // Never back over the words, unless past them is off the screen.
  const min = Math.min(start, innerWidth + scrollX - SIZE - 8);
  return { y: (heading ? r.bottom : r.top + 6) + scrollY - TALL, min, max: Math.max(min, Math.min(start + 240, edge)) };
}

/** What a thrown Claude can land on: the name, the intro, each heading, the top of each section's content, the footer. */
function perches(): Perch[] {
  const found: Perch[] = [];
  const words = (el: Element) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect();
  };
  const add = (r: DOMRect, name: string) => r.width > 40 && found.push({ x1: r.left + scrollX, x2: r.right + scrollX, y: r.top + scrollY, name });
  const h1 = document.querySelector("main header h1");
  if (h1) add(words(h1), "Awan’s name. Sorry, Awan");
  const intro = document.querySelector("main header p");
  if (intro) add(intro.getBoundingClientRect(), "the intro");
  for (const h of document.querySelectorAll("main section h2")) {
    // Short names: the Spotlight line is an h2 too, and a whole sentence doesn't fit in "Good view from …".
    const label = SPOTS.find((s) => s.id === h.id)?.label;
    add(words(h), label ? `the “${label}” heading` : h.id === "press-heading" ? "the Spotlight line" : "a heading");
    const body = h.closest("section")?.children[1];
    if (body) add(body.getBoundingClientRect(), label ? `“${label}”` : "the press pocket");
  }
  const footer = document.querySelector("footer");
  if (footer) add(footer.getBoundingClientRect(), "the footer");
  return found;
}

/**
 * One Claude per section of Home, pacing its heading and blinking. Every few seconds one you can see
 * says something true about how its section was made, in Claude Code's voice, and now and then about
 * the sharks swimming behind the page. Tap one for something else; pick one up and throw it, and it
 * lands on whatever it falls onto, sits a while, and hops back home.
 */
export default function Engine({
  roster,
  store,
  line,
  tap,
  auto = false,
  turfOf = territory,
  ledges = perches,
  where = (m) => SPOTS.find((s) => s.id === m.spot)?.label ?? "this page",
}: {
  roster: Member[];
  store: string;
  line: (m: Member, n: number) => string;
  tap?: (m: Member) => string | undefined;
  /** Out as soon as it mounts, instead of waiting for the Claude icon. */
  auto?: boolean;
  /** Where each spot's Claude stands and paces. Home's sections by default. */
  turfOf?: (spot: string) => Turf | null;
  /** What a thrown Claude can land on. Home's by default. */
  ledges?: () => Perch[];
  /** What to call a spot, for screen readers. */
  where?: (m: Member) => string;
}) {
  const still = !!useReducedMotion();
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [said, setSaid] = useState<Said[]>([]);
  const [heard, setHeard] = useState("");
  const [leaving, setLeaving] = useState(false);
  const [height, setHeight] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const bugsNow = useRef<Bug[]>([]);
  const saidNow = useRef<Said[]>([]);
  const counts = useRef<Record<string, number>>({});
  const seq = useRef(0);
  const nodes = useRef<Record<string, Nodes>>({});
  const gen = useRef<Record<string, number>>({}); // bumped when a hand takes over, so its plans lapse
  const loops = useRef<Record<string, number>>({});
  const busy = useRef(new Set<string>()); // held, flying or hopping home
  const perched = useRef(new Set<string>()); // sitting where it landed; still tappable
  const held = useRef(new Set<string>()); // picked up, thrown or perched: the visitor's until it's home, so nothing else steers it
  const posts = useRef<Record<string, Post>>({}); // where a lent-out one goes back to after a throw
  const placed = useRef<Record<number, { left: number; below: boolean }>>({}); // where each bubble opened
  const drag = useRef<{ key: string; id: number; x0: number; y0: number; ox: number; oy: number; on: boolean; tilt: number; frame: number; samples: { x: number; y: number; t: number }[] } | null>(null);
  const dragged = useRef(false);
  // The latest props, so the timers and listeners set up once keep reading the current looks.
  const props = useRef({ roster, line, tap, turfOf, ledges, where });
  props.current = { roster, line, tap, turfOf, ledges, where };

  const member = useCallback((key: string) => props.current.roster.find((m) => m.key === key)!, []);
  const turf = useCallback((key: string) => props.current.turfOf(member(key).spot), [member]);
  const later = useCallback((ms: number, f: () => void) => {
    timers.current.push(setTimeout(f, ms));
  }, []);
  const laterFor = useCallback(
    (key: string, ms: number, f: () => void) => {
      const g = gen.current[key] ?? 0;
      later(ms, () => (gen.current[key] ?? 0) === g && f());
    },
    [later],
  );
  const update = useCallback((key: string, patch: Partial<Bug>) => setBugs((bs) => (bugsNow.current = bs.map((b) => (b.key === key ? { ...b, ...patch } : b)))), []);
  const put = useCallback((f: (s: Said[]) => Said[]) => setSaid((s) => (saidNow.current = f(s))), []);
  const talking = useCallback((key: string) => saidNow.current.some((x) => x.key === key && !x.out), []);
  const recall = useCallback((): Left => {
    try {
      return { at: {}, said: {}, ...JSON.parse(sessionStorage.getItem(store) ?? "{}") };
    } catch {
      return { at: {}, said: {} };
    }
  }, [store]);
  /** Standing where a bubble would be seen: clear of the notch, above the dock. */
  const inSight = useCallback((key: string) => {
    const b = bugsNow.current.find((x) => x.key === key);
    if (!b) return false;
    const y = b.y - scrollY;
    return y > 150 && y < innerHeight - 110;
  }, []);

  const next = useCallback(
    (key: string) => {
      const n = counts.current[key] ?? 0;
      counts.current[key] = n + 1;
      return props.current.line(member(key), n);
    },
    [member],
  );

  const hush = useCallback(
    (keys: number[]) => {
      if (!keys.length) return;
      put((s) => s.map((x) => (keys.includes(x.n) ? { ...x, out: true } : x)));
      later(170, () => {
        put((s) => s.filter((x) => !keys.includes(x.n)));
        keys.forEach((n) => delete placed.current[n]);
      });
    },
    [later, put],
  );

  /** Think, stream the line, leave it up long enough to read, then let it go. */
  const speak = useCallback(
    (key: string, text: string) => {
      const words = text.split(/\s+/).length;
      const ms = THINK + words * STREAM + Math.max(HOLD, words * WORD);
      if (!room(key, bugsNow.current.find((b) => b.key === key)?.x ?? 0, ms)) return;
      hush(saidNow.current.filter((x) => x.key === key && !x.out).map((x) => x.n));
      const n = ++seq.current;
      put((s) => [...s, { key, line: text, n, out: false }]);
      later(ms, () => hush([n]));
    },
    [hush, later, put],
  );

  /** Walk somewhere on its heading, then stand a while, then walk again. The one talking stays put. */
  const pace = useCallback(
    (key: string, from: number, speed = SPEED) => {
      if (still || busy.current.has(key)) return;
      if (talking(key)) return void laterFor(key, 1200, () => pace(key, from));
      const t = turf(key);
      if (!t) return;
      const to = t.min + Math.random() * (t.max - t.min);
      const ms = Math.max(500, (Math.abs(to - from) / speed) * 1000);
      update(key, { x: to, y: t.y, ms, walking: true, facing: to < from ? -1 : 1 });
      laterFor(key, ms, () => {
        update(key, { walking: false });
        laterFor(key, 1500 + Math.random() * 3500, () => pace(key, to));
      });
    },
    [still, talking, laterFor, turf, update],
  );

  /** A blink every few seconds, never in step with the others. */
  const blink = useCallback(
    (key: string) => {
      later(2000 + Math.random() * 4000, () => {
        update(key, { blinking: true });
        later(140, () => {
          update(key, { blinking: false });
          blink(key);
        });
      });
    },
    [later, update],
  );

  // ——— Picking up and throwing ———

  /** A squash against what it hit, springing back. */
  const squash = (key: string, k: number, side: "floor" | "left" | "right") => {
    const el = nodes.current[key]?.squash;
    if (!el || still) return;
    const s = Math.min(0.28, k);
    el.style.transformOrigin = side === "floor" ? "50% 100%" : side === "left" ? "0% 50%" : "100% 50%";
    el.animate([{ transform: side === "floor" ? `scale(${1 + s}, ${1 - s})` : `scale(${1 - s}, ${1 + s})` }, { transform: "none" }], {
      duration: 260,
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    });
  };

  /** A ballistic arc that lands on the spot in T seconds: solve for the launch speed, then fly it. */
  const arc = (key: string, x0: number, y0: number, x1: number, y1: number, T: number, then: () => void) => {
    const n = nodes.current[key];
    if (!n?.wrap) return;
    const land = () => {
      n.wrap!.style.transform = `translate3d(${x1}px, ${y1}px, 0)`;
      then();
    };
    if (still) return land();
    const vx = (x1 - x0) / T;
    const vy = (y1 - y0 - 0.5 * GRAVITY * T * T) / T;
    let t0 = performance.now();
    let s = 0;
    const step = (now: number) => {
      s += Math.min(32, now - t0) / 1000;
      t0 = now;
      if (s >= T) {
        squash(key, 0.12, "floor");
        return land();
      }
      n.wrap!.style.transform = `translate3d(${x0 + vx * s}px, ${y0 + vy * s + 0.5 * GRAVITY * s * s}px, 0)`;
      loops.current[key] = requestAnimationFrame(step);
    };
    loops.current[key] = requestAnimationFrame(step);
  };

  /** Back to its own heading in one hop, then on with its day. Lent out, back to its post instead. */
  const hopHome = (key: string, x0: number, y0: number) => {
    busy.current.add(key);
    perched.current.delete(key);
    const post = posts.current[key];
    const t = post ? null : turf(key);
    if (!post && !t) return;
    const x1 = post ? post.x : Math.min(Math.max(x0, t!.min), t!.max);
    const y1 = post ? post.y : t!.y;
    if (!still) update(key, { face: "happy", arms: true, facing: x1 < x0 ? -1 : 1 });
    arc(key, x0, y0, x1, y1, Math.min(1.2, Math.max(0.5, 0.45 + Math.hypot(x1 - x0, y1 - y0) / 2200)), () => {
      held.current.delete(key);
      if (post) {
        // Sent home while it was on its way back: carry on home from here.
        if (posts.current[key] !== post) return hopHome(key, x1, y1);
        // Still lent out: back at its post, facing the way it was, for whoever borrowed it.
        return update(key, { x: x1, y: y1, ms: 0, walking: false, face: "happy", arms: false, ...(post.facing && { facing: post.facing }) });
      }
      update(key, { x: x1, y: y1, ms: 0, face: "open", arms: false, walking: false });
      busy.current.delete(key);
      laterFor(key, 900, () => pace(key, x1));
    });
  };

  /** Lent out (see Direct): whatever it was doing lapses, and it goes where it's told. */
  const directNow = useRef<(d: Direct) => void>(() => {});
  directNow.current = (d) => {
    // The post changes even while it's in the visitor's hands, so a throw lands where it now belongs.
    if (d.home || d.post === null) delete posts.current[d.key];
    else if (d.post) posts.current[d.key] = d.post;
    const n = nodes.current[d.key];
    if (!n?.wrap || !bugsNow.current.some((b) => b.key === d.key) || drag.current?.key === d.key || held.current.has(d.key)) return;
    gen.current[d.key] = (gen.current[d.key] ?? 0) + 1;
    cancelAnimationFrame(loops.current[d.key]);
    // Whatever it was doing, it starts upright.
    if (n.spin) {
      n.spin.style.transform = "";
      n.spin.dataset.rot = "0";
    }
    perched.current.delete(d.key);
    busy.current.add(d.key);
    const r = n.wrap.getBoundingClientRect();
    const x0 = r.left + scrollX;
    const y0 = r.top + scrollY;
    if (d.say) speak(d.key, d.say);
    const look: Partial<Bug> = { ...(d.face && { face: d.face }), ...(d.arms !== undefined && { arms: d.arms }), ...(d.facing && { facing: d.facing }) };
    if (d.home === "hop") return hopHome(d.key, x0, y0);
    if (d.home === "walk") {
      const t = turf(d.key);
      if (!t) return;
      const x1 = Math.min(Math.max(x0, t.min), t.max);
      const ms = still ? 0 : (d.ms ?? Math.min(6000, Math.max(600, (Math.hypot(x1 - x0, t.y - y0) / (d.speed ?? SPEED * 3)) * 1000)));
      update(d.key, { x: x1, y: t.y, ms, walking: ms > 0, facing: x1 < x0 ? -1 : 1, ...look });
      laterFor(d.key, ms, () => {
        update(d.key, { walking: false, ms: 0, face: "open", arms: false });
        busy.current.delete(d.key);
        laterFor(d.key, 900, () => pace(d.key, x1));
      });
      return;
    }
    if (!d.to) return update(d.key, look);
    const to = d.to;
    const facing = d.facing ?? (Math.abs(to.x - x0) < 1 ? undefined : to.x < x0 ? -1 : 1);
    if (d.hop) {
      update(d.key, { x: x0, y: y0, ms: 0, walking: false, ...(facing && { facing }), ...look });
      return arc(d.key, x0, y0, to.x, to.y, d.hop, () => update(d.key, { x: to.x, y: to.y, ms: 0 }));
    }
    const ms = still ? 0 : (d.ms ?? 0);
    update(d.key, { x: to.x, y: to.y, ms, walking: ms > 0, ...(facing && { facing }), ...look });
    if (ms) laterFor(d.key, ms, () => update(d.key, { walking: false }));
  };
  const reactNow = useRef<(r: Reaction) => void>(() => {});
  reactNow.current = (r) => {
    const b = bugsNow.current.find((x) => x.key === r.key);
    const n = nodes.current[r.key];
    if (!b || !n?.squash || held.current.has(r.key)) return;
    if (drag.current?.key === r.key && !drag.current.on) dragged.current = true;
    if (r.say) speak(r.key, r.say);
    const was = { face: b.face, arms: b.arms, wear: b.wear };
    const set: Partial<Bug> = {
      ...(r.face && { face: r.face }),
      ...(r.arms !== undefined && { arms: r.arms }),
      ...(r.wear !== undefined && { wear: r.wear }),
      ...(r.facing && !b.walking && { facing: r.facing }),
    };
    update(r.key, set);
    const sq = n.squash;
    sq.style.transformOrigin = "50% 100%";
    if (r.tilt !== undefined) {
      sq.style.transition = still ? "" : "rotate 240ms cubic-bezier(0.23, 1, 0.32, 1)";
      sq.style.rotate = r.tilt ? `${r.tilt}deg` : "";
    }
    const sat = "translateY(3px) scale(1.05, 0.86)";
    const ease = "cubic-bezier(0.34, 1.56, 0.64, 1)";
    if (r.move === "wake") sq.getAnimations().forEach((a) => a.cancel());
    if (!still && r.move === "wriggle") sq.animate([{ transform: "none" }, { transform: "scale(1.1, 0.88)" }, { transform: "scale(0.96, 1.05)" }, { transform: "none" }], { duration: 520, easing: ease });
    if (!still && r.move === "jump") sq.animate([{ transform: "none" }, { transform: "translateY(-8px)" }, { transform: "none" }], { duration: 380, easing: ease });
    if (!still && r.move === "sit") sq.animate([{ transform: "none" }, { transform: sat }], { duration: 420, easing: ease, fill: "forwards" });
    if (!still && r.move === "wake") sq.animate([{ transform: sat }, { transform: "translateY(-6px) scale(0.96, 1.06)" }, { transform: "none" }], { duration: 360, easing: ease });
    const ms = r.ms ?? 1600;
    if (!ms) return;
    later(ms, () => {
      const now = bugsNow.current.find((x) => x.key === r.key);
      if (!now || held.current.has(r.key)) return;
      update(r.key, {
        ...(set.face && now.face === set.face && { face: r.after ?? was.face }),
        ...(set.arms !== undefined && now.arms === set.arms && { arms: was.arms }),
        ...(set.wear !== undefined && now.wear === set.wear && { wear: was.wear }),
      });
      if (r.tilt) sq.style.rotate = "";
    });
  };

  useEffect(() => {
    const direct = (e: Event) => directNow.current((e as CustomEvent<Direct>).detail);
    const react = (e: Event) => reactNow.current((e as CustomEvent<Reaction>).detail);
    const who = (e: Event) =>
      (e as CustomEvent<Who>).detail.reply(
        bugsNow.current.flatMap((b) => {
          const r = nodes.current[b.key]?.wrap?.getBoundingClientRect();
          return r && drag.current?.key !== b.key && !held.current.has(b.key)
            ? [{ key: b.key, look: member(b.key).look.id, x: r.left + scrollX, y: r.top + scrollY, walking: b.walking, facing: b.facing, lent: busy.current.has(b.key) }]
            : [];
        }),
      );
    // Asked for quiet, it starts from silence: whatever was being said stops.
    const hushed = (e: Event) => {
      cap = (e as CustomEvent<number | null>).detail;
      floor = [];
      if (cap !== null) hush(saidNow.current.filter((x) => !x.out).map((x) => x.n));
    };
    addEventListener(DIRECT, direct);
    addEventListener(REACT, react);
    addEventListener(WHO, who);
    addEventListener(QUIET, hushed);
    return () => {
      removeEventListener(DIRECT, direct);
      removeEventListener(REACT, react);
      removeEventListener(WHO, who);
      removeEventListener(QUIET, hushed);
    };
  }, [member, hush]);

  /** Lands, says how that went, and sits a while if it landed on something, before hopping home. */
  const settle = (key: string, x: number, y: number, hit: number, on: Perch | null) => {
    const n = nodes.current[key];
    if (n?.spin) {
      const r = ((((n.spin.dataset.rot ? +n.spin.dataset.rot : 0) % 360) + 540) % 360) - 180;
      n.spin.style.transform = "";
      n.spin.dataset.rot = "0";
      if (!still && Math.abs(r) > 1) n.spin.animate([{ transform: `rotate(${r}deg)` }, { transform: "none" }], { duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    }
    const dizzy = hit > 1100;
    update(key, { x, y, ms: 0, face: dizzy ? "dizzy" : "happy", arms: false });
    if (dizzy && n?.squash && !still)
      n.squash.animate([{ transform: "rotate(-7deg)" }, { transform: "rotate(7deg)" }], { duration: 380, iterations: Math.round(DIZZY_FOR / 380), direction: "alternate", easing: "ease-in-out" });
    if (dizzy && Math.random() < 0.5 && inSight(key)) laterFor(key, 300, () => speak(key, pick(DIZZY)));
    const wait = dizzy ? DIZZY_FOR : 650;
    // Lent out, it doesn't sit on what it landed on: it's wanted back at its post.
    if (!on || posts.current[key]) return laterFor(key, wait, () => hopHome(key, x, y));
    busy.current.delete(key);
    perched.current.add(key);
    laterFor(key, wait, () => {
      update(key, { face: "happy" });
      if (!inSight(key)) return;
      const byShark = nearestShark(x - scrollX + SIZE / 2, y - scrollY + TALL / 2).d < SHARK_NEAR;
      speak(key, byShark ? SHARKS.landed : pick([`Landed on ${on.name}. Staying a minute.`, `Good view from ${on.name}.`]));
    });
    laterFor(key, wait + SIT, () => hopHome(key, x, y));
  };

  /** Free flight in page coordinates, boxed in by the screen, landing on any ledge it falls onto. */
  const fly = (key: string, x: number, y: number, vx: number, vy: number, rot: number) => {
    const n = nodes.current[key];
    if (!n?.wrap || !n.spin) return;
    if (still) return hopHome(key, x, y);
    const ledges = props.current.ledges();
    update(key, { face: Math.hypot(vx, vy) > 350 ? "squint" : "wide", arms: true });
    let t0 = performance.now();
    let hit = 0;
    const step = (now: number) => {
      const dt = Math.min(32, now - t0) / 1000;
      t0 = now;
      const bottom = y + TALL;
      vy += GRAVITY * dt;
      vx *= Math.max(0, 1 - AIR * dt);
      x += vx * dt;
      y += vy * dt;
      rot += vx * SPIN * dt;
      const left = scrollX;
      const right = scrollX + innerWidth - SIZE;
      if (x < left) {
        x = left;
        squash(key, Math.abs(vx) / 3000, "left");
        vx = -vx * BOUNCE;
      } else if (x > right) {
        x = right;
        squash(key, Math.abs(vx) / 3000, "right");
        vx = -vx * BOUNCE;
      }
      if (y < scrollY) {
        y = scrollY;
        vy = -vy * BOUNCE;
      }
      // The ground under it: a ledge it's falling onto, else the bottom of the screen.
      let ground = scrollY + innerHeight - TALL - 6;
      let ledge: Perch | null = null;
      if (vy >= 0)
        for (const l of ledges) {
          const cx = x + SIZE / 2;
          if (cx > l.x1 && cx < l.x2 && bottom <= l.y + 1 && y + TALL >= l.y && l.y - TALL < ground) {
            ground = l.y - TALL;
            ledge = l;
          }
        }
      let onGround = false;
      if (y >= ground) {
        y = ground;
        if (vy > 140) {
          hit = Math.max(hit, vy);
          squash(key, vy / 3600, "floor");
          vy = -vy * BOUNCE;
          vx *= 0.8;
        } else {
          vy = 0;
          onGround = true;
        }
      }
      n.wrap!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (onGround) {
        vx *= Math.exp(-7 * dt);
        if (Math.abs(vx) < 14) return settle(key, x, y, hit, ledge);
      }
      n.spin!.style.transform = `rotate(${rot}deg)`;
      n.spin!.dataset.rot = String(rot);
      loops.current[key] = requestAnimationFrame(step);
    };
    loops.current[key] = requestAnimationFrame(step);
  };

  const down = (key: string, e: ReactPointerEvent<HTMLButtonElement>) => {
    dragged.current = false;
    if (leaving || (e.pointerType === "mouse" && e.button !== 0) || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { key, id: e.pointerId, x0: e.clientX, y0: e.clientY, ox: 0, oy: 0, on: false, tilt: 0, frame: 0, samples: [] };
  };
  const move = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const n = nodes.current[d.key];
    if (!n?.wrap || !n.spin) return;
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 5) return; // under 5px it's still a tap
      // Picked up: stop whatever it was doing, wherever it is on screen right now.
      const r = n.wrap.getBoundingClientRect();
      gen.current[d.key] = (gen.current[d.key] ?? 0) + 1;
      cancelAnimationFrame(loops.current[d.key]);
      busy.current.add(d.key);
      held.current.add(d.key);
      perched.current.delete(d.key);
      n.squash?.getAnimations().forEach((a) => a.cancel());
      hush(saidNow.current.filter((x) => x.key === d.key && !x.out).map((x) => x.n));
      d.on = true;
      d.ox = d.x0 - r.left;
      d.oy = d.y0 - r.top;
      n.wrap.style.transition = "none";
      n.spin.style.transformOrigin = `${d.ox}px ${d.oy}px`; // it hangs from where it was grabbed
      update(d.key, { x: r.left + scrollX, y: r.top + scrollY, ms: 0, walking: false, face: "wide", arms: true });
      // Dangling: it leans against the way it's being swung, and settles when the hand stops.
      let t0 = performance.now();
      const sway = (now: number) => {
        const dd = drag.current;
        if (!dd || !dd.on) return;
        const dt = Math.min(32, now - t0) / 1000;
        t0 = now;
        const recent = dd.samples.filter((s) => now - s.t < 80);
        const vx = recent.length > 1 ? ((recent.at(-1)!.x - recent[0].x) / Math.max(16, recent.at(-1)!.t - recent[0].t)) * 1000 : 0;
        const want = still ? 0 : Math.max(-35, Math.min(35, -vx * 0.025));
        dd.tilt += (want - dd.tilt) * (1 - Math.exp(-dt * 12));
        n.spin!.style.transform = `rotate(${dd.tilt}deg)`;
        dd.frame = requestAnimationFrame(sway);
      };
      d.frame = requestAnimationFrame(sway);
    }
    d.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (d.samples.length > 8) d.samples.shift();
    n.wrap.style.transform = `translate3d(${e.clientX - d.ox + scrollX}px, ${e.clientY - d.oy + scrollY}px, 0)`;
  };
  const up = (e: ReactPointerEvent<HTMLButtonElement>, cancelled = false) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.on) return;
    dragged.current = true;
    cancelAnimationFrame(d.frame);
    const n = nodes.current[d.key]!;
    // Leaves the hand at the speed it was moving over the last 100ms, capped at 4500px/s.
    const now = performance.now();
    const recent = d.samples.filter((s) => now - s.t < 100);
    let vx = 0;
    let vy = 0;
    if (!cancelled && recent.length > 1) {
      const dt = Math.max(16, recent.at(-1)!.t - recent[0].t) / 1000;
      vx = (recent.at(-1)!.x - recent[0].x) / dt;
      vy = (recent.at(-1)!.y - recent[0].y) / dt;
      const v = Math.hypot(vx, vy);
      if (v > 4500) {
        vx *= 4500 / v;
        vy *= 4500 / v;
      }
    }
    // It was hanging from the grab point; it spins about its middle from here, without moving.
    const a = (d.tilt * Math.PI) / 180;
    const cx = SIZE / 2 - d.ox;
    const cy = TALL / 2 - d.oy;
    const dx = cx - (cx * Math.cos(a) - cy * Math.sin(a));
    const dy = cy - (cx * Math.sin(a) + cy * Math.cos(a));
    const r = n.wrap!.getBoundingClientRect();
    n.spin!.style.transformOrigin = "50% 50%";
    fly(d.key, r.left + scrollX - dx, r.top + scrollY - dy, vx, vy, d.tilt);
  };

  // ——— Out and home ———

  const keep = useCallback(() => {
    if (!bugsNow.current.length) return;
    const left = recall();
    for (const b of bugsNow.current) {
      const t = turf(b.key);
      if (t && !busy.current.has(b.key) && !perched.current.has(b.key)) left.at[b.key] = { dx: b.x - t.min, facing: b.facing };
    }
    left.said = counts.current;
    sessionStorage.setItem(store, JSON.stringify(left));
  }, [recall, store, turf]);

  const home = useCallback(() => {
    keep();
    timers.current.forEach(clearTimeout);
    timers.current = [];
    Object.values(loops.current).forEach(cancelAnimationFrame);
    if (drag.current) cancelAnimationFrame(drag.current.frame);
    drag.current = null;
    busy.current.clear();
    perched.current.clear();
    posts.current = {};
    held.current.clear();
    setOut(false);
    put((s) => s.map((x) => ({ ...x, out: true })));
    setLeaving(true);
    later(still ? 0 : 200, () => {
      bugsNow.current = [];
      setBugs([]);
      put(() => []);
      setLeaving(false);
    });
  }, [still, keep, later, put]);

  useEffect(() => {
    const summon = (e: Event) => {
      if (bugsNow.current.length) return home();
      letOut((e as CustomEvent<{ x: number; y: number } | null>).detail);
    };
    /** Everyone to their spots: where they stood last time, or anywhere along it. `from` is the icon they hop out of. */
    const letOut = (from: { x: number; y: number } | null) => {
      const left = recall();
      counts.current = left.said;
      const keys = props.current.roster.map((m) => m.key).filter((k) => turf(k));
      const out: Bug[] = keys.map((key) => {
        const t = turf(key)!;
        const was = left.at[key];
        const start = was
          ? { x: Math.min(Math.max(t.min + was.dx, t.min), t.max), y: t.y, facing: was.facing }
          : key === "top" && from && !still
            ? { x: from.x, y: from.y - TALL + 4, facing: 1 as const } // the first one hops out of the icon
            : { x: t.min + Math.random() * (t.max - t.min), y: t.y, facing: (Math.random() < 0.5 ? -1 : 1) as 1 | -1 };
        return { key, ...start, ms: 0, walking: false, blinking: false, face: "open", arms: false };
      });
      bugsNow.current = out;
      setBugs(out);
      setOut(true);
      later(60, () => {
        for (const key of keys) {
          const x = out.find((b) => b.key === key)!.x;
          if (key === "top" && from && !left.at.top) pace(key, x, 160);
          else laterFor(key, 1000 + Math.random() * 2500, () => pace(key, x));
          if (!still) blink(key);
        }
      });
    };
    addEventListener(SUMMON, summon);
    // Off Home they're already out: the page has laid out by the next frame.
    const frame = auto ? requestAnimationFrame(() => letOut(null)) : 0;
    return () => {
      removeEventListener(SUMMON, summon);
      cancelAnimationFrame(frame);
    };
  }, [auto, home, pace, blink, still, recall, turf, later, laterFor]);

  const present = bugs.length > 0 && !leaving;
  const standing = useCallback(() => bugsNow.current.filter((b) => !b.walking && !busy.current.has(b.key)), []);

  // Chatter: the intro's one says hello, then every few seconds one you can see says its next line.
  useEffect(() => {
    if (!present) return;
    let tick: ReturnType<typeof setTimeout>;
    const go = () => {
      const speaking = saidNow.current.filter((x) => !x.out).map((x) => x.key);
      if (speaking.length < 2) {
        const pool = standing().filter((b) => !speaking.includes(b.key) && inSight(b.key));
        if (pool.length) {
          const k = pool[Math.floor(Math.random() * pool.length)].key;
          speak(k, sharksOn() && Math.random() < 0.15 ? pick(SHARKS.aside) : next(k));
        }
      }
      tick = setTimeout(go, GAP * (0.3 + Math.random() * 0.4));
    };
    let hello: ReturnType<typeof setTimeout>;
    const greet = () => {
      if (!standing().some((b) => b.key === "top")) return void (hello = setTimeout(greet, 150));
      speak("top", next("top"));
      tick = setTimeout(go, 1800);
    };
    hello = setTimeout(greet, 450);
    return () => {
      clearTimeout(hello);
      clearTimeout(tick);
    };
  }, [present, speak, next, standing, inSight]);

  // Sharks: one swims right past a Claude, or eats a fish beside one, and that Claude turns to look.
  useEffect(() => {
    if (!present) return;
    const meals = watchMeals();
    const told: Record<string, number> = {};
    let last = -SHARK_QUIET;
    const look = setInterval(() => {
      const eaten = meals();
      const now = performance.now();
      const speaking = saidNow.current.filter((x) => !x.out).map((x) => x.key);
      if (now - last < SHARK_QUIET || speaking.length > 1) return;
      let seen: { b: Bug; text: string; x: number } | undefined;
      for (const b of standing()) {
        if (speaking.includes(b.key) || !inSight(b.key) || now - (told[b.key] ?? -SHARK_QUIET_EACH) < SHARK_QUIET_EACH) continue;
        const cx = b.x - scrollX + SIZE / 2;
        const cy = b.y - scrollY + TALL / 2;
        const meal = eaten.find((m) => Math.hypot(m.x - cx, m.y - cy) < SHARK_NEAR * 2);
        if (meal) {
          seen = { b, text: pick(SHARKS.ate), x: meal.x };
          break;
        }
        const shark = nearestShark(cx, cy);
        if (shark.d < SHARK_NEAR) seen ??= { b, text: pick(SHARKS.near), x: shark.x };
      }
      if (!seen) return;
      const { b, text, x } = seen;
      last = told[b.key] = now;
      update(b.key, { face: "wide", facing: x < b.x - scrollX + SIZE / 2 ? -1 : 1 });
      laterFor(b.key, 1100, () => update(b.key, { face: b.face }));
      speak(b.key, text);
    }, 400);
    return () => clearInterval(look);
  }, [present, speak, update, laterFor, standing, inSight]);

  // The layer is as tall as the page, so a Claude low on the page is never clipped.
  useEffect(() => {
    if (!bugs.length) return;
    const read = () => setHeight(document.body.offsetHeight);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(document.body);
    return () => watch.disconnect();
  }, [bugs.length]);
  useEffect(() => {
    const frames = loops.current;
    const pending = timers.current;
    addEventListener("pagehide", keep);
    return () => {
      removeEventListener("pagehide", keep);
      keep();
      pending.forEach(clearTimeout);
      Object.values(frames).forEach(cancelAnimationFrame);
      setOut(false);
    };
  }, [keep]);

  // In the page's root stacking context, so they walk over the sections, not under them.
  const host = bugs.length ? (document.getElementById("main-content")?.closest(".isolate") ?? document.body) : null;
  if (!host || !height) return null;
  const vw = innerWidth;
  const bubbleW = Math.min(300, vw - 80);
  return createPortal(
    <div data-critters="" className="pointer-events-none absolute top-0 left-0 z-30 w-full overflow-clip select-none" style={{ height }}>
      <p aria-live="polite" className="sr-only">
        {heard}
      </p>
      {bugs.map((b) => {
        const m = roster.find((x) => x.key === b.key);
        if (!m) return null;
        const screenX = b.x - scrollX;
        const bubbleLeft = Math.min(Math.max(screenX + 30, 12), vw - bubbleW - 12) - screenX;
        // A tall hat lifts the bubble; near the top of the screen it drops below instead.
        const outfit = b.wear ?? m.look.outfit;
        const lift = reach(outfit) * (SIZE / 16);
        const below = b.y - lift - scrollY < 150;
        const ref = (nodes.current[b.key] ??= { wrap: null, spin: null, squash: null });
        return (
          <div
            key={b.key}
            ref={(el) => void (ref.wrap = el)}
            className="absolute top-0 left-0"
            style={{ transform: `translate3d(${b.x}px, ${b.y}px, 0)`, transition: b.ms ? `transform ${b.ms}ms linear` : "none" }}
          >
            <button
              type="button"
              data-claude={b.key}
              aria-label={`${label(m.look)}, at ${where(m)}. Tap ${tap ? "for another look" : "for something about this page"}, or pick it up and throw it`}
              onPointerDown={(e) => down(b.key, e)}
              onPointerMove={move}
              onPointerUp={(e) => up(e)}
              onPointerCancel={(e) => up(e, true)}
              onClick={() => {
                if (dragged.current) return void (dragged.current = false);
                if (busy.current.has(b.key)) return;
                const text = props.current.tap?.(m) ?? next(b.key);
                speak(b.key, text);
                setHeard(text);
              }}
              style={leaving ? { scale: "0.4", opacity: 0, transition: "scale 180ms cubic-bezier(0.23, 1, 0.32, 1), opacity 180ms ease-out" } : undefined}
              className={`pointer-events-auto relative block cursor-grab touch-none before:absolute before:-inset-x-1 before:-inset-y-2 active:cursor-grabbing ${styles.pop} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`}
            >
              <span ref={(el) => void (ref.spin = el)} className="block">
                <span ref={(el) => void (ref.squash = el)} className="block">
                  {/* A new look pops on */}
                  <span key={b.wear?.name ?? m.look.id} className="block transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.5,0.64,1)] starting:scale-[0.7] motion-reduce:transition-none">
                    <Critter size={SIZE} walking={b.walking} blinking={b.blinking} flip={b.facing < 0} outfit={outfit} face={b.face} arms={b.arms} />
                  </span>
                </span>
              </span>
            </button>
            {said
              .filter((s) => s.key === b.key)
              .map((s) => {
                // Placed when the line starts: scrolling while it talks doesn't flip it.
                const at = (placed.current[s.n] ??= { left: bubbleLeft, below });
                return (
                  <div key={s.n} className="absolute" style={{ left: at.left, width: bubbleW, ...(at.below ? { top: "calc(100% + 6px)" } : { bottom: `calc(100% + ${4 + lift}px)` }) }}>
                    <Bubble line={s.line} out={s.out} origin={`${SIZE / 2 - at.left}px ${at.below ? "0" : "100%"}`} />
                  </div>
                );
              })}
          </div>
        );
      })}
    </div>,
    host,
  );
}
