"use client";

// /agent-playground. Everything in the house, on the critters' own grid: one cell is
// one pixel of a Claude. Each room is furniture, seats and a window that every version shares; an event
// only adds to it (a tree, a wreath, lights) or swaps what's on the table.
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PAINT, type Outfit } from "@/components/claude-critters/outfits";
import type { EventId, Held, Room } from "./house";

export const INK: Record<string, string> = {
  ...PAINT,
  o: "oklch(0.68 0.13 41)",
  q: "oklch(0.58 0.12 40)",
  l: "oklch(0.66 0.08 65)",
  e: "oklch(0.3 0.02 290)",
  p: "oklch(0.52 0.15 295)",
  v: "oklch(0.7 0.09 295)",
  x: "oklch(0.96 0.05 95)",
  G: "oklch(0.5 0.12 150)",
  H: "oklch(0.38 0.09 155)",
  S: "oklch(0.98 0.008 250)",
  Z: "oklch(0.86 0.03 250)",
  R: "oklch(0.5 0.17 25)",
  T: "oklch(0.95 0.01 230)",
  E: "oklch(0.55 0.08 210)",
  F: "oklch(0.95 0.005 250)",
  B: "oklch(0.56 0.11 35)",
  D: "oklch(0.47 0.1 35)",
  L: "oklch(0.88 0.13 85)",
  J: "var(--ap-frame)",
};

/** Rows of letters, one colour each, drawn as one path a colour. "." is empty. */
export function Sprite({ rows, unit, className, style }: { rows: string[]; unit: number; className?: string; style?: CSSProperties }) {
  const w = Math.max(...rows.map((r) => r.length));
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const c = row[x];
      let j = x;
      while (j + 1 < row.length && row[j + 1] === c) j++;
      if (c !== "." && c !== " ") paths.set(c, (paths.get(c) ?? "") + `M${x} ${y}h${j - x + 1.02}v1.02h${-(j - x + 1.02)}z`);
      x = j + 1;
    }
  });
  return (
    <svg
      viewBox={`0 0 ${w} ${rows.length}`}
      width={w * unit}
      height={rows.length * unit}
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={`block overflow-visible [--clawd-ink:#2b2833] dark:[--clawd-ink:#6a6578] ${className ?? ""}`}
      style={style}
    >
      {[...paths].map(([c, d]) => (
        <path key={c} d={d} style={{ fill: INK[c] }} />
      ))}
    </svg>
  );
}
const flip = (rows: string[]) => rows.map((r) => [...r].reverse().join(""));

