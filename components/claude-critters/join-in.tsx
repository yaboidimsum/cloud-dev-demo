"use client";

// When the Claudes party on Book a call, Codex and the swift join in, if they're out. Codex sets up its
// laptop at the end of the row, ships the party (confetti), then climbs onto the middle Claude's head;
// the swift lands on Codex's. Another change to the sentence is another burst. When it's over, Codex
// climbs down, says it's reverting the party, and both carry on as before. Decided in
// plans/book-party-decision.md (Roles + Stack's tower).
//
// The real Codex and swift step aside (HOLD) and stand-ins play the party, so neither one's own loop
// has to know about it.
import { useEffect } from "react";
import { PARTY, type Party } from "./cheer";
import { CodexSprite, INK, LAPTOP_SVG, LINGER, pip, TICK, TYPE } from "./codex/codex";
import { room, SIZE, TALL } from "./engine";
import { hold, type Egg, type Point } from "./hold";
import { pageLayer, screenLayer } from "./overlay";
import { claudes, pick, still } from "./reactions";
import { BH, Bird, head } from "./swift/bird";

const DELAY = 300; // ms before Codex runs over
const SAY = 2400; // ms into the party before Codex cheers
const BURST = 14; // confetti bits
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const LINES = {
  yay: ["New client detected.", "Booking found. Celebrating.", "A real user! Shipping joy."],
  more: ["Another change. Re-running the party.", "Hot reload. Still celebrating.", "Diff looks good. More party."],
  aw: ["Reverting the party.", "Rollback. Maybe next time.", "exit 1. Aw."],
};
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const clampX = (x: number) => Math.max(scrollX + 8, Math.min(scrollX + innerWidth - SIZE - 8, x));
const find = (key: string) => claudes().find((c) => c.key === key);
/** Codex says it once it has the floor (no Claude talking right beside it), or lets it go after a while. */
async function talk(k: CodexSprite, line: string, side: "left" | "right", live: () => boolean, wait = 3000) {
  const give = performance.now() + wait;
  while (!room("codex", k.x, line.length * TYPE + LINGER + 400)) {
    if (!live() || performance.now() > give) return;
    await sleep(250);
  }
  await k.say(line, side);
}

type Spot = { key: string; x: number; y: number };
/** Codex's place at the party: past the row's right end, its left end, or in front of it. Page coordinates. */
function end(here: Spot[]) {
  const top = Math.max(...here.map((h) => h.y));
  const left = Math.min(...here.map((h) => h.x));
  const right = Math.max(...here.map((h) => h.x)) + SIZE;
  if (right + 12 + SIZE < scrollX + innerWidth - 8) return { x: right + 12, y: top, facing: -1 as const, side: "right" as const, room: 1 as const };
  if (left - 12 - SIZE > scrollX + 8) return { x: left - 12 - SIZE, y: top, facing: 1 as const, side: "left" as const, room: -1 as const };
  return { x: clampX((left + right) / 2 - SIZE / 2), y: top + 44, facing: 1 as const, side: "right" as const, room: 0 as const };
}
/** Tick, plus and cross pixels bursting up from a point. Page coordinates. */
function confetti(layer: HTMLElement, x: number, y: number, n: number) {
  const inks = [INK.G, INK.A, INK.W, "#d97757"];
  const shapes = [TICK, [".r..", "rrr.", ".r..", "...."], ["r..r", ".rr.", ".rr.", "r..r"]];
  for (let i = 0; i < n; i++) {
    const el = document.createElement("div");
    el.innerHTML = pip(pick(shapes), pick(inks));
    el.style.cssText = `position:absolute;left:${x - 6}px;top:${y - 6}px`;
    layer.append(el);
    const dx = (Math.random() - 0.5) * 220;
    const up = 70 + Math.random() * 110;
    const spin = (Math.random() - 0.5) * 540;
    const a = still()
      ? el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 1200, delay: i * 18, fill: "both" })
      : el.animate(
          [
            { translate: "0 0", rotate: "0deg", opacity: 1 },
            { translate: `${dx * 0.6}px ${-up}px`, rotate: `${spin * 0.5}deg`, opacity: 1, offset: 0.45, easing: "ease-in" },
            { translate: `${dx}px ${-up + 120}px`, rotate: `${spin}deg`, opacity: 0 },
          ],
          { duration: 1300 + Math.random() * 500, easing: EASE, delay: i * 18, fill: "both" },
        );
    a.finished.then(() => el.remove(), () => el.remove());
  }
}

