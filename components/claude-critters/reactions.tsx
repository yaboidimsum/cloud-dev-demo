"use client";

// Small things the Claudes notice, on every page they're out on: being petted, what you hover, you
// coming back, you going quiet, Kumo thinking, the lights going off, the email being copied, each
// other, and being thrown into the dock or the notch. Decided in plans/claude-critters-decision.md
// ("Small reactions"). They react through the engine's REACT, which never lends a Claude out.
import { useEffect } from "react";
import { CLOSED, COPIED } from "@/components/contact-sheet";
import { PHASE } from "@/components/notch/guide";
import { DIRECT, REACT, SIZE, TALL, WHO, type Direct, type Reaction, type Who } from "./engine";
import { OUTFITS, PAINT } from "./outfits";

const PET = { rubs: 3, hold: 500 };
const LOOK = { reach: 260, linger: 900 };
const AWAY = 35_000;
const IDLE = 50_000;
const TILT = 12;
const CAP = 8000;
const FIVE = 100;
const BUMP = 10;

const LINES = {
  pet: ["…okay, one more.", "Mm. Right there.", "I’m not Kumo. Keep going anyway."],
  look: ["Ooh, that one.", "Good pick."],
  back: ["Oh, you’re back.", "There you are.", "Welcome back. I kept your spot."],
  idle: ["Mm… still here?", "*yawn*"],
  kumo: ["Kumo knows. It reads along.", "Told you it reads the page."],
  dark: ["Lights out.", "Night mode. Finally."],
  light: ["Morning!", "Too bright. Too bright."],
  copy: ["Copied? Go on, say hi.", "Awan answers, I promise."],
  five: ["Up top!", "Nice."],
  dock: ["Ooh. That’ll leave a mark.", "The dock’s fine. Probably."],
  notch: ["Sorry, Kumo!"],
};
export const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const react = (r: Reaction) => dispatchEvent(new CustomEvent(REACT, { detail: r }));
export const direct = (d: Direct) => dispatchEvent(new CustomEvent(DIRECT, { detail: d }));

export type C = Parameters<Who["reply"]>[0][number] & { cx: number; cy: number };
/** Everyone out right now, with their middles on screen. Ones in a hand aren't listed. */
export function claudes(): C[] {
  let out: Parameters<Who["reply"]>[0] = [];
  dispatchEvent(new CustomEvent<Who>(WHO, { detail: { reply: (o) => (out = o) } }));
  return out.map((c) => ({ ...c, cx: c.x - scrollX + SIZE / 2, cy: c.y - scrollY + TALL / 2 }));
}
export const inView = (c: C) => c.cy > 130 && c.cy < innerHeight - 130;
const standing = () => claudes().filter((c) => !c.walking && inView(c));
export const nearest = (cs: C[], x = innerWidth / 2, y = innerHeight / 2) => [...cs].sort((a, b) => Math.hypot(a.cx - x, a.cy - y) - Math.hypot(b.cx - x, b.cy - y))[0];
const toward = (c: C, x: number): 1 | -1 => (x < c.cx ? -1 : 1);

// ——— Sprites, drawn here on the Claudes' own grid, 3px a pixel ———

const SPRITES = {
  heart: [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."],
  z: ["bbbbb", "...b.", "..b..", ".b...", "bbbbb"],
  spark: ["..y..", "..y..", "yy.yy", "..y..", "..y.."],
  ask: [".kkk.", "k...k", "...k.", "..k..", ".....", "..k.."],
  bang: ["k", "k", "k", ".", "k"],
  flash: ["y...y", ".y.y.", "..w..", ".y.y.", "y...y"],
};
const svg = (rows: string[]) => {
  const w = Math.max(...rows.map((r) => r.length));
  const cells = rows.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === "." ? [] : [`<rect x="${x}" y="${y}" width="1" height="1" fill="${PAINT[ch]}"/>`])));
  return `<svg width="${w * 3}" height="${rows.length * 3}" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" style="display:block">${cells.join("")}</svg>`;
};
function layer() {
  let l = document.getElementById("claude-sprites");
  if (!l) {
    l = document.createElement("div");
    l.id = "claude-sprites";
    l.setAttribute("aria-hidden", "true");
    l.className = "pointer-events-none absolute top-0 left-0 z-[31] select-none [--clawd-ink:#2b2833] dark:[--clawd-ink:#6a6578]";
    (document.getElementById("main-content")?.closest(".isolate") ?? document.body).appendChild(l);
  }
  return l;
}
/** A sprite rising from above a Claude's head, `dx` off its middle. */
export function rise(kind: keyof typeof SPRITES, c: C | { cx: number; cy: number }, dx = 0, delay = 0, up = 22) {
  const el = document.createElement("div");
  el.style.cssText = `position:absolute;left:${c.cx + scrollX - 9 + dx}px;top:${c.cy + scrollY - TALL / 2 - 22}px;opacity:0`;
  el.innerHTML = svg(SPRITES[kind]);
  layer().appendChild(el);
  el.animate(
    still()
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }]
      : [
          { opacity: 0, transform: "translateY(4px) scale(0.9)" },
          { opacity: 1, transform: "translateY(-4px) scale(1)", offset: 0.25 },
          { opacity: 0, transform: `translateY(${-up}px) scale(1)` },
        ],
    { duration: 950, delay, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "both" },
  ).onfinish = () => el.remove();
}

