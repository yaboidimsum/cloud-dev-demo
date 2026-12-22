"use client";

// /agent-playground. One Claude, shared by every version: it rests at its seat and,
// when it moves, walks a route the version hands it, one linear animation from point to point.
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Bubble } from "@/components/claude-critters/bubble";
import { Critter } from "@/components/claude-critters/critter";
import styles from "@/components/claude-critters/critters.module.css";
import { reach } from "@/components/claude-critters/outfits";
import { cover, dressed, Sprite } from "./decor";
import type { Agent, EventId, Said, Spot } from "./house";

export type Pt = { x: number; y: number };
/** A way from one seat to another: its points, and each stretch between them. */
export type Route = { pts: Pt[]; legs: { dx: number; hop: boolean; ms: number }[]; ms: number };

/** Points into a route: walking pace on the flat and on stairs (slower), hops straight up or down slower still. */
export function legs(pts: Pt[], speed: number): Route {
  const clean = pts.filter((p, i) => !i || p.x !== pts[i - 1].x || p.y !== pts[i - 1].y);
  const ls = clean.slice(1).map((p, i) => {
    const dx = p.x - clean[i].x;
    const dy = p.y - clean[i].y;
    const hop = Math.abs(dx) < 1 && Math.abs(dy) > 0;
    const slope = Math.abs(dy) > 0 && !hop;
    return { dx, hop, ms: (Math.hypot(dx, dy) / (speed * (hop ? 0.4 : slope ? 0.6 : 1))) * 1000 };
  });
  return { pts: clean, legs: ls, ms: ls.reduce((t, l) => t + l.ms, 0) };
}

export function Walker({
  a,
  u,
  spot,
  face,
  plan,
  event,
  said,
  onTap,
  width,
  z,
  label,
  bubbles = true,
}: {
  a: Agent;
  u: number;
  /** Where its feet rest, in the middle. */
  spot: Pt;
  face: 1 | -1;
  plan: (from: Spot, to: Spot) => Route;
  event: EventId;
  said: Said[];
  onTap?: () => void;
  /** How wide the stage is, to keep a bubble on it. */
  width: number;
  z?: number;
  label: string;
  bubbles?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [leg, setLeg] = useState<{ facing: 1 | -1; hop: boolean } | null>(null);
  const planNow = useRef(plan);
  planNow.current = plan;
  const size = 16 * u;
  const tall = 10 * u;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!a.walking || !a.from || !el) return;
    const r = planNow.current(a.from, { room: a.room, seat: a.seat });
    let t = 0;
    const frames = r.pts.map((p, i) => {
      if (i) t += r.legs[i - 1].ms;
      return { transform: `translate3d(${p.x - size / 2}px, ${p.y - tall}px, 0)`, offset: r.ms ? t / r.ms : 1 };
    });
    const walk = el.animate(frames, { duration: a.ms, easing: "linear" });
    // Mounted partway through a walk (a room looked into mid-trip): pick it up where it is by now.
    const late = a.since > 0 ? Math.min(a.ms, Math.max(0, Date.now() - a.since)) : 0;
    walk.currentTime = late;
    const turns: ReturnType<typeof setTimeout>[] = [];
    let s = 0;
    let facing: 1 | -1 = 1;
    for (const l of r.legs) {
      if (Math.abs(l.dx) >= 1) facing = l.dx < 0 ? -1 : 1;
      const f = facing;
      turns.push(setTimeout(() => setLeg({ facing: f, hop: l.hop }), Math.max(0, (r.ms ? (s * a.ms) / r.ms : 0) - late)));
      s += l.ms;
    }
    return () => {
      walk.cancel();
      turns.forEach(clearTimeout);
      setLeg(null);
    };
  }, [a.walking, a.from, a.room, a.seat, a.ms, a.since, size, tall]);

  const facing = a.walking && leg ? leg.facing : face;
  const mine = bubbles ? said.filter((s) => s.key === a.key) : [];
  const bubbleW = Math.min(240, width - 24);
  const x = spot.x - size / 2;
  const bubbleLeft = Math.min(Math.max(x + size * 0.6, 4), width - bubbleW - 4) - x;
  const lift = reach(a.look.outfit) * u;
  const tuck = a.walking ? null : cover(a.room, event);
  const Tag = onTap ? "button" : "div";
  return (
    <div ref={ref} className="absolute top-0 left-0" style={{ transform: `translate3d(${x}px, ${spot.y - tall}px, 0)`, zIndex: mine.length ? 900 : a.walking ? 800 : (z ?? 1) }}>
      <Tag
        {...(onTap ? { type: "button" as const, onClick: onTap, "aria-label": label } : { "aria-hidden": true })}
        className={`relative block ${onTap ? "cursor-pointer before:absolute before:-inset-x-1.5 before:-inset-y-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" : ""} ${styles.pop}`}
      >
        <Critter
          size={size}
          walking={a.walking && !leg?.hop}
          blinking={a.blinking}
          flip={facing < 0}
          outfit={dressed(a.look.outfit, a.walking ? null : a.held, event)}
          face={a.face}
          arms={!!leg?.hop && a.walking}
        />
        {tuck && <Sprite rows={tuck.rows} unit={u} className="pointer-events-none absolute left-0" style={{ top: tuck.top * u }} />}
        {a.asleep && (
          <span aria-hidden="true" className="ap-z absolute -top-2 right-0 font-mono text-[11px] text-muted-foreground">
            z
          </span>
        )}
      </Tag>
      {mine.map((s) => (
        <div key={s.n} className="pointer-events-none absolute" style={{ left: bubbleLeft, width: bubbleW, bottom: `calc(100% + ${4 + lift}px)` }}>
          <Bubble line={s.line} out={s.out} origin={`${size / 2 - bubbleLeft}px 100%`} />
        </div>
      ))}
    </div>
  );
}

/** A room's name and what's going on in it, in its top corner. */
export function RoomLabel({ name, status, night, className, style }: { name: string; status: string; night?: boolean; className?: string; style?: CSSProperties }) {
  // Against a night sky the label is light whatever the site's theme, in solid colours rather than faded white.
  return (
    <p className={`pointer-events-none absolute text-[12px] leading-4 tabular-nums ${night ? "text-[oklch(0.84_0.03_255)]" : "text-muted-foreground"} ${className ?? ""}`} style={style}>
      <span className={`font-medium ${night ? "text-[oklch(0.97_0.01_250)]" : "text-foreground"}`}>{name}</span>
      <br />
      {status}
    </p>
  );
}
