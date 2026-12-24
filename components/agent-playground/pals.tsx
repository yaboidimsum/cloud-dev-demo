"use client";

// Codex and the swift, on top of the house. Codex lives with the Claudes (./house.ts) and goes home now and
// then: up a ladder at the top of the games room to the attic under the main gable, a lit window you can look
// into (./attic.tsx). The swift from Home rides on heads; every so often it flies out to fetch the post, drops
// a letter in the mailbox, then flies in at a window to whoever it likes next.
import { useEffect, useMemo, useRef, useState } from "react";
import { reach } from "@/components/claude-critters/outfits";
import { AtticRoom, ATTIC_WALL, atticStatus, codexAt, GLOW, PANE } from "./attic";
import { CodexArt, pick, sleep, useLines } from "./codex";
import { plan, swatch } from "./cozy";
import { frames, headOn, Swift, type P, type Way } from "./flight";
import { upstairs, type Room } from "./house";
import type { Pals, Scene } from "./street";

/** Seconds the swift stays on one head; the chance its rider says something; seconds between posts. */
const STAY = 18;
const REMARK = 0.35;
const POST_EVERY = 93;

const LAND = ["There’s a bird on my hat.", "Don’t move. It likes me.", "Hi, bird.", "Is it compiled?", "A swift. Ship it."];
const LAND_CODEX = ["A bird. On my title bar.", "Swift on deck.", "It’s nesting on my tab bar."];
const POKE = ["You scared it.", "Hey, it was resting."];
const POST = { everyday: ["Post. It’s all newsletters.", "A letter for… Kumo?", "The swift brought the post."], christmas: ["Post’s here. It’s all cards.", "A card. From Santa, or Awan.", "The swift brought a card!"] };
const ROOF = ["Post for the attic.", "A letter. Probably a bug report."];
const HEARD = ["Was that the post?", "Mailbox! Someone get it."];