// ——— The furniture ———
const FRIDGE = ["kkkkkkkkk", "kFFrFFFFk", "kFFFFFFsk", "kFFFFFFsk", "kFFFFFFFk", "kkkkkkkkk", "kFFFFFFFk", "kFFFFFFsk", "kFFFFFFsk", "kFFFFFFsk", "kFFFFFFFk", "kFFFFFFFk", "kFFFFFFFk", "kFFFFFFFk", "kFFFFFFFk", "kkkkkkkkk", ".k.....k."];
const COUNTER = ["...kkkkkkk......", "...ksssssk......", "...ksrsgsk......", "...ksssssk......", "...kkk.kkk......", "...k..m..k..ww..", "...kdddddk..wwr.", "mmmmmmmmmmmmmmmm", "llllllllllllllll", "lmmmmmmllmmmmmml", "lmllllmllmllllml", "lmllllmllmllllml", "lmmmmmmllmmmmmml", "llllllllllllllll"];
const SHELF = ["..r.....y..g..", ".rrr...yyy.ggg", ".rrr...yyy.ggg", "mmmmmmmmmmmmmm", ".m..........m."];
const TABLE = ["m".repeat(20), "l" + "m".repeat(18) + "l", ".m" + ".".repeat(16) + "m.", ".m" + ".".repeat(16) + "m.", ".m" + ".".repeat(16) + "m.", ".m" + ".".repeat(16) + "m."];
/** The pizza from above on its table, with only the slices that are left. */
function pizza(slices: number) {
  const rows: string[] = [];
  for (let y = 0; y < 6; y++) {
    let row = "";
    for (let x = 0; x < 20; x++) {
      const dx = (x - 9.5) / 6;
      const dy = (y - 2.5) / 2.6;
      const r = Math.hypot(dx, dy);
      if (r <= 1) {
        const sector = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 8) % 8;
        row += sector >= slices ? "u" : r > 0.78 ? "t" : (x * 7 + y * 3) % 9 === 0 ? "r" : "y";
      } else row += x >= 2 && x <= 17 ? "u" : ".";
    }
    rows.push(row);
  }
  return [...rows, ...TABLE];
}
/** Gingerbread on a plate, two rows of four, with only the ones that are left. */
function cookies(n: number) {
  const row = (k: number, pad: number, part: string) => (".".repeat(pad) + Array.from({ length: 4 }, (_, i) => (i < k ? part : "...")).join(".")).padEnd(20, ".");
  const back = Math.max(0, n - 4);
  const front = Math.min(4, n);
  return [row(back, 3, ".m."), row(back, 3, "mmm"), row(back, 3, "m.m"), row(front, 1, ".m."), row(front, 1, "mmm"), row(front, 1, "m.m"), ".ssssssssssssssssss.", ...TABLE];
}
const CLOCK = [".kkkkk.", "kwwkwwk", "kwwkwwk", "kwwkkkk", "kwwwwwk", "kwwwwwk", ".kkkkk."];
const COUCH = ["..nnnnnnnnnnnnnnnnnnnnnnnnnnnn..", ".nbbbbbbbbbbbbbbbbbbbbbbbbbbbbn.", ".nbbbbbbbbbbbbbbbbbbbbbbbbbbbbn.", ".nbbbbbbbbbbbbbbbbbbbbbbbbbbbbn.", "nnnnbbbbbbbbbbbbbbbbbbbbbbbbnnnn", "nbbncccccccccccccnccccccccccnbbn", "nbbnnnnnnnnnnnnnnnnnnnnnnnnnnbbn", "nbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbn", "nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn", ".mm..........................mm."];
const TV = ["kkkkkkkkkkkk", "keeeeeeeeeek", "keeeeeeeeeek", "keeeeeeeeeek", "keeeeeeeeeek", "keeeeeeeeeek", "kkkkkkkkkkkk", ".....kk.....", "llllllllllll", "lmmmmmmmmmml", "lmllllllllml", "lmmmmmmmmmml", "llllllllllll", ".m........m."];
// On the screen, two frames each: a show on an ordinary day, a fire on Christmas.
const SHOW = [["..........", "..yy......", "..yy..cc..", "......cc..", "gggggggggg"], ["..........", "...yy.....", "...yy..cc.", ".......cc.", "gggggggggg"]];
const FIRE = [["..........", "....y.....", "...yoy.y..", "..yooooy..", ".mmmmmmmm."], ["..........", ".....y....", "..y.yoy...", "..yooooy..", ".mmmmmmmm."]];
const PICTURE = ["mmmmmmmmmmmm", "mccccccccyym", "mccccccccyym", "mcccgccccccm", "mccgggcccccm", "mcgggggcgccm", "mggggggggggm", "mmmmmmmmmmmm"];
const PLANT = ["..g.g..", ".ggggg.", "gg.g.gg", ".ggggg.", "g.ggg.g", "..ggg..", "...g...", ".qqqqq.", ".qqqqq.", "..qqq..", "..qqq.."];
const BED = ["mm......................", "mm......................", "mm......................", "mmwwww................mm", "mmwwww################mm", "mmwwww################mm", "mmuuuuuuuuuuuuuuuuuuuumm", "mmmmmmmmmmmmmmmmmmmmmmmm", "mm....................mm"];
const bed = (xmas: boolean) => BED.map((r) => r.replaceAll("#", xmas ? "R" : "b"));
const NIGHTSTAND = ["..yyyy..", ".yyyyyy.", "...kk...", "...kk...", "llllllll", "lmmmmmml", "lmllllml", "lmmmmmml", "llllllll", ".m....m."];
const TUB = ["ss....................", "sss...................", "kFFFFFFFFFFFFFFFFFFFFk", "kFFFFFFFFFFFFFFFFFFFFk", "kFFFFFFFFFFFFFFFFFFFFk", "kFFFFFFFFFFFFFFFFFFFFk", ".kkkkkkkkkkkkkkkkkkkk.", "..m................m.."];
const SINK = ["ssssssssss", "kFFFFFFFFk", ".kFFFFFFk.", "...kssk...", "...kssk...", "...kssk...", "...kssk...", "..kkkkkk.."];
const MIRROR = ["kkkkkkkk", "kccccwck", "kcccwcck", "kccwccck", "kcwcccck", "kcccccck", "kkkkkkkk"];
const ARCADE = ["..eeeeeeeeee..", ".eyyyyyyyyyye.", ".eyoyoyoyoyye.", ".eeeeeeeeeeee.", ".ekkkkkkkkkke.", ".ek........ke.", ".ek........ke.", ".ek........ke.", ".ek........ke.", ".ekkkkkkkkkke.", "eeeeeeeeeeeeee", "eekreekbeekyee", "eeeeeeeeeeeeee", ".eeeeeeeeeeee.", ".eevvvvvvvvee.", ".eevppppppvee.", ".eevvvvvvvvee.", ".eeeeeeeeeeee.", ".eeeeeeeeeeee."];
const GAME = [["........", "..y.....", ".......g", "o......."], ["........", ".....y..", ".......g", "...o...."]];
const POSTER = ["pppppppppp", "pvvvvvvvvp", "pvvyyyyvvp", "pvyykykyvp", "pvyyyyyyvp", "pvyyyyyyvp", "pvyvyyvyvp", "pvvvvvvvvp", "pvwvwvwvvp", "pppppppppp"];
const DOOR = ["kkkkkkkkkkkk", "kmmmmmmmmmmk", "kmccccccccmk", "kmccccccccmk", "kmccccccccmk", "kmmmmmmmmmmk", "kmllllllllmk", "kmlmmmmmmlmk", "kmlmllllmlmk", "kmlmllllmlmk", "kmlmmmmmmlmk", "kmllllllllmk", "kmlllllllymk", "kmllllllllmk", "kmlmmmmmmlmk", "kmlmllllmlmk", "kmlmllllmlmk", "kmlmmmmmmlmk", "kmllllllllmk", "kmllllllllmk", "kmmmmmmmmmmk", "kkkkkkkkkkkk"];
const MAILBOXES = ["kkkkkkkkkkkkkkkk", "kssssksssskssssk", "kskkskskkskskksk", "kssssksssskssssk", "kssssksssskssssk", "kkkkkkkkkkkkkkkk"];
export const BALL = [".kk.", "kwkw", "wkwk", ".kk."];
export const SNOWBALL = [".S.", "SSS", ".S."];

