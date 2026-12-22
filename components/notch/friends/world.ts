"use client";

// Kumo's friends: made-up visitors who wander the site, said so in the notch, with a switch to turn
// them off. One world per tab, kept across page changes. Nothing is sent anywhere.
import { useSyncExternalStore } from "react";
import type { IndexEntry } from "@/lib/search-index";

export type Doing = "scanning" | "reading" | "away";
export type Friend = {
  id: number;
  name: string;
  color: string;
  path: string;
  doing: Doing;
  /** Where the cursor is, in page coordinates, and how long it takes to get there. */
  x: number;
  y: number;
  ms: number;
  ease: string;
  /** What it's looking at, on this page. */
  at: Element | null;
  next: number;
  lines: number;
  /** What they're in the middle of: skimming down the page, or deciding on a link. */
  plan?: "skim" | "consider";
  going?: string;
  ends: number;
  /** Set when they leave: kept a moment so they can fade out. Real time, not world time. */
  leaving?: number;
};
export type Kind = "join" | "leave" | "move" | "here";
export type Note = { id: number; kind: Kind; name: string; color: string; fid: number; text: string; to?: string; path: string; at: number; when: number };
export type World = { on: boolean; friends: Friend[]; notes: Note[]; mood: Mood; v: number };

const NAMES = ["Mochi", "Tofu", "Boba", "Nori", "Miso", "Biscuit", "Pepper", "Sesame", "Udon", "Kiwi", "Dumpling", "Pudding"];
// Mid-tone and saturated, so a cursor holds up on a white page and a black one, with white text on it.
const COLORS = ["oklch(0.6 0.2 25)", "oklch(0.62 0.15 60)", "oklch(0.6 0.15 110)", "oklch(0.58 0.15 150)", "oklch(0.58 0.12 190)", "oklch(0.58 0.15 230)", "oklch(0.56 0.2 290)", "oklch(0.6 0.2 340)"];

// ——— The day's rhythm, in the visitor's own time ———
// Fewer during working hours, more in the evening and at weekends, few at night. Each hour keeps
// between `min` and `max` around: who arrives is random, who leaves is how long they stayed.
export type Mood = "quiet" | "busy" | "night" | "between";
function rhythm() {
  const d = new Date();
  const h = d.getHours();
  const weekend = d.getDay() === 0 || d.getDay() === 6;
  if (h < 7) return { mood: "night" as Mood, every: 120_000, min: 1, max: 3, stay: [60_000, 180_000] };
  if (!weekend && h >= 9 && h < 17) return { mood: "quiet" as Mood, every: 60_000, min: 2, max: 5, stay: [90_000, 300_000] };
  if (weekend || h >= 19) return { mood: "busy" as Mood, every: 35_000, min: 4, max: 8, stay: [120_000, 420_000] };
  return { mood: "between" as Mood, every: 40_000, min: 3, max: 6, stay: [90_000, 300_000] };
}

const KEY = "kumo-friends";
const MOVE = "cubic-bezier(0.3, 0.7, 0.2, 1)";
const DRIFT = "cubic-bezier(0.45, 0.05, 0.55, 0.95)";

let world: World = { on: false, friends: [], notes: [], mood: "quiet", v: 0 };
const OFF: World = world;
const listeners = new Set<() => void>();
const emit = (next: Partial<World>) => {
  world = { ...world, ...next, v: world.v + 1 };
  listeners.forEach((l) => l());
  save();
};

// ——— The record: who's around carries on across reloads and switching off ———
const RECORD = "kumo-friends-record";
let saved = 0;
function save() {
  const t = performance.now();
  if (t - saved < 1500 || typeof localStorage === "undefined") return;
  saved = t;
  const friends = world.friends.filter((f) => !f.leaving).map((f) => ({ ...f, at: null }));
  localStorage.setItem(RECORD, JSON.stringify({ at: Date.now(), now, nextArrival, ids, friends }));
}
/** Picks the world up where it was left. Time kept passing: visits that ran out in between are over. */
function restore() {
  try {
    const r = JSON.parse(localStorage.getItem(RECORD) ?? "null") as { at: number; now: number; nextArrival: number; ids: number; friends: Friend[] } | null;
    if (!r?.friends?.length) return false;
    const away = Math.max(0, Date.now() - r.at);
    // Gone for longer than any visit lasts: nobody from then is still here.
    if (away > 10 * 60_000) return false;
    now = r.now + away;
    nextArrival = r.nextArrival;
    ids = r.ids;
    const friends = r.friends.filter((f) => f.ends > now).map((f) => ({ ...f, at: null, leaving: undefined, next: now + rand(300, 1200) }));
    if (!friends.length) return false;
    world = { ...world, friends };
    return true;
  } catch {
    return false;
  }
}
export const useWorld = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => world,
    () => OFF,
  );

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