// ——— The reactions ———

function petted(c: C) {
  react({ key: c.key, face: "happy", move: "wriggle", say: pick(LINES.pet) });
  [-12, 0, 12].forEach((dx, i) => rise("heart", c, dx, i * 160, 26));
}

export default function Reactions() {
  // Petting: three back-and-forth rubs with the mouse, or a finger held still on one.
  useEffect(() => {
    let rub = { key: "", dir: 0, turns: 0, x: 0, t: 0 };
    let hold: ReturnType<typeof setTimeout> | undefined;
    const keyOf = (t: EventTarget | null) => (t as Element | null)?.closest?.("[data-claude]")?.getAttribute("data-claude") ?? "";
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.buttons) return;
      const key = keyOf(e.target);
      if (!key) return void (rub.key = "");
      const now = performance.now();
      if (key !== rub.key || now - rub.t > 1200) rub = { key, dir: 0, turns: 0, x: e.clientX, t: now };
      const dx = e.clientX - rub.x;
      if (Math.abs(dx) < 6) return;
      if (rub.dir && Math.sign(dx) !== rub.dir) {
        rub.turns++;
        rub.t = now;
      }
      rub.dir = Math.sign(dx);
      rub.x = e.clientX;
      if (rub.turns < PET.rubs) return;
      rub.turns = -6; // a moment before it counts again
      const c = claudes().find((x) => x.key === key);
      if (c) petted(c);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const key = keyOf(e.target);
      // Which one, now: once it's in a hand the engine stops listing it.
      const c = key && claudes().find((x) => x.key === key);
      if (!c) return;
      const x0 = e.clientX;
      const y0 = e.clientY;
      const off = (m: PointerEvent) => Math.hypot(m.clientX - x0, m.clientY - y0) > 5 && stop();
      const stop = () => {
        clearTimeout(hold);
        removeEventListener("pointermove", off, true);
        removeEventListener("pointerup", stop, true);
        removeEventListener("pointercancel", stop, true);
      };
      addEventListener("pointermove", off, true);
      addEventListener("pointerup", stop, true);
      addEventListener("pointercancel", stop, true);
      hold = setTimeout(() => {
        stop();
        petted(c);
      }, PET.hold);
    };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, true);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down, true);
      clearTimeout(hold);
    };
  }, []);

  // What you hover (mouse only): Claudes standing near it turn to face it, then turn back.
  useEffect(() => {
    let turned: { key: string; facing: 1 | -1 }[] = [];
    let back: ReturnType<typeof setTimeout> | undefined;
    let n = 0;
    const undo = () => {
      turned.forEach((t) => react({ key: t.key, facing: t.facing, ms: 0 }));
      turned = [];
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = (e.target as Element).closest?.("a, button, [role=button], summary");
      if (!t || t.hasAttribute("data-claude")) return;
      const r = t.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      clearTimeout(back);
      undo();
      const near = standing().filter((c) => Math.hypot(c.cx - x, c.cy - y) < LOOK.reach && toward(c, x) !== c.facing);
      for (const c of near) {
        turned.push({ key: c.key, facing: c.facing });
        react({ key: c.key, facing: toward(c, x), ms: 0 });
      }
      if (!near[0]) return;
      if (Math.random() < 0.25) rise("ask", near[0], 6, 0, 12);
      if (++n % 6 === 0) react({ key: near[0].key, say: pick(LINES.look) });
    };
    const out = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clearTimeout(back);
      back = setTimeout(undo, LOOK.linger);
    };
    addEventListener("pointerover", over);
    addEventListener("pointerout", out);
    return () => {
      removeEventListener("pointerover", over);
      removeEventListener("pointerout", out);
      clearTimeout(back);
    };
  }, []);

  // Back in the tab after a while away: the one nearest the middle jumps and says so. Once a visit.
  useEffect(() => {
    let gone = 0;
    const seen = () => {
      if (document.hidden) return void (gone = performance.now());
      if (!gone || performance.now() - gone < AWAY || sessionStorage.getItem("claude-welcomed")) return;
      setTimeout(() => {
        const c = nearest(standing());
        if (!c) return;
        sessionStorage.setItem("claude-welcomed", "1");
        react({ key: c.key, face: "happy", arms: true, move: "jump", say: pick(LINES.back), ms: 2200 });
        rise("bang", c, 7);
      }, 400);
    };
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, []);

  // Quiet for a while: the one nearest the middle sits down and dozes. Anything at all, and it's up.
  useEffect(() => {
    let last = performance.now();
    let sat: { key: string; zz: ReturnType<typeof setInterval> } | null = null;
    const up = () => {
      last = performance.now();
      if (!sat) return;
      clearInterval(sat.zz);
      const key = sat.key;
      react({ key, face: "wide", after: "open", move: "wake", ms: 600 });
      setTimeout(() => direct({ key, home: "walk", ms: 0 }), 500);
      sat = null;
    };
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "wheel", "touchstart"] as const;
    events.forEach((ev) => addEventListener(ev, up, { passive: true }));
    const id = setInterval(() => {
      if (sat || document.hidden || performance.now() - last < IDLE) return;
      // Lent out while it sits, so it doesn't wander off asleep; never one that's already lent out.
      const c = nearest(standing().filter((x) => !x.lent));
      if (!c) return;
      direct({ key: c.key, face: "shut", say: pick(LINES.idle) });
      react({ key: c.key, move: "sit", ms: 0 });
      const puff = () => {
        const now = claudes().find((x) => x.key === c.key);
        if (now) rise("z", now, 10, 0, 30);
      };
      puff();
      sat = { key: c.key, zz: setInterval(puff, 1500) };
    }, 1000);
    return () => {
      events.forEach((ev) => removeEventListener(ev, up));
      clearInterval(id);
      if (sat) clearInterval(sat.zz);
    };
  }, []);

  // Kumo thinking: everyone in view looks up at the notch. When it answers, one says something.
  useEffect(() => {
    let looking: string[] = [];
    const phase = (e: Event) => {
      const p = (e as CustomEvent<string>).detail;
      if (p === "thinking") {
        const cs = standing();
        looking = cs.map((c) => c.key);
        cs.forEach((c, i) => {
          const f = toward(c, innerWidth / 2);
          react({ key: c.key, facing: f, tilt: f * -TILT, ms: 0 });
          if (i < 3) rise("ask", c, 6, i * 90, 12);
        });
      } else if (looking.length) {
        looking.forEach((key) => react({ key, tilt: 0, ms: 0 }));
        if (p === "answer") react({ key: looking[0], say: pick(LINES.kumo) });
        looking = [];
      }
    };
    addEventListener(PHASE, phase);
    return () => removeEventListener(PHASE, phase);
  }, []);

  // The lights: a slow blink down the line, and the one nearest the middle puts its nightcap on.
  useEffect(() => {
    let dark = document.documentElement.classList.contains("dark");
    const watch = new MutationObserver(() => {
      const now = document.documentElement.classList.contains("dark");
      if (now === dark) return;
      dark = now;
      const cs = standing();
      const lead = nearest(cs);
      cs.forEach((c, i) =>
        setTimeout(() => react({ key: c.key, face: dark ? "shut" : "wide", say: c === lead ? pick(dark ? LINES.dark : LINES.light) : undefined, ms: dark ? 900 : 700 }), i * 120),
      );
      if (!dark || !lead) return;
      react({ key: lead.key, wear: OUTFITS.footer, ms: CAP });
      [0, 500, 1000].forEach((d) => rise("z", lead, 12, d, 30));
    });
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);

  // The email copied: once the sheet's closed, the one nearest the middle is pleased.
  useEffect(() => {
    let copied = false;
    const copy = () => (copied = true);
    const closed = () => {
      if (!copied) return;
      copied = false;
      setTimeout(() => {
        const c = nearest(standing());
        if (!c) return;
        react({ key: c.key, face: "happy", arms: true, say: pick(LINES.copy), ms: 2600 });
        [-6, 6].forEach((dx, i) => rise("heart", c, dx, i * 200, 24));
      }, 250);
    };
    addEventListener(COPIED, copy);
    addEventListener(CLOSED, closed);
    return () => {
      removeEventListener(COPIED, copy);
      removeEventListener(CLOSED, closed);
    };
  }, []);

  // Two standing close and level: a high-five. Not the same two again for a while.
  useEffect(() => {
    const cool = new Map<string, number>();
    const id = setInterval(() => {
      const cs = standing();
      for (const a of cs)
        for (const b of cs) {
          if (a.key >= b.key || Math.abs(a.cy - b.cy) > 30 || Math.hypot(a.cx - b.cx, a.cy - b.cy) > FIVE) continue;
          const pair = `${a.key}+${b.key}`;
          if ((cool.get(pair) ?? 0) > performance.now()) continue;
          cool.set(pair, performance.now() + 25_000);
          react({ key: a.key, facing: toward(a, b.cx), face: "happy", arms: true, move: "jump", say: pick(LINES.five), ms: 1100 });
          react({ key: b.key, facing: toward(b, a.cx), face: "happy", arms: true, move: "jump", ms: 1100 });
          rise("spark", { cx: (a.cx + b.cx) / 2, cy: Math.min(a.cy, b.cy) + 4 }, 0, 120, 14);
          return;
        }
    }, 300);
    return () => clearInterval(id);
  }, []);

  // Thrown into the dock or the notch: only the one just let go of, while it's flying.
  useEffect(() => {
    let frame = 0;
    const cool = { dock: 0, notch: 0 };
    const hit = (what: "dock" | "notch", el: Element, c: DOMRect) => {
      const now = performance.now();
      if (cool[what] > now) return;
      cool[what] = now + 1500;
      const x = c.left + c.width / 2;
      if (what === "dock") {
        const icon = [...el.querySelectorAll<HTMLElement>("a, button")].sort((p, q) => Math.abs(p.getBoundingClientRect().left + 20 - x) - Math.abs(q.getBoundingClientRect().left + 20 - x))[0];
        icon?.animate(still() ? [{ opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }] : [{ translate: "0 0" }, { translate: `0 ${-BUMP}px` }, { translate: "0 0" }], { duration: 420, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
      } else {
        el.animate(still() ? [{ opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }] : [{ rotate: "0deg" }, { rotate: `${BUMP * 0.4}deg` }, { rotate: `${-BUMP * 0.3}deg` }, { rotate: `${BUMP * 0.15}deg` }, { rotate: "0deg" }], { duration: 520, easing: "ease-out" });
      }
      rise("spark", { cx: x, cy: what === "dock" ? c.bottom - 6 : c.top + 30 }, 0, 0, 10);
      const other = standing()[0];
      if (other) react({ key: other.key, face: "wide", say: pick(LINES[what]), ms: 2600 });
    };
    const up = (e: PointerEvent) => {
      const b = (e.target as Element).closest?.("[data-claude]");
      if (!b) return;
      cancelAnimationFrame(frame);
      const until = performance.now() + 3200;
      let last = b.getBoundingClientRect();
      const step = () => {
        if (performance.now() > until || !b.isConnected) return;
        const c = b.getBoundingClientRect();
        const flying = Math.hypot(c.left - last.left, c.top - last.top) > 3;
        last = c;
        for (const [what, el] of [["dock", document.querySelector("[data-dock] nav")], ["notch", document.querySelector("[data-notch-shape]")]] as const) {
          const r = el?.getBoundingClientRect();
          if (flying && r && c.right > r.left && c.left < r.right && c.bottom > r.top && c.top < r.bottom) hit(what, el!, c);
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    addEventListener("pointerup", up, true);
    return () => {
      removeEventListener("pointerup", up, true);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