/** Codex's attic and the swift, laid over the street: behind the front wall, in front of it, and a place to look into. */
export function usePals(s: Scene): Pals {
  const { said, say } = useLines();
  const inside = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const now = useRef(s);
  now.current = s;
  const speak = useRef(say);
  speak.current = say;
  const [riding, setRiding] = useState<string | null>(null);
  const ready = s.W > 0;
  const { L, u, house, xmas, bx } = s;
  const P = useMemo(() => (ready ? plan(house, L) : null), [ready, house, L]);
  const trim = xmas ? `color-mix(in oklch, ${swatch(house)[1]} 60%, oklch(0.2 0.04 265))` : swatch(house)[1];

  // The attic window, as Annex has it: over the round one in the gable, as big as the gable allows.
  const win = useMemo(() => {
    if (!P) return null;
    const m = P.main;
    const gt = m.top + m.th + 2 * u;
    const cy = Math.round((gt + (P.eave - gt) * 0.5) / u) * u;
    const h = 13 * u;
    const room = 2 * ((cy - h / 2 - m.top - m.th) / m.s) - 4 * u;
    const w = Math.max(12 * u, Math.min(18 * u, Math.floor(room / (2 * u)) * 2 * u));
    return { x: m.cx - w / 2, y: cy - h / 2, w, h };
  }, [P, u]);

  // ——— The swift: on heads, and on the post round ———
  useEffect(() => {
    if (!ready || !inside.current || !front.current) return;
    const In = inside.current;
    const Out = front.current;
    const S = () => now.current;
    const building = In.closest("[data-building]");
    const lift = (key: string) => {
      const a = S().agents.find((x) => x.key === key);
      return !a || key === "codex" ? 0 : reach(a.look.outfit);
    };
    const head = (key: string) => () => headOn(building, key, S().u, lift(key));
    // Anyone downstairs who's sitting still: Codex in its attic has no head to sit on.
    const free = (not: string) => S().agents.filter((a) => !a.walking && a.key !== not && !upstairs(a));
    /** The middle of a room's front window: where it goes out and comes in. */
    const window_ = (room: Room): P => {
      const { L: l, F } = S();
      if (room === "terrace") return { x: F.terrace.x + F.terrace.w / 2, y: l.feet(3) - 22 * l.u };
      const w = F.win(room);
      return { x: w.x + w.w / 2, y: w.y + w.h / 2 };
    };
    const box = (): P => {
      const { L: l, u: k, xmas: x } = S();
      return { x: l.W - 16 * k + 3.5 * k, y: l.bottom + 6 * k - (x ? 15 : 14) * k - 4 * k, facing: -1 };
    };
    const off = (): P => ({ x: -S().bx - 40, y: 20 + Math.random() * 30 });
    const letter = () => {
      const env = document.createElement("div");
      env.style.cssText = "position:absolute;left:20px;top:29px;width:12px;height:8px;background:oklch(0.97 0.01 90);box-shadow:inset 0 0 0 1px oklch(0.72 0.03 80)";
      sw.b.el.append(env);
      return env;
    };
    const fly = (path: Way[], to: () => P | null) => new Promise<void>((r) => sw.go(path, to, r, S().still));

    let carrier = "";
    let until = 0;
    let errand = false;
    let postAt = performance.now() + POST_EVERY * 1000 * (0.5 + Math.random() * 0.4);
    let stopped = false;
    const land = (key: string) => {
      carrier = key;
      setRiding(key);
      until = performance.now() + STAY * 1000 * (0.7 + Math.random() * 0.6);
      if (Math.random() < REMARK) speak.current(key, pick(key === "codex" ? LAND_CODEX : LAND));
    };
    /** In at a window to someone's head, from wherever it is; out of the carrier's window first if it's inside. */
    const to = (scared = false, from: Room | null = null) => {
      const all = free(carrier);
      if (!all.length) return void (until = performance.now() + 3000);
      const same = all.filter((a) => a.room === from);
      const next = same.length && Math.random() < 0.45 ? pick(same) : pick(all);
      carrier = "";
      setRiding(null);
      const path: Way[] = [];
      if (!from || next.room !== from) {
        const b = window_(next.room);
        const a = from ? window_(from) : { x: sw.b.x, y: sw.b.y };
        if (from) path.push({ ...a, layer: Out });
        path.push({ x: (a.x + b.x) / 2 + (Math.random() - 0.5) * 80, y: Math.min(a.y, b.y) - 30 - Math.random() * 50, layer: Out }, { ...b, layer: In });
      }
      if (scared) sw.b.burst = 0.6;
      sw.go(path, head(next.key), () => land(next.key), S().still);
    };
    const hop = (scared = false) => to(scared, S().agents.find((a) => a.key === carrier)?.room ?? null);
    /** Out of the window, off the street to the left, back with a letter for the mailbox. */
    const post = async () => {
      errand = true;
      const from = S().agents.find((a) => a.key === carrier)?.room ?? "lobby";
      carrier = "";
      setRiding(null);
      const a = window_(from);
      const o = off();
      await fly([{ ...a, layer: Out }, { x: (a.x + o.x) / 2, y: Math.min(a.y, 40) - 20, layer: Out }], () => o);
      if (stopped) return;
      sw.b.el.style.opacity = "0";
      await sleep(1600);
      if (stopped) return;
      sw.b.el.style.opacity = "1";
      const env = letter();
      const b = box();
      await fly([{ x: (o.x + b.x) / 2, y: 24 }, { x: b.x - 50, y: b.y - 40 }], box);
      if (stopped) return;
      await sleep(700);
      env.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 14px", opacity: 0 }], { duration: S().still ? 1 : 380, easing: "ease-in", fill: "forwards" }).finished.then(() => env.remove());
      const lobby = free("").filter((x) => x.room === "lobby");
      const home = S().agents.find((x) => x.key === "codex");
      const awake = free("").filter((x) => !x.asleep);
      if (lobby.length) speak.current(pick(lobby).key, pick(POST[S().E.id]));
      else if (home && upstairs(home) && !home.walking && !home.asleep) speak.current("codex", pick(ROOF));
      else if (awake.length) speak.current(pick(awake).key, pick(HEARD));
      await sleep(1200);
      if (stopped) return;
      postAt = performance.now() + POST_EVERY * 1000 * (0.8 + Math.random() * 0.4);
      errand = false;
      to();
    };
    const poke = () => {
      if (errand) return;
      if (carrier && carrier !== "codex") speak.current(carrier, pick(POKE));
      hop(true);
    };
    const sw = new Swift(In, 0, 0, S().u, poke);
    sw.lost = () => (errand ? undefined : hop());
    const first = pick(free(""));
    if (first) {
      const p = head(first.key)();
      if (p) [sw.b.x, sw.b.y] = [p.x, p.y];
      sw.sitOn(head(first.key));
      carrier = first.key;
      setRiding(first.key);
      until = performance.now() + STAY * 1000 * Math.random();
    }
    const stop = frames((dt) => {
      sw.unit = S().u;
      const a = S().agents.find((x) => x.key === carrier);
      if (!errand && carrier && !sw.flying && performance.now() > until && a && !a.walking && !document.hidden) {
        if (performance.now() > postAt) void post();
        else hop();
      }
      sw.step(dt);
    });
    return () => {
      stopped = true;
      stop();
      sw.remove();
    };
    // Started once the house is measured; the loop reads the rest live.
  }, [ready]);

  if (!ready || !P || !win) return {};
  const me = s.agents.find((a) => a.key === "codex");
  const codex = { home: !!me && upstairs(me) && !me.walking, asleep: !!me?.asleep };
  const status = atticStatus(codex);
  const rider = riding ? s.agents.find((a) => a.key === riding) : null;
  const g = L.center("games");
  const hx = Math.min(g + L.UW / 2 - 6 * u, Math.max(g - L.UW / 2 + 6 * u, P.main.cx));
  const inner = win.w - 2 * u;
  return {
    inside: (
      <>
        {/* The ladder up through the games room ceiling */}
        <div aria-hidden="true" className="absolute" style={{ left: hx - 3 * u, top: L.top(3), width: 6 * u, height: L.feet(3) - L.top(3) }}>
          <div className="absolute inset-y-0 left-0" style={{ width: u, background: "oklch(0.5 0.08 50)" }} />
          <div className="absolute inset-y-0 right-0" style={{ width: u, background: "oklch(0.5 0.08 50)" }} />
          {Array.from({ length: Math.floor((L.feet(3) - L.top(3)) / (4 * u)) }, (_, i) => (
            <div key={i} className="absolute inset-x-0" style={{ top: (i * 4 + 2) * u, height: u, background: "oklch(0.58 0.08 55)" }} />
          ))}
        </div>
        <div ref={inside} className="absolute inset-0" />
      </>
    ),
    front: (
      <>
        {/* The attic window: whatever lights the room, and Codex when it's home */}
        <div className="absolute overflow-hidden" style={{ left: win.x, top: win.y, width: win.w, height: win.h, background: trim, padding: u, boxShadow: xmas ? `0 0 ${6 * u}px ${GLOW}` : undefined }}>
          <div className="relative size-full overflow-hidden" style={{ background: PANE }}>
            <div className="absolute inset-0 transition-opacity duration-300 ease-out" style={{ background: `radial-gradient(closest-side at 50% 80%, ${GLOW}, transparent)`, opacity: codex.home ? 1 : 0.45 }} />
            {codex.home && (
              <div className="absolute bottom-0" style={{ left: Math.max(0, (inner - 16) / 2) }}>
                <CodexArt u={1} face={codex.asleep ? "sleep" : "think"} />
              </div>
            )}
          </div>
        </div>
        <div ref={front} className="absolute inset-0" />
      </>
    ),
    said,
    speakers: codex.home ? [{ key: "codex", name: "Codex", x: bx + win.x + win.w / 2, top: win.y - u, dir: 1, codex: true }] : [],
    room: (v) => ({ node: rider && rider.room === v.room ? <Rider key={rider.key} who={rider.key} u={v.u} lift={rider.key === "codex" ? 0 : reach(rider.look.outfit)} /> : null }),
    extras: [
      {
        id: "attic",
        rect: win,
        label: `Look in Codex’s attic: ${status}`,
        name: "Codex’s attic",
        status,
        render: (v) => {
          const at = codexAt(codex.asleep);
          return {
            bg: ATTIC_WALL,
            node: <AtticRoom v={v} xmas={xmas} codex={codex} say={(line) => speak.current("codex", line)} wake={() => s.tap("codex")} />,
            speakers: codex.home ? [{ key: "codex", name: "Codex", x: v.cx + (at.x + 8) * v.u, top: v.floor - (at.y + 10) * v.u, dir: 1, codex: true }] : [],
          };
        },
      },
    ],
  };
}

/** The swift on someone's head, close up: it sits wherever their Walker is drawn. */
function Rider({ who, u, lift }: { who: string; u: number; lift: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = ref.current!;
    const scope = layer.closest('[role="dialog"]');
    const sw = new Swift(layer, -100, -100, u);
    let seen: P = { x: -100, y: -100 };
    sw.sitOn(() => {
      const p = headOn(scope, who, u, lift);
      sw.b.el.style.opacity = p ? "1" : "0";
      if (p) seen = p;
      return seen;
    });
    const stop = frames((dt) => sw.step(dt));
    return () => {
      stop();
      sw.remove();
    };
  }, [who, u, lift]);
  return <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ zIndex: 905 }} />;
}