// ——— World time: stops while the tab is hidden ———
let now = 0;
let last = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let pages: { path: string; title: string; w: number }[] = [];
let here = () => "/";
let nextArrival = 0;
let ids = 0;

export function title(path: string) {
  return pages.find((p) => p.path === path)?.title ?? (path === "/" ? "Home" : path.split("/").pop()!);
}

function choosePage() {
  // A quarter of arrivals land where you are, so you meet them.
  if (Math.random() < 0.25) return here();
  const total = pages.reduce((s, p) => s + p.w, 0);
  let r = Math.random() * total;
  for (const p of pages) if ((r -= p.w) < 0) return p.path;
  return "/";
}

const note = (f: Friend, kind: Kind, text: string, to?: string): Note => ({ id: ++ids, kind, name: f.name, color: f.color, fid: f.id, text, to, path: f.path, at: now, when: Date.now() });

// ——— Reading this page ———

const main = () => document.querySelector("main");
const docRect = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
};
const visible = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.width > 20 && r.height > 8 && !el.closest("[data-notch], nav, footer, [aria-hidden=true]");
};
function near(selector: string, y: number, below = false) {
  const els = [...(main()?.querySelectorAll(selector) ?? [])].filter(visible);
  if (!els.length) return null;
  const scored = els
    .map((el) => ({ el, d: docRect(el).y - y }))
    .filter((e) => !below || e.d > -20)
    .sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
  // Mostly what's close, sometimes a jump further away, the way people scroll.
  const pool = scored.slice(0, Math.random() < 0.8 ? 5 : 14);
  return pool.length ? pick(pool).el : null;
}
const SEEN = "main h1, main h2, main h3, main img, main a, main li, main article, main figure";
const TEXT = "main p, main li, main blockquote, main dd";
const LINKS = "main a[href^='/']:not([href='/']), main article, main li:has(a)";
/** Something on your screen right now: what you'll see them do. */
function inView(selector: string) {
  const els = [...(main()?.querySelectorAll(selector) ?? [])].filter((el) => {
    if (!visible(el)) return false;
    const r = el.getBoundingClientRect();
    return r.bottom > 80 && r.top < innerHeight - 120;
  });
  return els.length ? pick(els) : null;
}
/** The next few things further down, in order, as when scrolling. */
function downFrom(y: number) {
  const els = [...(main()?.querySelectorAll(SEEN) ?? [])].filter(visible).map((el) => ({ el, d: docRect(el).y - y })).filter((e) => e.d > 60 && e.d < 900).sort((a, b) => a.d - b.d);
  return els.length ? pick(els.slice(0, 3)).el : null;
}
/** Something passed earlier, further up. */
function upFrom(y: number) {
  const els = [...(main()?.querySelectorAll(SEEN) ?? [])].filter(visible).filter((el) => docRect(el).y < y - 200);
  return els.length ? pick(els.slice(-8)) : null;
}

/** Fitts-ish: further and smaller takes longer. */
const travel = (f: Friend, x: number, y: number) => Math.min(1300, 260 + 150 * Math.log2(1 + Math.hypot(x - f.x, y - f.y) / 40));

/** Two friends never sit on the same spot, and nobody stands at the page's very edge. */
let crowd: Friend[] | null = null; // the positions being worked on, when they're newer than the world's
function spread(f: Friend) {
  const others = (crowd ?? world.friends).filter((o) => o.id !== f.id && o.path === f.path && !o.leaving);
  for (let i = 0; i < 6; i++) {
    if (!others.some((o) => Math.abs(o.x - f.x) < 56 && Math.abs(o.y - f.y) < 36)) break;
    f.x += 64;
    f.y += 12;
  }
  f.x = Math.min(Math.max(f.x, 8), document.body.offsetWidth - 48);
  f.y = Math.min(Math.max(f.y, 8), document.body.offsetHeight - 64);
}

function moveTo(f: Friend, el: Element, mode: "scan" | "read") {
  const r = docRect(el);
  const x = mode === "read" ? r.x + rand(0, Math.min(60, r.w * 0.2)) : r.x + rand(0.15, 0.7) * Math.min(r.w, 520);
  const y = mode === "read" ? r.y + rand(4, Math.min(14, r.h - 4)) : r.y + rand(0.25, 0.75) * Math.min(r.h, 160);
  f.ms = travel(f, x, y);
  f.ease = MOVE;
  f.x = x;
  f.y = y;
  f.at = el;
  spread(f);
}

