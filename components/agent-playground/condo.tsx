"use client";

// /agent-playground: the house's geometry. Four storeys, two rooms each, a stair tower up
// the left and the roof terrace open to the sky; how the Claudes climb between them; and the toys
// and buttons the street shares.
import type { CSSProperties } from "react";
import { BALL, SEATS_AT, SNOWBALL, Sprite } from "./decor";
import { EVENTS, TUNE, type EventId, type Room, type Spot } from "./house";
import { legs, type Pt } from "./walker";

/** Bottom storey first: [the room by the stairs, the room on the outside]. */
export const STACK: [Room, Room][] = [
  ["lobby", "kitchen"],
  ["living", "dining"],
  ["bedroom", "bath"],
  ["games", "terrace"],
];
export const where = (room: Room) => {
  const f = STACK.findIndex((s) => s.includes(room));
  return { f, side: STACK[f].indexOf(room) as 0 | 1 };
};

/** Where everything goes, for a building `W` wide drawn at `u` px a cell, with `sky` above it. */
export function section(W: number, u: number, sky: number, storey = 46) {
  const T = 2 * u; // outer walls
  const P = 2 * u; // inner walls, each with a doorway
  const S = (W >= 600 ? 30 : 24) * u; // the stair tower
  const H = storey * u; // floor to floor
  const slab = 2 * u;
  const UW = (W - 2 * T - 2 * P - S) / 2;
  const tower = T;
  const unit = (side: 0 | 1) => T + S + P + side * (UW + P);
  const top = (f: number) => sky + (STACK.length - 1 - f) * H;
  const feet = (f: number) => top(f) + H - slab;
  const center = (room: Room) => unit(where(room).side) + UW / 2;
  const seat = (room: Room, i: number) => {
    const { f } = where(room);
    const s = SEATS_AT[room][i];
    return { x: center(room) + s.x * u, y: feet(f) - s.up * u, f, up: s.up, face: s.face };
  };
  // The stairs: a landing on each floor by the rooms, a half-landing against the outside wall.
  const landing = (f: number): Pt => ({ x: tower + S - 5 * u, y: feet(f) });
  const half = (f: number): Pt => ({ x: tower + 5 * u, y: feet(f) - H / 2 });
  return { W, u, T, P, S, H, slab, UW, tower, unit, top, feet, center, seat, landing, half, sky, bottom: sky + STACK.length * H };
}
export type Section = ReturnType<typeof section>;

/** Out of the room (off a bed or a couch first), up or down the stairs, and into the other. */
export function climb(L: Section, from: Spot, to: Spot) {
  const a = L.seat(from.room, from.seat);
  const b = L.seat(to.room, to.seat);
  const pts: Pt[] = [a, { x: a.x, y: L.feet(a.f) }];
  if (a.f !== b.f) {
    pts.push(L.landing(a.f));
    for (let f = a.f; f !== b.f; ) {
      if (b.f > f) {
        pts.push(L.half(f));
        f++;
      } else {
        f--;
        pts.push(L.half(f));
      }
      pts.push(L.landing(f));
    }
  }
  pts.push({ x: b.x, y: L.feet(b.f) }, b);
  return legs(pts, TUNE.speed);
}

/** One flight of stairs, `run` across and `rise` up, going up to the right. */
export function flight(run: number, rise: number) {
  const n = Math.max(3, Math.round(rise / 3));
  const surface = (x: number) => Math.round(((Math.floor((x * n) / run) + 1) / n) * rise);
  return Array.from({ length: rise + 3 }, (_, y) =>
    Array.from({ length: run }, (_, x) => {
      const s = rise - surface(x);
      const under = rise - Math.round(((x + 1) / run) * rise) + 3;
      return y === s ? "m" : y > s && y < s + 2 ? "l" : y >= under && y < under + 2 ? "m" : ".";
    }).join(""),
  );
}

export function Toy({ L, snow, players }: { L: { u: number; seat: (room: Room, i: number) => Pt }; snow: boolean; players: number[] }) {
  const u = L.u;
  const s0 = L.seat("terrace", 0);
  const s1 = L.seat("terrace", 1);
  const two = players.length === 2;
  const one = players.length === 1 ? L.seat("terrace", players[0]) : null;
  const sprite = snow ? SNOWBALL : BALL;
  const x = two ? s0.x + 8 * u : one ? one.x + (players[0] ? -12 : 8) * u : (s0.x + s1.x) / 2 - 2 * u;
  if (snow && !two) return null;
  return (
    <span aria-hidden="true" className="absolute z-[2]" style={{ left: x, top: s0.y - (snow ? 7 : 4) * u }}>
      <span className={`block ${two ? "ap-ball-x" : ""}`} style={{ "--ball-d": `${s1.x - s0.x - 20 * u}px` } as CSSProperties}>
        <span className={`block ${two ? "ap-ball-y" : ""}`} style={{ "--ball-h": `${-9 * u}px` } as CSSProperties}>
          <Sprite rows={sprite} unit={u} />
        </span>
      </span>
    </span>
  );
}

/** What you can do for them, by event. */
export function Actions({ E, act }: { E: (typeof EVENTS)[EventId]; act: (a: "food" | "drinks" | "play" | "presents") => void }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {E.actions.map((x) => (
        <button
          key={x.label}
          type="button"
          onClick={() => act(x.act)}
          className="relative inline-flex h-10 cursor-pointer items-center rounded-full bg-secondary px-4 before:absolute before:inset-x-0 before:-inset-y-0.5 text-sm font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-secondary/70 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {x.label}
        </button>
      ))}
    </div>
  );
}