// ——— Christmas ———
const TREE = [".......y.......", "......yyy......", ".......y.......", "......GGH......", ".....GGGGH.....", "....GGGGGHH....", ".....GGGGH.....", "....GGGGGGH....", "...GGGGGGGHH...", "..GGGGGGGGGHH..", "....GGGGGGH....", "...GGGGGGGGH...", "..GGGGGGGGGHH..", ".GGGGGGGGGGGHH.", "GGGGGGGGGGGGHHH", "......mmm......", "......mmm......"];
// The tree's lights, two sets that take turns.
const BULBS_A = ["", "", "", "", "......r", "", "........y", "", ".....b", "...........r", "", "....y", "........b", "", "..r.........y"];
const BULBS_B = ["", "", "", "", "", "........b", "", "......r", "..........y", "", "......b", "", "...r", ".........y", "......r"];
export const WREATH = ["..GGGG..", ".GHGGrG.", "GG....GG", "Gr....GH", "GG....GG", ".GGRRGG.", "..GRRG..", "...RR..."];
const STOCKING = ["SSS.", "RRR.", "RRR.", "RRRR", "RRRR"];
const SANTA_HAT = ["...S", "..RR", ".RRR", "SSSS"];
const SNOWMAN = ["....kkkkk....", "....kkkkk....", "...kkkkkkk...", "....SSSSS....", "...SkSSkSS...", "...SSSSSoo...", "...SSSSSSZ...", "....RRRRR....", "..SSSRSSSSZ..", ".SSSSRSkSSSZ.", ".SSSSSSSSSSZ.", ".SSSSSkSSSSZ.", ".SSSSSSSSSZZ.", "SSSSSSSSSSSSZ", "SSSSSSkSSSSSZ", "SSSSSSSSSSSZZ", ".SSSSSSSSSZZ.", "..SSSSSSSZZ.."];
const GARLAND = (w: number) => [Array.from({ length: w }, (_, i) => (i % 2 ? "H" : "G")).join(""), Array.from({ length: w }, (_, i) => (i % 6 === 3 ? "r" : i % 2 ? "G" : ".")).join("")];