function beat(f: Friend, notes: Note[]) {
  if (f.leaving) return;
  const mine = f.path === here();
  if (f.going) {
    const from = f.path;
    f.path = f.going;
    f.going = undefined;
    f.at = null;
    // Only what touches your page: wandering between pages you're not on isn't news.
    if (from !== here() && f.path === here()) notes.push(note(f, "here", `${f.name} came to this page`));
    placeOnArrival(f);
    f.next = now + rand(600, 1400);
    return;
  }
  if (f.doing === "away") {
    f.doing = "scanning";
    f.next = now + rand(400, 900);
    return;
  }
  // Mid-line: keep reading along it, then down to the next.
  if (f.doing === "reading" && f.lines > 0 && mine && f.at) {
    f.lines--;
    const r = docRect(f.at);
    // Reading: small steps along the line, then back to the start of the next one.
    const along = f.x + rand(30, 90);
    if (along < r.x + Math.min(r.w, 620) - 20) {
      f.x = along;
      f.y += rand(-2, 2);
      f.ms = rand(450, 900);
    } else {
      f.x = r.x + rand(0, 30);
      f.y = Math.min(f.y + rand(22, 30), r.y + r.h - 6);
      f.ms = rand(350, 600);
    }
    f.ease = DRIFT;
    f.lines += Math.random() < 0.3 ? 1 : 0; // a line is several steps
    f.next = now + f.ms + rand(150, 900);
    return;
  }
  // Skimming: hop down the page a few things at a time.
  if (f.plan === "skim" && f.lines > 0 && mine) {
    f.lines--;
    const el = downFrom(f.y);
    if (el) moveTo(f, el, "scan");
    else f.lines = 0;
    f.next = now + f.ms + rand(300, 800);
    if (!f.lines) f.plan = undefined;
    return;
  }
  // Considering a link: having hovered it a while, sometimes they open it.
  if (f.plan === "consider" && mine && f.at) {
    f.plan = undefined;
    const href = (f.at.closest("a") ?? f.at.querySelector("a"))?.getAttribute("href")?.split("#")[0];
    if (href?.startsWith("/") && href !== here() && Math.random() < 0.35) {
      f.going = href;
      f.next = now + rand(150, 400);
      notes.push(note(f, "move", `${f.name} went to ${title(href)}`, title(href)));
      return;
    }
  }
  f.plan = undefined;
  const roll = Math.random();
  if (roll < 0.06) {
    f.doing = "away";
    f.next = now + rand(20_000, 50_000);
    return;
  }
  if (roll < 0.14 || !mine) {
    // Off to another page. Away from yours they wander more, so they turn up here too.
    if (!mine && roll > 0.2) {
      f.next = now + rand(2000, 6000);
      return;
    }
    const link = mine ? near("a[href^='/']:not([href='/'])", f.y) : null;
    const href = link?.getAttribute("href")?.split("#")[0];
    if (link && href && href !== here()) {
      moveTo(f, link, "scan");
      f.going = href;
      f.next = now + f.ms + rand(700, 1100);
      // Said as they head for the link, while they're still here to say it.
      notes.push(note(f, "move", `${f.name} went to ${title(href)}`, title(href)));
    } else {
      f.going = choosePage();
      f.next = now + rand(800, 2000);
    }
    f.doing = "scanning";
    return;
  }
  f.doing = "scanning";
  if (roll < 0.42) {
    // Reading, mostly something on your screen.
    f.doing = "reading";
    f.lines = Math.floor(rand(3, 9));
    const el = (Math.random() < 0.65 ? inView(TEXT) : null) ?? near(TEXT, f.y, true);
    if (el) moveTo(f, el, "read");
    f.next = now + f.ms + rand(300, 900);
    return;
  }
  if (roll < 0.62) {
    f.plan = "skim";
    f.lines = Math.floor(rand(3, 7));
    const el = downFrom(f.y) ?? inView(SEEN);
    if (el) moveTo(f, el, "scan");
    f.next = now + f.ms + rand(300, 800);
    return;
  }
  if (roll < 0.76) {
    // Hovering a link or a card, deciding.
    const el = inView(LINKS) ?? near(LINKS, f.y);
    if (el) {
      moveTo(f, el, "scan");
      f.plan = "consider";
    }
    f.next = now + f.ms + rand(900, 2000);
    return;
  }
  if (roll < 0.84) {
    // Back up to something they passed.
    const el = upFrom(f.y) ?? inView(SEEN);
    if (el) moveTo(f, el, "scan");
    f.next = now + f.ms + rand(400, 1200);
    return;
  }
  if (Math.random() < 0.35) {
    // A fidget: a short move nearby, the way a hand shifts while its owner thinks.
    f.x += rand(-60, 60);
    f.y += rand(-30, 30);
    f.ms = rand(220, 420);
    f.ease = MOVE;
    f.at = null;
    spread(f);
  } else {
    // A glance at something on screen.
    const el = inView(SEEN) ?? near(SEEN, f.y);
    if (el) moveTo(f, el, "scan");
  }
  f.next = now + f.ms + rand(250, 1000);
}

