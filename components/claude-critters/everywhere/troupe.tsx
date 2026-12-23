"use client";

// The Claudes off Home: up to four on every page, dressed for it, run by Home's own engine so they
// pace, talk and can be thrown the same way. The nearest one goes to whatever Kumo lights up.
// Decided in plans/claude-critters-decision.md ("Everywhere").
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { IndexEntry } from "@/lib/search-index";
import { STREAM, THINK } from "../bubble";
import Engine, { DIRECT, WHO, type Direct, type Member, type Turf, type Who } from "../engine";
import { SPOTS } from "../lines";
import { comment, labelOf, themeOf } from "./looks";
import { ledges, perches, spotOn, useGuided, whenSeen } from "./page";
import { PageTouches } from "./pages";

const direct = (d: Direct) => dispatchEvent(new CustomEvent(DIRECT, { detail: d }));
/** Where everyone is right now, in page coordinates. The engine answers on the spot. */
function who() {
  let out: Parameters<Who["reply"]>[0] = [];
  dispatchEvent(new CustomEvent<Who>(WHO, { detail: { reply: (r) => (out = r) } }));
  return out;
}
/** On screen, clear of the notch and the dock. */
const inView = (y: number) => y - scrollY > 110 && y - scrollY < innerHeight - 110;
/** How long the engine keeps a line up. */
const holdFor = (line: string) => {
  const words = line.split(/\s+/).length;
  return THINK + words * STREAM + Math.max(4000, words * 220);
};

/** On Home the Claudes are Home's own: when Kumo lights up a section, that section's Claude speaks up. */
function useHomeFollow(path: string) {
  const { targets, n } = useGuided();
  useEffect(() => {
    if (path !== "/" || !targets.length) return;
    const t = targets[0];
    const key = t.matches("header") ? "top" : t.querySelector("h2[id]")?.id;
    const spot = SPOTS.find((s) => s.id === key);
    if (!key || !spot) return;
    direct({ key, arms: true, say: `That’s mine, ${spot.label}. ${spot.lines[n % spot.lines.length]}` });
    const back = setTimeout(() => direct({ key, home: "walk" }), 7000);
    return () => {
      clearTimeout(back);
      direct({ key, home: "walk" });
    };
  }, [path, targets, n]);
}

/**
 * Off Home: when Kumo lights places up, the nearest Claude on screen hops onto the first one the
 * visitor can see and says so. Afterwards it goes back without jumping at the visitor: if neither it
 * nor its heading is on screen it's simply there; otherwise it waits for the page to be still and for
 * its line to finish, then hops.
 */
function useFollow(on: boolean, turfOf: (spot: string) => Turf | null) {
  const { targets, n } = useGuided();
  const posted = useRef<string | null>(null);
  const scrolled = useRef(0);
  const quiet = useRef(new Map<string, number>());
  const returns = useRef(new Set<ReturnType<typeof setInterval>>());
  useEffect(() => {
    const scroll = () => (scrolled.current = performance.now());
    addEventListener("scroll", scroll, { passive: true });
    const all = returns.current;
    return () => {
      removeEventListener("scroll", scroll);
      all.forEach(clearInterval);
    };
  }, []);

  const goHome = useCallback(
    (key: string) => {
      const id = setInterval(() => {
        const done = () => {
          clearInterval(id);
          returns.current.delete(id);
        };
        const b = who().find((x) => x.key === key);
        if (!b || posted.current === key) return done();
        const t = turfOf(key);
        if (!inView(b.y) && !(t && inView(t.y))) {
          direct({ key, home: "walk", ms: 0 });
          return done();
        }
        const now = performance.now();
        if (now - scrolled.current < 700 || now < (quiet.current.get(key) ?? 0)) return;
        direct({ key, home: "hop" });
        done();
      }, 250);
      returns.current.add(id);
    },
    [turfOf],
  );

  useEffect(() => {
    if (!on) return void (posted.current = null);
    const was = posted.current;
    if (!targets.length) {
      posted.current = null;
      if (was) goHome(was);
      return;
    }
    // Once the visitor can see a spot, so they see who goes there.
    return whenSeen(targets, (t) => {
      const spot = spotOn(t);
      const all = who();
      if (!spot || !all.length) return;
      const pool = all.some((b) => inView(b.y)) ? all.filter((b) => inView(b.y)) : all;
      const near = pool.sort((a, b) => Math.hypot(a.x - spot.min, a.y - spot.y) - Math.hypot(b.x - spot.min, b.y - spot.y))[0];
      const to = { x: spot.min, y: spot.y };
      const say = comment(t, targets.length, n);
      posted.current = near.key;
      if (was && was !== near.key) goHome(was);
      // The engine's own hop, and its post: thrown from the spot, it comes back to the spot.
      const hop = Math.min(1.2, Math.max(0.5, 0.45 + Math.hypot(to.x - near.x, to.y - near.y) / 2200));
      direct({ key: near.key, to, hop, arms: true, say, post: { ...to, facing: -1 } });
      quiet.current.set(near.key, performance.now() + holdFor(say));
    });
  }, [on, targets, n, goHome]);
}