/** The tree, its lights taking turns, a glint on the star. */
export function Tree({ unit }: { unit: number }) {
  return (
    <div className="relative">
      <Sprite rows={TREE} unit={unit} />
      <Sprite rows={BULBS_A} unit={unit} className="ap-tw-a absolute top-0 left-0" />
      <Sprite rows={BULBS_B} unit={unit} className="ap-tw-b absolute top-0 left-0" />
      <Sprite rows={["", "x"]} unit={unit} className="ap-tw-b absolute top-0" style={{ left: 7 * unit }} />
    </div>
  );
}

/** Presents under the tree, as many as are left. */
function presents(n: number) {
  const boxes = [
    { x: 0, w: 5, h: 4, c: "r", t: "y" },
    { x: 6, w: 4, h: 3, c: "b", t: "S" },
    { x: 11, w: 6, h: 5, c: "G", t: "R" },
    { x: 18, w: 4, h: 3, c: "p", t: "y" },
    { x: 23, w: 5, h: 4, c: "y", t: "r" },
    { x: 15, w: 3, h: 2, c: "R", t: "S" },
  ].slice(0, n);
  const H = 6;
  const rows = Array.from({ length: H }, () => Array(28).fill("."));
  for (const b of boxes) {
    const mid = b.x + Math.floor(b.w / 2);
    rows[H - b.h - 1][mid] = b.t;
    for (let y = H - b.h; y < H; y++) for (let x = b.x; x < b.x + b.w; x++) rows[y][x] = x === mid ? b.t : b.c;
  }
  return rows.map((r) => r.join(""));
}

/** A string of lights along a ceiling, in two sets that take turns. */
export function Lights({ cells, unit }: { cells: number; unit: number }) {
  const sag = (x: number) => (Math.sin((x / 12) * Math.PI) > 0.2 ? 1 : 0);
  const wire = [0, 1].map((r) => Array.from({ length: cells }, (_, x) => (sag(x) === r ? "k" : ".")).join(""));
  const bulbs = (set: number) =>
    [0, 1, 2].map((r) =>
      Array.from({ length: cells }, (_, x) => {
        const i = (x / 6) | 0;
        return x % 6 === 3 && i % 2 === set && sag(x) + 1 === r ? "rgyb"[i % 4] : ".";
      }).join(""),
    );
  return (
    <div aria-hidden="true" className="pointer-events-none relative">
      <Sprite rows={wire} unit={unit} />
      <Sprite rows={bulbs(0)} unit={unit} className="ap-tw-a absolute top-0 left-0" />
      <Sprite rows={bulbs(1)} unit={unit} className="ap-tw-b absolute top-0 left-0" />
    </div>
  );
}