function placeOnArrival(f: Friend) {
  f.x = rand(80, Math.max(120, innerWidth - 120)) + scrollX;
  f.y = scrollY + rand(innerHeight * 0.2, innerHeight * 0.7);
  f.ms = 0;
  if (f.path === here()) {
    const el = near("main h1, main h2, main p", f.y);
    if (el) {
      const r = docRect(el);
      f.x = r.x + rand(10, 80);
      f.y = r.y + 8;
      f.at = el;
    }
  }
  spread(f);
}

function arrive(first = false): Friend | null {
  const taken = new Set(world.friends.map((f) => f.name));
  const free = NAMES.filter((n) => !taken.has(n));
  if (!free.length) return null;
  const name = pick(free);
  const f: Friend = {
    id: ++ids,
    name,
    color: COLORS[ids % COLORS.length],
    path: first && world.friends.length === 0 ? here() : choosePage(),
    doing: "scanning",
    x: 0,
    y: 0,
    ms: 0,
    ease: MOVE,
    at: null,
    next: now + rand(500, 1500),
    lines: 0,
    ends: now + rand(rhythm().stay[0], rhythm().stay[1]),
  };
  placeOnArrival(f);
  return f;
}

function tick() {
  const t = performance.now();
  const step = t - last;
  last = t;
  if (document.hidden) return;
  now += step;
  const r = rhythm();
  const notes = [...world.notes].filter((n) => now - n.at < 120_000).slice(-30);
  let friends = world.friends.map((f) => ({ ...f }));
  crowd = friends;
  let changed = r.mood !== world.mood;
  for (const f of friends) {
    if (f.leaving) continue;
    if (now >= f.ends) {
      notes.push(note(f, "leave", `${f.name} left`));
      f.leaving = t;
      changed = true;
    } else if (now >= f.next) {
      beat(f, notes);
      changed = true;
    }
  }
  const before = friends.length;
  friends = friends.filter((f) => !f.leaving || t - f.leaving < 1600);
  changed ||= friends.length !== before;
  const staying = friends.filter((f) => !f.leaving).length;
  // Below the hour's floor, someone turns up soon.
  if (staying < r.min && nextArrival - now > 8000) nextArrival = now + rand(2000, 8000);
  if (now >= nextArrival && staying < r.max) {
    const f = arrive();
    if (!f) {
      crowd = null;
      return emit({ friends, notes, mood: r.mood });
    }
    friends.push(f);
    notes.push(note(f, "join", `${f.name} joined${f.path === here() ? "" : `, on ${title(f.path)}`}`));
    // Arrivals come at random around the hour's pace.
    nextArrival = now + Math.min(r.every * 2.5, Math.max(r.every * 0.3, -Math.log(1 - Math.random()) * r.every));
    changed = true;
  }
  crowd = null;
  if (changed) emit({ friends, notes, mood: r.mood });
}

export function start(entries: IndexEntry[], path: () => string) {
  here = path;
  pages = [
    { path: "/", title: "Home", w: 4 },
    ...entries.filter((e) => e.group === "Pages").map((e) => ({ path: e.href, title: e.title, w: e.href === "/projects" ? 3 : 1 })),
    ...entries.filter((e) => e.group !== "Pages").map((e) => ({ path: e.href, title: e.title.split(/[:!(]/)[0].trim(), w: e.group === "Projects" ? 0.3 : 0.15 })),
  ];
  const on = localStorage.getItem(KEY) !== "off";
  if (timer) return;
  last = performance.now();
  if (!restore()) begin();
  emit({ on });
  // The world keeps going while they're switched off; off only hides them.
  timer = setInterval(tick, 200);
}

function begin() {
  if (world.friends.length) return;
  const r = rhythm();
  const n = Math.floor(rand(r.min, Math.min(r.max, r.min + 2) + 1));
  const friends: Friend[] = [];
  for (let i = 0; i < n; i++) {
    const f = arrive(i === 0);
    if (!f) break;
    world = { ...world, friends: [...world.friends, f] };
    friends.push(f);
  }
  nextArrival = now + rand(r.every * 0.2, r.every * 0.6);
  emit({ friends, mood: r.mood, notes: [] });
}

/** Off hides them, and on shows whoever is around now: the same friends, carrying on. */
export function setOn(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  emit({ on });
  if (on) {
    begin();
    arrivedAt();
  }
}

/** You moved to another page: the friends already on it get somewhere to stand. */
export function arrivedAt() {
  // One at a time, each placed clear of the ones already placed.
  const friends = world.friends.map((f) => ({ ...f }));
  crowd = friends;
  for (const g of friends) {
    if (g.path !== here() || g.leaving) continue;
    g.at = null;
    g.next = now + rand(300, 900);
    placeOnArrival(g);
  }
  crowd = null;
  emit({ friends });
}