export default function JoinIn() {
  useEffect(() => {
    let run: {
      gen: number;
      page: HTMLElement;
      screen: HTMLElement;
      k: CodexSprite | null;
      b: Bird | null;
      here: Spot[];
      spot: ReturnType<typeof end>;
      lap: { x: number; y: number } | null; // where the laptop's confetti comes from
      ride: string; // the Claude Codex stands on
      flap: number; // until when the swift is up off its seat
      since: number;
      done: boolean;
    } | null = null;
    let gen = 0;
    let raf = 0;
    let last = performance.now();

    /** Where Codex stands on a Claude's head, following its hops. Page coordinates. */
    const seat = (key: string) => {
      const c = find(key);
      return c ? { x: c.cx + scrollX - SIZE / 2, y: c.cy + scrollY - TALL / 2 - TALL + 7 } : null;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(48, now - last) / 1000;
      last = now;
      const r = run;
      if (!r) return;
      const { k, b } = r;
      // Codex rides along on its Claude, hops and all. Knocked off (the Claude thrown), it climbs down to its spot.
      if (k && r.ride && !k.move && !r.done) {
        const p = seat(r.ride);
        if (p && Math.abs(p.x - k.x) < 70 && Math.abs(p.y - k.y) < 90) [k.x, k.y] = [p.x, p.y];
        else {
          r.ride = "";
          k.to(r.spot.x, r.spot.y).then(() => run === r && ((k.facing = r.spot.facing), (k.up = !r.done)));
        }
      }
      k?.frame(now);
      if (!b) return;
      // The swift: on top of Codex while it rides, on the middle Claude with no Codex, circling the crowd until then.
      let aim: { x: number; y: number; sit?: boolean; facing?: 1 | -1 } | null = null;
      if (r.done) aim = { x: b.x < innerWidth / 2 ? innerWidth * 0.75 : innerWidth * 0.25, y: 110 };
      else if (now < r.flap && k) aim = { x: k.cx, y: k.cy - 110 };
      else if (k && r.ride && !k.move) aim = { x: k.cx, y: k.cy - TALL / 2 - BH / 2 + 8, sit: true, facing: 1 };
      else if (!k && r.here.length) {
        const c = find(r.here[Math.floor(r.here.length / 2)].key);
        if (c) aim = { ...head(c), sit: true, facing: c.facing };
      }
      if (!aim) {
        const mid = r.here.reduce((s, h) => s + h.x, 0) / Math.max(1, r.here.length) + SIZE / 2 - scrollX;
        const top = (r.here[0]?.y ?? scrollY + 200) - scrollY - 70;
        aim = { x: mid + Math.sin(now / 600) * 70, y: top + Math.sin(now / 300) * 12 };
      }
      if (aim.sit && b.dist(aim.x, aim.y) < 14) b.sit(aim.x, aim.y, aim.facing ?? b.flip);
      else {
        const d = b.dist(aim.x, aim.y);
        b.fly(dt, aim.x, aim.y, { turn: 2.6, speed: r.done ? 0.8 : aim.sit ? Math.max(0.35, Math.min(1, d / 220)) : 0.8 });
      }
      b.draw();
    };

    /** Codex's part: to the end of the row, ship the party at the laptop, then up onto the middle Claude. */
    const play = async (r: NonNullable<typeof run>) => {
      const k = r.k!;
      const live = () => run === r && !r.done;
      await sleep(DELAY);
      if (!live()) return;
      k.face = "prompt";
      await k.to(r.spot.x, r.spot.y);
      if (!live()) return;
      // With room at the end of the row, a laptop on its outer side; with none, it ships from where it stands.
      let from = { x: k.x + SIZE / 2, y: k.y + 6 };
      if (r.spot.room) {
        const x = k.x + SIZE / 2 + r.spot.room * (SIZE / 2 + 24);
        const lap = document.createElement("div");
        lap.innerHTML = LAPTOP_SVG;
        lap.style.cssText = `position:absolute;left:${x - 21}px;top:${k.y + TALL - 21}px`;
        r.page.append(lap);
        lap.animate([{ opacity: 0, translate: still() ? "0 0" : "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 220, easing: EASE });
        k.facing = r.spot.room;
        from = { x, y: k.y + TALL - 18 };
      }
      r.lap = from;
      k.face = "code";
      await talk(k, "$ ship --party", r.spot.side, live, 1500);
      if (!live()) return;
      k.face = "ok";
      k.up = true;
      confetti(r.page, from.x, from.y, BURST);
      // Everyone who's coming has arrived: up onto the middle one's head.
      await sleep(Math.max(500, r.since - performance.now()));
      const mid = r.here[Math.floor(r.here.length / 2)];
      const p = mid && seat(mid.key);
      if (!live() || !p) return;
      k.up = false;
      await k.to(p.x, p.y);
      if (!live()) return;
      r.ride = mid.key;
      k.facing = 1;
      k.up = true;
      const wait = r.since + SAY - performance.now();
      if (wait > 0) await sleep(wait);
      if (live()) talk(k, pick(LINES.yay), "right", live);
    };

    const start = (here: Spot[], arrive: number) => {
      if (run || !here.length) return;
      const at: Partial<Record<Egg, Point>> = {};
      hold({ on: true, reply: (egg, p) => (at[egg] = p) });
      if (!at.codex && !at.swift) return;
      const page = pageLayer();
      const screen = screenLayer();
      run = {
        gen: ++gen,
        page,
        screen,
        k: at.codex ? new CodexSprite(page, at.codex.x, at.codex.y) : null,
        b: at.swift ? new Bird(screen, at.swift.x, at.swift.y, -Math.PI / 2) : null,
        here,
        spot: end(here),
        lap: null,
        ride: "",
        flap: 0,
        since: performance.now() + arrive,
        done: false,
      };
      if (run.k) play(run);
    };

    const more = () => {
      const r = run;
      if (!r || r.done) return;
      if (r.lap) confetti(r.page, r.lap.x, r.lap.y, Math.round(BURST * 0.6));
      if (r.k) talk(r.k, pick(LINES.more), r.ride ? "right" : r.spot.side, () => run === r && !r.done, 1500);
      r.flap = performance.now() + 700;
    };

    /** Codex climbs down and calls it off, the swift heads off, then the real ones carry on from there. */
    const stop = async () => {
      const r = run;
      if (!r || r.done) return;
      r.done = true;
      const k = r.k;
      if (k) {
        k.hush();
        k.up = false;
        if (r.ride) {
          r.ride = "";
          await k.to(r.spot.x, r.spot.y);
          k.facing = r.spot.facing;
        }
        k.face = "fail";
        for (const el of r.page.children) if (el !== k.el) (el as HTMLElement).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 900, fill: "forwards" });
        await talk(k, pick(LINES.aw), r.spot.side, () => run === r, 2500);
        k.face = "prompt";
      } else await sleep(1600);
      if (run !== r) return;
      finish(r);
    };
    const finish = (r: NonNullable<typeof run>) => {
      run = null;
      hold({ on: false, at: { ...(r.k && { codex: { x: r.k.x, y: r.k.y } }), ...(r.b && { swift: { x: r.b.x, y: r.b.y } }) } });
      r.k?.remove();
      r.b?.remove();
      r.page.remove();
      r.screen.remove();
    };

    const onParty = (e: Event) => {
      const d = (e as CustomEvent<Party>).detail;
      if (d.phase === "start") start(d.here, d.arrive);
      else if (d.phase === "more") more();
      else stop();
    };
    addEventListener(PARTY, onParty);
    raf = requestAnimationFrame(tick);
    return () => {
      removeEventListener(PARTY, onParty);
      cancelAnimationFrame(raf);
      if (run) finish(run);
    };
  }, []);
  return null;
}