// ——— Rooms ———
export type Seat = { x: number; up: number; face: 1 | -1 };
/** Where each Claude sits, in cells from the middle of the room. Seat 0 faces right. */
export const SEATS_AT: Record<Room, Seat[]> = {
  kitchen: [{ x: -15, up: 0, face: 1 }, { x: 21, up: 0, face: -1 }],
  dining: [{ x: -19, up: 0, face: 1 }, { x: 19, up: 0, face: -1 }],
  living: [{ x: -8, up: 4, face: 1 }, { x: 8, up: 4, face: -1 }],
  bedroom: [{ x: -21, up: 3, face: 1 }, { x: 21, up: 3, face: -1 }],
  bath: [{ x: 7, up: 2, face: -1 }],
  games: [{ x: -16, up: 0, face: 1 }, { x: 16, up: 0, face: -1 }],
  lobby: [{ x: -8, up: 0, face: 1 }, { x: 8, up: 0, face: -1 }],
  terrace: [{ x: -18, up: 0, face: 1 }, { x: 18, up: 0, face: -1 }],
};
/** The window on the back wall, in cells: left edge from the middle, and its bottom above the floor. */
export const WINDOW: Partial<Record<Room, { x: number; y: number }>> = {
  kitchen: { x: 14, y: 16 },
  dining: { x: -33, y: 15 },
  living: { x: -7, y: 17 },
  bedroom: { x: -7, y: 15 },
  bath: { x: 20, y: 15 },
  games: { x: 18, y: 16 },
  lobby: { x: -16, y: 15 },
};
export const WIN = { w: 14, h: 11 };

/** What's drawn over a Claude in bed or in the bath, so it's tucked in. Top row, in the Claude's own rows. */
export function cover(room: Room, event: EventId): { top: number; rows: string[] } | null {
  if (room === "bedroom") {
    const c = event === "christmas" ? "R" : "b";
    return { top: 6, rows: [".wwwwwwwwwwwwww.", c.repeat(16), c.repeat(16), c.repeat(16)] };
  }
  if (room === "bath") return { top: 5, rows: ["S.SS.SyyS.S.SS..", "SSSSSSyyySSSSSS.", "FFFFFFFFFFFFFFFF", "FFFFFFFFFFFFFFFF", "FFFFFFFFFFFFFFFF"] };
  return null;
}

type Piece = { x: number; y?: number; key: string; node: ReactNode };
const at = (key: string, x: number, rows: string[], u: number, y = 0, className?: string): Piece => ({ key, x, y, node: <Sprite rows={rows} unit={u} className={className} /> });

/** Two frames that take turns, for a screen. */
function Frames({ frames, unit, on }: { frames: string[][]; unit: number; on: boolean }) {
  return (
    <div className="relative">
      <Sprite rows={frames[0]} unit={unit} className={on ? "ap-frame-a" : undefined} />
      {on && <Sprite rows={frames[1]} unit={unit} className="ap-frame-b absolute top-0 left-0" />}
    </div>
  );
}

