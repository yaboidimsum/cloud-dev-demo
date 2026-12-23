"use client";

// SwiftUI's easter egg on Home: a swift moves in. It wanders, now and then a Claude tries to catch it
// and it lands on that Claude's head, and only SwiftUI sends it home. Decided in
// plans/swift-bird-decision.md (Resident+).
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { EggButton, logo } from "../egg-button";
import { HOLD, type Hold } from "../hold";
import { SIZE } from "../engine";
import { claudes, direct, inView, react } from "../reactions";
import { anywhere, BH, Bird, BW, head, pick, safe, watcher, watching } from "./bird";

export const SWIFT = "swift:toggle";
const KEEP = "swift-bird-out";

const LINES = {
  spot: [
    "A swift! Awan’s SwiftUI side got out.",
    "Fastest thing on this page. Sorry, sharks.",
    "Swifts can stay up for ten months straight. Awan’s builds, less so.",
    "Hi, bird. I only speak React.",
    "Fast. Must be compiled.",
    "That’s what @State looks like when it changes.",
  ],
  start: ["I’m getting that bird.", "Hold my hat.", "Leave this one to me."],
  miss: ["Almost!", "So close.", "It’s too fast. Must be compiled.", "Come back, I just want to talk about @State."],
  friends: ["Got— oh. It likes me.", "We’re friends now. That counts as catching it."],
  poke: ["You scared it.", "Hey, it was resting."],
};

let out = false;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
function setOut(value: boolean) {
  out = value;
  listeners.forEach((f) => f());
  try {
    if (value) sessionStorage.setItem(KEEP, "1");
    else sessionStorage.removeItem(KEEP);
  } catch {}
}
const useOut = () => useSyncExternalStore(subscribe, () => out, () => false);

/** The intro's SwiftUI, as a toggle: it lets the swift out, and sends it home again. */
export function SwiftToggle({ children }: { children: ReactNode }) {
  const pressed = useOut();
  return (
    <EggButton name="swift" label="SwiftUI. Let a swift fly around the page" pressed={pressed} onClick={() => dispatchEvent(new Event(SWIFT))}>
      {children}
    </EggButton>
  );
}