/** Up to four Claudes on the page: one on its title, the rest spread down its headings and cards. */
export function Troupe({ path, entries }: { path: string; entries: IndexEntry[] }) {
  const theme = useMemo(() => themeOf(path, entries), [path, entries]);
  const off = path !== "/";
  const [spots, setSpots] = useState<{ path: string; els: Element[] }>({ path: "", els: [] });
  useHomeFollow(path);

  // A new page needs a moment to lay out before anyone stands on it.
  useEffect(() => {
    if (!off) return;
    const t = setTimeout(() => {
      const all = perches();
      if (!all.length) return;
      const rest = all.slice(1);
      const picks = [...new Set([all[0], ...[1, 2, 3].map((k) => rest[Math.floor((k * rest.length) / 4)]).filter(Boolean)])].slice(0, 4);
      setSpots({ path, els: picks.map((p) => p.el) });
    }, 350);
    return () => clearTimeout(t);
  }, [off, path]);

  const els = useMemo(() => (spots.path === path ? spots.els : []), [spots, path]);
  // The title's Claude is "top", like Home's intro one, so it says hello first.
  const roster = useMemo<Member[]>(
    () =>
      els.map((_, i) => {
        const key = i ? `p${i}` : "top";
        return { key, spot: key, look: { id: `${path}#${i}`, home: key, outfit: theme.fits[i % theme.fits.length], line: theme.lines[i % theme.lines.length] } };
      }),
    [els, theme, path],
  );
  const index = (key: string) => (key === "top" ? 0 : Number(key.slice(1)));
  const turfOf = useCallback(
    (spot: string): Turf | null => {
      const el = els[spot === "top" ? 0 : Number(spot.slice(1))];
      const p = el?.isConnected ? spotOn(el) : null;
      return p && { y: p.y, min: p.min, max: p.max };
    },
    [els],
  );
  useFollow(off && roster.length > 0, turfOf);

  // A list that changes under them (a filter, a search): one whose row has gone hops onto a row
  // that's still there, or onto the title's line when there's none. Ones still on their row stay.
  const moved = useRef<string[]>([]);
  useEffect(() => {
    if ((path !== "/projects" && path !== "/resources") || !els.length) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const shown = (el: Element) => el.isConnected && el.getBoundingClientRect().height > 0;
    const reseat = () => {
      const all = perches();
      if (!all.length) return;
      const title = all[0].el;
      const rows = all.slice(1).map((p) => p.el);
      const next = [...els];
      const taken = new Set(next.filter((el, i) => i > 0 && el !== title && shown(el)));
      const keys: string[] = [];
      for (let i = 1; i < next.length; i++) {
        if (next[i] !== title && shown(next[i])) continue;
        const free = rows.filter((r) => !taken.has(r));
        const to = free.length ? free[Math.min(free.length - 1, Math.floor((free.length * (i - 1)) / Math.max(1, next.length - 1)))] : title;
        if (to === next[i]) continue;
        next[i] = to;
        taken.add(to);
        keys.push(`p${i}`);
      }
      if (!keys.length) return;
      moved.current = keys;
      setSpots({ path, els: next });
    };
    const watch = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(reseat, 150);
    });
    watch.observe(document.querySelector("main")!, { subtree: true, childList: true });
    return () => {
      watch.disconnect();
      clearTimeout(t);
    };
  }, [els, path]);
  // Once the engine knows their new spots, over they hop.
  useEffect(() => {
    for (const key of moved.current) direct({ key, home: "hop" });
    moved.current = [];
  }, [els]);

  if (!off || !roster.length) return null;
  return (
    <>
      <PageTouches path={path} />
      <Engine
      key={path}
      roster={roster}
      store={`claude-critters:${path}`}
      auto
      turfOf={turfOf}
      ledges={ledges}
      where={(m) => labelOf(els[index(m.spot)] ?? document.body)}
      line={(m, n) => theme.lines[(n + index(m.key)) % theme.lines.length]}
      />
    </>
  );
}