/** Everything in a room but the Claudes, for this event. Positions are cells from the middle of the floor. */
export function pieces(room: Room, event: EventId, u: number, s: { food: number; presents: number; busy: boolean }): Piece[] {
  const xmas = event === "christmas";
  switch (room) {
    case "kitchen":
      return [
        at("shelf", -24, SHELF, u, 21),
        ...(xmas ? [at("garland", -25, GARLAND(16), u, 26)] : []),
        at("fridge", -35, FRIDGE, u),
        {
          key: "counter",
          x: -4,
          node: (
            <div className="relative">
              <Sprite rows={COUNTER} unit={u} />
              <span aria-hidden="true" className="ap-steam absolute block bg-zinc-400/70 dark:bg-zinc-500/70" style={{ left: 13 * u, top: 3 * u, width: u, height: u }} />
              <span aria-hidden="true" className="ap-steam absolute block bg-zinc-400/70 [animation-delay:600ms] dark:bg-zinc-500/70" style={{ left: 14 * u, top: 2 * u, width: u, height: u }} />
            </div>
          ),
        },
      ];
    case "dining":
      return [xmas ? at("wreath", 15, WREATH, u, 19) : at("clock", 15, CLOCK, u, 21), at("table", -10, xmas ? cookies(s.food) : pizza(s.food), u)];
    case "living":
      return [
        xmas ? at("wreath", 23, WREATH, u, 19) : at("picture", 21, PICTURE, u, 19),
        ...(xmas
          ? [
              {
                key: "tree",
                x: -36,
                node: <Tree unit={u} />,
              },
              at("presents", -36, presents(s.presents), u),
            ]
          : [at("plant", -28, PLANT, u)]),
        at("couch", -16, COUCH, u),
        {
          key: "tv",
          x: 21,
          node: (
            <div className="relative">
              <Sprite rows={TV} unit={u} />
              <div className="absolute" style={{ left: u, top: u }}>
                <Frames frames={xmas ? FIRE : SHOW} unit={u} on={s.busy} />
              </div>
            </div>
          ),
        },
      ];
    case "bedroom":
      return [
        at("bedA", -35, bed(xmas), u),
        at("bedB", 11, flip(bed(xmas)), u),
        at("stand", -4, NIGHTSTAND, u),
        ...(xmas ? [at("stockingA", -11, STOCKING, u, 1), at("stockingB", 7, flip(STOCKING), u, 1)] : []),
      ];
    case "bath":
      return [
        at("mirror", -29, MIRROR, u, 12),
        at("sink", -30, SINK, u),
        {
          key: "tub",
          x: -4,
          node: (
            <div className="relative">
              <Sprite rows={TUB} unit={u} />
              {s.busy && (
                <>
                  <span aria-hidden="true" className="ap-steam absolute block bg-white/90" style={{ left: 6 * u, top: 0, width: u, height: u }} />
                  <span aria-hidden="true" className="ap-steam absolute block bg-white/90 [animation-delay:700ms]" style={{ left: 15 * u, top: -u, width: u, height: u }} />
                </>
              )}
            </div>
          ),
        },
      ];
    case "games":
      return [
        at("poster", -35, POSTER, u, 12),
        {
          key: "arcade",
          x: -7,
          node: (
            <div className="relative">
              <Sprite rows={ARCADE} unit={u} />
              <div className="absolute" style={{ left: 3 * u, top: 5 * u }}>
                <Frames frames={GAME} unit={u} on={s.busy} />
              </div>
              {xmas && <Sprite rows={SANTA_HAT} unit={u} className="absolute" style={{ left: 9 * u, top: -3 * u }} />}
            </div>
          ),
        },
      ];
    case "lobby":
      return [
        at("door", -35, DOOR, u),
        ...(xmas ? [at("wreath", -33, WREATH, u, 9)] : []),
        at("mail", 12, MAILBOXES, u, 13),
        at("plant", 27, PLANT, u),
      ];
    case "terrace":
      return xmas ? [at("snowman", 23, SNOWMAN, u), at("mound", -36, [".....SSSS....", "..SSSSSSSSSZ.", "SSSSSSSSSSSSZ"], u)] : [at("plantA", -35, PLANT, u), at("plantB", 28, PLANT, u)];
  }
}

/** The room's furniture, laid out around a point: the middle of its floor. */
export function Furniture({ room, event, u, food, presents: gifts, busy, squash }: { room: Room; event: EventId; u: number; food: number; presents: number; busy: boolean; squash?: boolean }) {
  // Seen from above, the back wall is shorter: whatever hangs on it comes down to fit.
  const y = (y = 0) => (squash && y > 11 ? 11 + Math.max(0, y - 21) : y);
  return pieces(room, event, u, { food, presents: gifts, busy }).map((p) => (
    <div key={p.key} aria-hidden="true" className="absolute" style={{ left: p.x * u, bottom: y(p.y) * u }}>
      {p.node}
    </div>
  ));
}