/** Where it comes out of and goes back into: the middle of the SwiftUI logo. */
function nest() {
  const r = logo("swift");
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: 120 };
}
const find = (key: string) => claudes().find((c) => c.key === key);
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Swift() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = layer.current!;
    const w = watcher();
    let b: Bird | null = null;
    let sitter: Bird | null = null;
    let mode: "wander" | "taunt" | "dodge" | "land" | "perch" | "home" = "wander";
    let who = "";
    let tries = 0;
    let goal = 3;
    let round = 0;
    let inside = false;
    let wp = anywhere();
    let dodge = { x: 0, y: 0 };
    let [wpUntil, until, nextPerch, nextHop, looked] = [0, 0, 0, 0, 0];
    const timers: ReturnType<typeof setTimeout>[] = [];

    // A Claude it borrowed hops home, saying something if there's something to say.
    const release = (say?: string) => {
      if (who) direct({ key: who, home: "hop", ...(say && { say }) });
      who = "";
      round++;
    };
    const takeOff = (now: number, startled = false) => {
      if (!b) return;
      release();
      mode = "wander";
      b.a = -Math.PI / 2 + (Math.random() - 0.5);
      b.v = 160;
      b.burst = startled ? 1.2 : 0.3;
      wp = safe({ x: Math.random() * innerWidth, y: 90 + Math.random() * 120 });
      wpUntil = now + 2500;
      nextPerch = now + 8000 + Math.random() * 7000;
    };
    const poke = () => {
      if (!b || mode === "home") return;
      if (who) release(pick(LINES.poke));
      takeOff(performance.now(), true);
    };
    const letOut = () => {
      setOut(true);
      if (still()) {
        if (sitter) return;
        sitter = new Bird(root, 0, 0, 0);
        sitter.el.style.transition = "opacity 200ms ease";
        sitter.el.style.opacity = "0";
        requestAnimationFrame(() => sitter && (sitter.el.style.opacity = "1"));
        return;
      }
      const now = performance.now();
      if (!b) {
        const n = nest();
        b = new Bird(root, n.x, n.y, -Math.PI / 2, poke);
        inside = false;
      }
      b.scale = 1;
      takeOff(now);
      nextPerch = now + 3500;
    };
    const sendHome = () => {
      setOut(false);
      if (sitter) {
        const s = sitter;
        sitter = null;
        s.el.style.opacity = "0";
        setTimeout(() => s.remove(), 220);
        return;
      }
      release();
      mode = "home";
    };
    const toggle = () => ((still() ? sitter : b && mode !== "home") ? sendHome() : letOut());
    // Held: it lets go of its Claude and hides where it is, then flies on from where it's put back.
    let held = false;
    const onHold = (e: Event) => {
      const d = (e as CustomEvent<Hold>).detail;
      if (d.on) {
        if (!b || mode === "home" || held) return;
        held = true;
        release();
        root.style.visibility = "hidden";
        d.reply("swift", { x: b.x, y: b.y });
      } else if (held) {
        held = false;
        root.style.visibility = "";
        if (!b) return;
        if (d.at?.swift) [b.x, b.y] = [d.at.swift.x, d.at.swift.y];
        takeOff(performance.now());
      }
    };

    const step = (dt: number, now: number) => {
      if (sitter) {
        // Reduced motion: it sits on the SwiftUI word, and goes where the word goes.
        const r = document.querySelector('[data-egg="swift"]')?.getBoundingClientRect();
        if (r) sitter.sit(r.left + r.width * 0.62, r.top - 6, 1);
        sitter.draw();
      }
      if (!b || held) return;
      const c = who ? find(who) : undefined;
      // The Claude it's with got picked up, sent home or scrolled away: it's off.
      if (who && (!c || !inView(c))) takeOff(now, !!c);
      else if (mode === "wander") {
        if (now > wpUntil || b.dist(wp.x, wp.y) < 50) {
          const cs = watching();
          const near = cs.length && Math.random() < 0.45 ? pick(cs) : null;
          wp = safe(near ? { x: near.cx + (Math.random() - 0.5) * 240, y: near.cy - 60 - Math.random() * 90 } : anywhere());
          wpUntil = now + 2200 + Math.random() * 1600;
        }
        b.fly(dt, wp.x, wp.y);
        if (now > nextPerch) {
          const catcher = pick(watching().filter((x) => !x.lent));
          if (catcher) {
            who = catcher.key;
            mode = "taunt";
            tries = 0;
            goal = Math.random() < 0.5 ? 2 : 3;
            nextHop = now + 1400;
            // Lent out where it stands, so it stops pacing and keeps its eyes on the bird.
            direct({ key: who, to: { x: catcher.x, y: catcher.y }, face: "wide", say: pick(LINES.start) });
          } else nextPerch = now + 3000;
        }
      } else if (mode === "taunt" && c) {
        const to = safe({ x: c.cx + Math.sin(now / 650) * 80, y: c.cy - 110 - Math.cos(now / 900) * 24 });
        b.fly(dt, to.x, to.y, { turn: 2, speed: 0.6 });
        if (now > nextHop && !c.walking && b.dist(to.x, to.y) < 90) {
          // A jump along its own line whose top reaches the bird: apex = gravity × T² / 8.
          const h = Math.max(60, Math.min(220, c.cy - b.y + 10));
          const T = Math.max(0.45, Math.min(0.85, Math.sqrt((8 * h) / 2600)));
          const x = Math.max(scrollX + 8, Math.min(scrollX + innerWidth - SIZE - 8, Math.max(c.x - 220, Math.min(c.x + 220, b.x + scrollX - SIZE / 2))));
          direct({ key: c.key, to: { x, y: c.y }, hop: T, face: "wide", arms: true });
          tries++;
          const r = round;
          timers.push(
            // Just before the top of the jump, it's gone.
            setTimeout(() => {
              if (!b || r !== round) return;
              mode = "dodge";
              b.burst = 0.7;
              const side = b.x < innerWidth / 2 ? 1 : -1;
              dodge = safe({ x: b.x + side * (110 + Math.random() * 80), y: b.y - 90 - Math.random() * 60 });
              until = performance.now() + 900;
            }, T * 380),
            setTimeout(() => {
              const k = find(who);
              if (!k || r !== round) return;
              if (tries >= goal) {
                mode = "land";
                until = performance.now() + 5000;
                react({ key: k.key, face: "open", arms: false, ms: 0 });
              } else w.say(k, pick(LINES.miss), { face: "squint", after: "open", arms: false, ms: 1200 });
            }, T * 1000 + 120),
          );
          nextHop = now + T * 1000 + 1100 + Math.random() * 600;
        }
      } else if (mode === "dodge") {
        b.fly(dt, dodge.x, dodge.y, { turn: 2.4, speed: 1.3 });
        if (now > until) mode = "taunt";
      } else if (mode === "land" && c) {
        const h = head(c);
        const d = b.dist(h.x, h.y);
        b.fly(dt, h.x, h.y, { turn: 2.4, speed: Math.max(0.35, Math.min(1, d / 220)) });
        if (d < 12) {
          mode = "perch";
          until = now + 4000 + Math.random() * 3000;
          w.say(c, pick(LINES.friends), { face: "happy", arms: true, ms: 2400 });
        } else if (now > until) takeOff(now);
      } else if (mode === "perch" && c) {
        const h = head(c);
        b.sit(h.x, h.y, c.facing);
        if (now > until) takeOff(now);
      } else if (mode === "home") {
        const n = nest();
        const d = b.dist(n.x, n.y);
        b.fly(dt, n.x, n.y, { turn: 2.5, speed: Math.max(0.5, Math.min(1.2, d / 200)) });
        if (d < 24) b.scale = Math.max(0, b.scale - dt * 7);
        if (b.scale <= 0.05) {
          b.remove();
          b = null;
          return;
        }
      }
      if (!b) return;
      // Never off the screen while it's out: once it has been in view, the edges hold it.
      if (mode !== "home" && !b.sitting) {
        const x = Math.max(BW / 2, Math.min(innerWidth - BW / 2, b.x));
        const y = Math.max(BH / 2, Math.min(innerHeight - BH / 2, b.y));
        if (x === b.x && y === b.y) inside = true;
        else if (inside) [b.x, b.y] = [x, y];
      }
      b.draw();
      if (mode === "wander" && now - looked > 150) {
        looked = now;
        w.look(b, () => pick(LINES.spot));
      }
    };

    let raf = 0;
    let t0 = performance.now();
    const tick = (now: number) => {
      step(Math.min(48, now - t0) / 1000, now);
      t0 = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    addEventListener(SWIFT, toggle);
    addEventListener(HOLD, onHold);
    // Out before a reload: it flies out again once the Claudes are back.
    try {
      if (sessionStorage.getItem(KEEP) === "1") timers.push(setTimeout(letOut, 900));
    } catch {}
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener(SWIFT, toggle);
      removeEventListener(HOLD, onHold);
      timers.forEach(clearTimeout);
      release();
      b?.remove();
      sitter?.remove();
      // Leaving Home isn't sending it home: it stays out for when Home comes back.
      out = false;
      listeners.forEach((f) => f());
    };
  }, []);

  return <div ref={layer} data-swift-layer="" className="pointer-events-none fixed inset-0 z-[31] overflow-hidden [contain:strict]" />;
}