// ——— Sky, snow and windows ———
// Flakes, each its own: where it falls, how near it is (near ones are bigger, brighter, faster and sway
// more), and how far along it already is, so no two skies (or windows) snow alike. The look of the fall
// (drifting, pixel steps, wind) comes from `data-snow` on an ancestor; see playground.css.
const mulberry = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export function Snow({ amount }: { amount: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seed] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current!;
    const read = () => setBox((b) => (Math.abs(b.w - el.clientWidth) < 8 && Math.abs(b.h - el.clientHeight) < 8 ? b : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const flakes = useMemo(() => {
    const r = mulberry(seed);
    const n = amount > 0 && box.h ? Math.min(240, Math.max(3, Math.round(((box.w * box.h) / 1700) * amount))) : 0;
    return Array.from({ length: n }, () => {
      const z = r();
      const d = Math.max(1.2, (box.h + 10) / (16 + z * 44));
      return {
        "--x": `${(r() * 100).toFixed(2)}%`,
        "--s": `${(1.5 + z * 2.5).toFixed(1)}px`,
        "--sp": `${z > 0.6 ? 4 : 2}px`,
        "--o": (0.45 + z * 0.5).toFixed(2),
        "--d": `${d.toFixed(2)}s`,
        "--delay": `${(-r() * d).toFixed(2)}s`,
        "--sway": `${(2 + z * 7).toFixed(1)}px`,
        "--sd": `${(1.6 + r() * 2.4).toFixed(2)}s`,
        "--p": `${(r() * 100).toFixed(1)}%`,
        "--steps": Math.max(4, Math.round(box.h / 2)),
      } as CSSProperties;
    });
  }, [seed, box, amount]);
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="ap-snow absolute inset-0">
        {flakes.map((f, i) => (
          <span key={i} className="ap-flake" style={f}>
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}

/** The sky: a snowy evening at Christmas, otherwise the time of day the site is set to. */
export function Sky({ event, snow, className, style, children }: { event: EventId; snow: number; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const night = event === "christmas";
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute overflow-hidden ${night ? "ap-sky-night" : "ap-sky"} ${className ?? ""}`} style={style}>
      {children}
      {night && <Snow amount={snow} />}
    </div>
  );
}

/** A window on a back wall: the sky through four panes. */
export function Window({ event, u, snow, lit = true }: { event: EventId; u: number; snow: number; lit?: boolean }) {
  const frame = Array.from({ length: WIN.h }, (_, y) =>
    Array.from({ length: WIN.w }, (_, x) => (y === 0 || y === WIN.h - 1 || x === 0 || x === WIN.w - 1 || x === WIN.w / 2 || y === 5 ? "J" : ".")).join(""),
  );
  return (
    <div aria-hidden="true" className="relative" style={{ width: WIN.w * u, height: WIN.h * u }}>
      <Sky event={event} snow={snow} className="inset-0" />
      {event === "christmas" && lit && <div className="absolute inset-x-0 bottom-0 bg-[oklch(0.98_0.008_250)]" style={{ height: u }} />}
      <Sprite rows={frame} unit={u} className="absolute inset-0" />
      <Sprite rows={["m".repeat(WIN.w + 2)]} unit={u} className="absolute" style={{ left: -u, top: WIN.h * u }} />
    </div>
  );
}

// ——— What's in hand ———
const HELD: Record<EventId, Partial<Record<Exclude<Held, null>, Outfit["layers"]>>> = {
  everyday: {
    mug: [{ at: [15, 2], px: ["mmm.", "rrrr", "rrr."] }],
    food: [{ at: [15, 1], px: ["ttt", "yry", ".y."] }],
    controller: [{ at: [14, 4], px: ["kkkk", "kbrk"] }],
  },
  christmas: {
    mug: [{ at: [15, 2], px: ["www.", "rrrr", "rrr."] }],
    food: [{ at: [15, 1], px: [".m.", "mmm", "m.m"] }],
    controller: [{ at: [14, 4], px: ["kkkk", "kgrk"] }],
    ornament: [{ at: [15, 0], px: [".y", "rr", "rr"] }],
    present: [{ at: [14, 1], px: [".y.", "ryr", "ryr"] }],
  },
};
const SCARF: Outfit["layers"] = [{ at: [2, 4], px: ["gggggggggggg", ".......gg...", ".......gw..."] }];
/** The look, plus a scarf at Christmas, plus whatever's in hand, held out on the side it faces. */
export function dressed(outfit: Outfit | undefined, held: Held, event: EventId): Outfit | undefined {
  const scarf = event === "christmas" ? SCARF : [];
  const hand = (held && HELD[event][held]) || [];
  if (!scarf.length && !hand.length) return outfit;
  return { name: outfit?.name ?? "", sleepy: outfit?.sleepy, layers: [...scarf, ...(outfit?.layers ?? []), ...hand] };
}
