"use client";

// /agent-playground: the front of the house, drawn from a config. Everything that varies is
// in the config, the seed included, so a saved config draws the same house every time. The rules that
// make it a cozy house are fixed here: paint in three roles (body, trim, accent) plus the roof; wood
// siding, with brick and stone only for the chimney and the foundation; a pitched roof with a smoking
// chimney; every window framed, silled and dressed, no two floors alike; a bay window and a door off to
// one side under a porch roof; carved trim under the roof edges and the porch; warm windows on a cool
// night; steps, a lantern, pots and a mailbox on the street; ivy up a corner and a cat in a window.
// Its knobs live in the house lab, a dev-only tool that writes saved-house.ts.
import { useId, useMemo, type ReactNode } from "react";
import { STACK, type Section } from "./condo";
import { WREATH } from "./decor";
import type { Room } from "./house";
import { PALETTES, type C3, type HouseConfig, type Mode } from "./house-config";

/** A colour as the night sees it: darker, greyer, and leaning blue. Lights and what's indoors skip this. */
function tone(c: C3, n: number, dL = 0) {
  const l = Math.min(1, Math.max(0, (c[0] + dL) * (1 - 0.36 * n)));
  const ch = Math.max(0, c[1] * (1 - 0.35 * n));
  const d = ((265 - c[2] + 540) % 360) - 180;
  const h = (c[2] + d * 0.3 * n + 360) % 360;
  return `oklch(${+l.toFixed(3)} ${+ch.toFixed(3)} ${+h.toFixed(1)})`;
}
/** The four paints of a config, as they look by day, for the lab's swatches. */
export const swatch = (cfg: HouseConfig) => {
  const p = PALETTES[cfg.mode][cfg.palette % 4];
  return [p.body, p.trim, p.accent, p.roof].map((c) => tone(c, 0));
};

function mulberry(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** One stream of randomness per feature, so turning one knob never reshuffles another feature. */
const stream = (seed: number, tag: string) => mulberry(seed ^ [...tag].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261));
const pick = <T,>(xs: readonly T[], r: () => number) => xs[Math.floor(r() * xs.length)];
const shuffle = <T,>(xs: T[], r: () => number) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ——— Shapes ———

type Rect = { x: number; y: number; w: number; h: number };
export type Front = { win: (room: Room) => Rect; door: Rect; terrace: Rect };
export const WINDOWS: Room[] = ["lobby", "kitchen", "living", "dining", "bedroom", "bath", "games"];
const FLOOR: Record<Room, number> = { lobby: 0, kitchen: 0, living: 1, dining: 1, bedroom: 2, bath: 2, games: 3, terrace: 3 };
/** A tall narrow window on each floor of the stair tower. */
export const slit = (L: Section, f: number) => ({ x: L.tower + L.S / 2 - 5 * L.u, y: L.top(f) + 5 * L.u, w: 10 * L.u, h: L.H - 12 * L.u });

type Gable = { cx: number; half: number; eave: number; s: number; top: number; th: number; ov: number; hip: boolean };
/** A front gable from x0 to x1 sitting on `eave`, rising `s` px per px, with its roof `th` thick along both slopes. */
function gable(x0: number, x1: number, eave: number, s: number, u: number, o: { ov?: number; th?: number; hip?: boolean } = {}): Gable {
  const ov = o.ov ?? 3 * u;
  const cx = Math.round((x0 + x1) / 2 / u) * u;
  const half = Math.round((x1 - x0) / 2 / u) * u;
  const top = eave - Math.round(((half + ov) * s) / u) * u;
  const th = o.th ?? Math.max(5 * u, Math.ceil(((ov + 2 * u) * s) / u) * u);
  return { cx, half, eave, s, top, th, ov, hip: !!o.hip };
}
/** A stepped triangle's half-widths, a row of `u` at a time, from its apex at `from` down to `to`. */
function rows(from: number, to: number, s: number, u: number, cap = Infinity) {
  const out: { y: number; h: number }[] = [];
  for (let y = from; y < to; y += u) out.push({ y, h: Math.min(cap, Math.max(u, Math.round((y + u - from) / s / u) * u)) });
  return out;
}
function tri(cx: number, rs: { y: number; h: number }[], u: number) {
  if (!rs.length) return "";
  let d = `M${cx - rs[0].h} ${rs[0].y}`;
  for (const r of rs) d += `H${cx - r.h}V${r.y + u}`;
  for (let i = rs.length - 1; i >= 0; i--) d += `H${cx + rs[i].h}V${rs[i].y}`;
  return d + "Z";
}

/** Where the roofs and the chimney go. The street reads it too, to leave room in the sky. */
export function plan(cfg: HouseConfig, L: Section) {
  const u = L.u;
  const eave = L.top(3);
  const towerR = L.T + L.S + L.P / 2;
  const xr = L.unit(1) - L.P;
  const towerTop = cfg.mode === "lady" ? eave - 14 * u : eave;
  const main = gable(cfg.mode === "cabin" ? 0 : towerR, xr, eave, cfg.pitch, u);
  const side = cfg.mode === "lady" ? gable(0, towerR, towerTop, 2.3, u, { hip: true }) : cfg.mode === "cottage" ? gable(0, towerR, eave, cfg.pitch, u) : null;
  const r = stream(cfg.seed, "chimney");
  const dir = r() < 0.5 ? -1 : 1;
  const w = 8 * u;
  const x = Math.round((main.cx + dir * main.half * (0.4 + r() * 0.25) - w / 2) / u) * u;
  const slope = main.top + Math.abs((dir > 0 ? x : x + w) - main.cx) * main.s;
  return { eave, towerR, xr, towerTop, main, side, chimney: { x, w, y: Math.round((slope - 8 * u) / u) * u } };
}
/** How far above the top floor's ceiling the roofs, the finials and the smoke reach. */
export function headroom(cfg: HouseConfig, L: Section) {
  const p = plan(cfg, L);
  const u = L.u;
  const tops = [p.main.top - cfg.snow * u - (cfg.trim >= 3 ? 6 * u : 0), p.chimney.y - 18 * u];
  if (p.side) tops.push(p.side.top - (p.side.hip ? 9 * u : cfg.snow * u));
  return p.eave - Math.min(...tops);
}

const CURTAIN: Record<Room, string> = {
  lobby: "oklch(0.55 0.05 60)",
  kitchen: "oklch(0.62 0.13 30)",
  living: "oklch(0.55 0.1 150)",
  dining: "oklch(0.6 0.12 45)",
  bedroom: "oklch(0.55 0.1 255)",
  bath: "oklch(0.75 0.05 210)",
  games: "oklch(0.5 0.13 295)",
  terrace: "transparent",
};
const BULBS = ["oklch(0.68 0.2 25)", "oklch(0.74 0.17 145)", "oklch(0.88 0.16 90)", "oklch(0.7 0.14 250)"];
const BLOOMS: Record<Mode, C3[]> = {
  lady: [[0.7, 0.16, 350], [0.88, 0.15, 95], [0.97, 0.01, 90], [0.6, 0.15, 300]],
  cottage: [[0.65, 0.2, 25], [0.75, 0.13, 340], [0.9, 0.14, 100], [0.62, 0.14, 280]],
  cabin: [[0.6, 0.19, 28], [0.95, 0.02, 90], [0.85, 0.15, 90]],
};
const CAT = ["k...k..", "kk.kk..", "kkkkk..", "kykyk..", "kkpkk..", ".kkk...", "kkkkk..", "kkkkk.k", "kkkkkkk"];
const CATS = ["oklch(0.25 0.01 260)", "oklch(0.66 0.13 55)", "oklch(0.56 0.01 260)", "oklch(0.93 0.01 90)"];
const LANTERN = [".kk.", "kkkk", "kLLk", "kLLk", "kLLk", "kkkk", ".kk."];
const WARM = "oklch(0.88 0.12 85)";

type Pane = { room: Room | null; x: number; y: number; w: number; h: number };

function draw(cfg: HouseConfig, L: Section, F: Front, n: number, xmas: boolean, id: string) {
  const u = L.u;
  const p = plan(cfg, L);
  const pal = PALETTES[cfg.mode][((cfg.palette % 4) + 4) % 4];
  const t = (c: C3, dL = 0) => tone(c, n, dL);
  const P = {
    body: t(pal.body),
    bodyDark: t(pal.body, -0.08),
    bodyLight: t(pal.body, 0.05),
    trim: t(pal.trim),
    trimDark: t(pal.trim, -0.15),
    accent: t(pal.accent),
    accentDark: t(pal.accent, -0.1),
    accentLight: t(pal.accent, 0.1),
    roof: t(pal.roof),
    roofDark: t(pal.roof, -0.07),
    roofLight: t(pal.roof, 0.06),
    brick: t([0.5, 0.1, 35]),
    brickDark: t([0.4, 0.08, 35]),
    stone: t([0.7, 0.015, 70]),
    stoneDark: t([0.56, 0.015, 70]),
    stoneLight: t([0.8, 0.012, 70]),
    snow: tone([0.98, 0.01, 250], n * 0.4),
    snowShade: tone([0.86, 0.03, 250], n * 0.4),
    ice: tone([0.93, 0.04, 220], n * 0.3),
    leaf: [t([0.52, 0.12, 145]), t([0.42, 0.1, 150]), t([0.62, 0.13, 135])],
    fir: [t([0.42, 0.09, 160]), t([0.34, 0.07, 165])],
    stem: t([0.4, 0.06, 90]),
    pot: t([0.58, 0.12, 45]),
    potLight: t([0.66, 0.12, 50]),
    wood: t([0.52, 0.07, 55]),
    woodDark: t([0.42, 0.06, 55]),
    metal: t([0.3, 0.02, 260]),
    gold: tone([0.8, 0.13, 85], n * 0.3),
    berry: tone([0.58, 0.2, 25], n * 0.3),
    glass: t([0.3, 0.04, 265]),
    blooms: BLOOMS[cfg.mode].map((c) => t(c)),
  };
  const defs: ReactNode[] = [];
  const out: ReactNode[] = [];
  const bulbs: { x: number; y: number; c: string }[] = [];
  const panes: Pane[] = [];
  const lamps: { x: number; y: number }[] = [];
  let k = 0;
  const R = (x: number, y: number, w: number, h: number, fill: string) => {
    if (w > 0 && h > 0) out.push(<rect key={k++} x={x} y={y} width={w} height={h} style={{ fill }} />);
  };
  const D = (d: string, fill: string, even = false) => {
    if (d) out.push(<path key={k++} d={d} fillRule={even ? "evenodd" : undefined} style={{ fill }} />);
  };
  const url = (name: string) => `url(#${id}-${name})`;
  const pat = (name: string, w: number, h: number, cells: [number, number, number, number, string][]) =>
    defs.push(
      <pattern key={name} id={`${id}-${name}`} width={w} height={h} patternUnits="userSpaceOnUse">
        {cells.map(([x, y, cw, ch, f], i) => (
          <rect key={i} x={x} y={y} width={cw} height={ch} style={{ fill: f }} />
        ))}
      </pattern>,
    );
  const pix = (art: string[], x: number, y: number, ink: Record<string, string>, flip = false) =>
    art.forEach((row0, j) => {
      const row = flip ? [...row0].reverse().join("") : row0;
      for (let i = 0; i < row.length; ) {
        let e = i;
        while (e + 1 < row.length && row[e + 1] === row[i]) e++;
        if (ink[row[i]]) R(x + i * u, y + j * u, (e - i + 1) * u, u, ink[row[i]]);
        i = e + 1;
      }
    });
  const light = (x: number, y: number) => bulbs.push({ x, y, c: BULBS[bulbs.length % 4] });
  const gap = Math.max(2, Math.round(9 - 7 * cfg.lights));
  const ice = (x0: number, x1: number, y: number, tag: string) => {
    if (!xmas) return;
    const r = stream(cfg.seed, "ice" + tag);
    for (let x = x0; x < x1; x += u) if (r() < 0.32) R(x, y, u, (1 + Math.floor(r() * 4)) * u, P.ice);
  };
  const h2 = u / 2;

  // ——— Materials ———
  const b = cfg.board * u;
  if (cfg.siding === "lap") pat("wall", 8 * u, b, [[0, 0, 8 * u, b, P.body], [0, 0, 8 * u, h2, P.bodyLight], [0, b - u, 8 * u, u, P.bodyDark]]);
  else if (cfg.siding === "shingle")
    pat("wall", 12 * u, 2 * b, [
      [0, 0, 12 * u, 2 * b, P.body],
      [0, 0, 12 * u, h2, P.bodyLight],
      [0, b, 12 * u, h2, P.bodyLight],
      [0, b - u, 12 * u, u, P.bodyDark],
      [0, 2 * b - u, 12 * u, u, P.bodyDark],
      [0, 0, h2, b, P.bodyDark],
      [6 * u, 0, h2, b, P.bodyDark],
      [3 * u, b, h2, b, P.bodyDark],
      [9 * u, b, h2, b, P.bodyDark],
    ]);
  else pat("wall", b, 4 * u, [[0, 0, b, 4 * u, P.body], [0, 0, u, 4 * u, P.bodyLight], [u, 0, h2, 4 * u, P.bodyDark]]);
  if (cfg.mode === "lady")
    // Fishscale shingles in the gables, in the accent.
    pat("gable", 6 * u, 6 * u, [
      [0, 0, 6 * u, 6 * u, P.accentLight],
      [0, 0, u, 2 * u, P.accentDark],
      [u, 2 * u, 4 * u, u, P.accentDark],
      [3 * u, 3 * u, u, 2 * u, P.accentDark],
      [4 * u, 5 * u, 2 * u, u, P.accentDark],
      [0, 5 * u, 2 * u, u, P.accentDark],
    ]);
  else if (cfg.mode === "cottage")
    pat("gable", 8 * u, 6 * u, [
      [0, 0, 8 * u, 6 * u, P.bodyLight],
      [0, 2 * u, 8 * u, u, P.bodyDark],
      [0, 5 * u, 8 * u, u, P.bodyDark],
      [0, 0, h2, 3 * u, P.bodyDark],
      [4 * u, 3 * u, h2, 3 * u, P.bodyDark],
    ]);
  else pat("gable", 5 * u, 4 * u, [[0, 0, 5 * u, 4 * u, P.body], [0, 0, u, 4 * u, P.bodyLight], [u, 0, h2, 4 * u, P.bodyDark]]);
  pat("roof", 8 * u, 6 * u, [
    [0, 0, 8 * u, 6 * u, P.roof],
    [0, 0, 8 * u, h2, P.roofLight],
    [0, 3 * u, 8 * u, h2, P.roofLight],
    [0, 2 * u, 8 * u, u, P.roofDark],
    [0, 5 * u, 8 * u, u, P.roofDark],
    [0, 0, h2, 3 * u, P.roofDark],
    [4 * u, 3 * u, h2, 3 * u, P.roofDark],
  ]);
  pat("brick", 8 * u, 4 * u, [
    [0, 0, 8 * u, 4 * u, P.brick],
    [0, 0, 8 * u, h2, P.brickDark],
    [0, 2 * u, 8 * u, h2, P.brickDark],
    [0, 0, h2, 2 * u, P.brickDark],
    [4 * u, 2 * u, h2, 2 * u, P.brickDark],
  ]);
  pat("stone", 10 * u, 6 * u, [
    [0, 0, 10 * u, 6 * u, P.stone],
    [h2, h2, 4 * u, h2, P.stoneLight],
    [0, 0, 10 * u, h2, P.stoneDark],
    [0, 3 * u, 10 * u, h2, P.stoneDark],
    [0, 0, h2, 3 * u, P.stoneDark],
    [5 * u, 3 * u, h2, 3 * u, P.stoneDark],
  ]);
  // Carved trim: a scalloped valance, more open the more trim there is.
  if (cfg.trim >= 3) pat("valance", 6 * u, 4 * u, [[0, 0, 6 * u, 2 * u, P.trim], [u, 2 * u, 4 * u, u, P.trim], [2 * u, 3 * u, 2 * u, u, P.trim], [2.5 * u, h2, u, u, P.trimDark]]);
  else pat("valance", 4 * u, 3 * u, [[0, 0, 4 * u, 2 * u, P.trim], [u, 2 * u, 2 * u, u, P.trim]]);
  pat("dentil", 3 * u, 2 * u, [[0, 0, 2 * u, 2 * u, P.trim]]);

  // ——— A gable: its wall, the roof along both slopes, the bargeboard, snow and lights ———
  const gableArt = (g: Gable, tag: string, wall: string) => {
    const outer = rows(g.top, g.eave, g.s, u);
    if (g.hip) D(tri(g.cx, outer, u), url("roof"));
    else {
      const inner = rows(g.top + g.th, g.eave, g.s, u);
      D(tri(g.cx, rows(g.top + g.th + 2 * u, g.eave, g.s, u), u), wall);
      D(tri(g.cx, inner, u) + tri(g.cx, rows(g.top + g.th + 2 * u, g.eave, g.s, u), u), P.trim, true);
      D(tri(g.cx, outer, u) + tri(g.cx, inner, u), url("roof"), true);
      // Cut-outs along the bargeboard
      if (cfg.trim >= 3) inner.forEach((r, i) => i % 3 === 2 && r.h > 4 * u && (R(g.cx - r.h + u, r.y + u, u, u, P.accentDark), R(g.cx + r.h - 2 * u, r.y + u, u, u, P.accentDark)));
    }
    if (xmas && cfg.snow) {
      const cap = g.half + g.ov;
      const top = rows(g.top - cfg.snow * u, g.eave - u, g.s, u, cap);
      D(tri(g.cx, top, u) + tri(g.cx, rows(g.top, g.eave - u, g.s, u, cap), u), P.snowShade, true);
      D(tri(g.cx, top, u) + tri(g.cx, rows(g.top - u, g.eave - u, g.s, u, cap), u), P.snow, true);
    }
    if (xmas && cfg.lights) outer.forEach((r, i) => i % gap === 1 && (light(g.cx - r.h, r.y + u), light(g.cx + r.h - u, r.y + u)));
    // Pendant drops at the eaves and a finial at the top
    if (cfg.trim >= 3 && !g.hip) {
      for (const x of [g.cx - g.half - g.ov + u, g.cx + g.half + g.ov - 2 * u]) {
        R(x, g.eave, u, 3 * u, P.trim);
        R(x - h2, g.eave + 3 * u, 2 * u, u, P.trim);
      }
      if (tag === "main") {
        R(g.cx - h2, g.top - 5 * u - (xmas ? cfg.snow * u : 0), u, 5 * u + (xmas ? cfg.snow * u : 0), P.gold);
        R(g.cx - u, g.top - 6 * u - (xmas ? cfg.snow * u : 0), 2 * u, 2 * u, P.gold);
      }
    }
    if (g.hip) {
      const y = g.top - (xmas ? cfg.snow * u : 0);
      R(g.cx - h2, y - 7 * u, u, 7 * u, P.gold);
      R(g.cx - u, y - 9 * u, 2 * u, 2 * u, P.gold);
    }
  };
  // The horizontal cornice across a gable's foot, with the carved valance under it.
  const cornice = (x0: number, x1: number, y: number, tag: string, capped = false) => {
    R(x0, y - 2 * u, x1 - x0, 2 * u, P.trim);
    if (capped && xmas) R(x0, y - 3 * u, x1 - x0, u, P.snow);
    R(x0, y, x1 - x0, cfg.trim >= 3 ? 4 * u : 3 * u, url("valance"));
    ice(x0, x1, y + 3 * u, tag);
  };

  // ——— The chimney, behind the roof ———
  const C = p.chimney;
  R(C.x, C.y, C.w, p.eave - C.y, url("brick"));
  R(C.x - u, C.y - 2 * u, C.w + 2 * u, 2 * u, P.brickDark);
  if (xmas && cfg.snow) R(C.x - u, C.y - 3 * u, C.w + 2 * u, u, P.snow);

  // ——— The walls ———
  if (p.towerTop < p.eave) {
    R(0, p.towerTop, p.towerR, p.eave - p.towerTop, url("wall"));
    // A little arched window high in the tower, always lit at night
    const tw = { x: Math.round((p.towerR / 2 - 3 * u) / u) * u, y: p.towerTop + 4 * u, w: 6 * u, h: 7 * u };
    R(tw.x - u, tw.y - u, tw.w + 2 * u, tw.h + 2 * u, P.trim);
    R(tw.x, tw.y + u, tw.w, tw.h - u, P.glass);
    R(tw.x + u, tw.y, tw.w - 2 * u, u, P.glass);
    R(tw.x + tw.w / 2 - h2, tw.y, u, tw.h, P.trim);
    panes.push({ room: null, x: tw.x, y: tw.y + u, w: tw.w, h: tw.h - u });
  }
  const holes = [...WINDOWS.map((r) => F.win(r)), ...STACK.map((_, f) => slit(L, f))].map((r) => `M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}Z`).join("");
  D(`M0 ${p.eave}H${p.xr}V${L.top(2)}H${L.W}V${L.bottom}H0Z` + holes, url("wall"), true);
  // Stone foundation, a water table, corner boards and a band at each floor
  R(0, L.bottom - 3 * u, L.W, 6 * u, url("stone"));
  R(0, L.bottom - 4 * u, L.W, u, P.trim);
  R(0, p.towerTop, 2 * u, L.bottom - 4 * u - p.towerTop, P.trim);
  R(L.W - 2 * u, L.top(2), 2 * u, L.bottom - 4 * u - L.top(2), P.trim);
  if (cfg.mode !== "cabin") R(p.towerR - u, p.towerTop, 2 * u, L.bottom - 4 * u - p.towerTop, P.trim);
  if (p.towerTop < p.eave) R(0, p.eave - 2 * u, p.towerR, 2 * u, P.trim);
  for (let f = 0; f < 3; f++) {
    R(0, L.top(f) - 2 * u, f === 2 ? p.xr : L.W, 2 * u, P.trim);
    if (cfg.trim >= 3) R(0, L.top(f), f === 2 ? p.xr : L.W, 2 * u, url("dentil"));
  }

  // ——— Roofs ———
  const wallFill = cfg.mode === "cabin" ? url("wall") : url("gable");
  if (p.side) {
    gableArt(p.side, "side", url("gable"));
    if (p.side.hip) cornice(-u, p.towerR + u, p.towerTop, "tower", true);
  }
  gableArt(p.main, "main", wallFill);
  const m = p.main;
  cornice(m.cx - m.half - u, m.cx + m.half + u, p.eave, "main");
  if (p.side && !p.side.hip) cornice(p.side.cx - p.side.half - u, p.side.cx + p.side.half + u, p.eave, "side");
  // Gable ornament under the apex
  const gt = m.top + m.th + 2 * u;
  if (cfg.mode === "cabin") {
    // Crossed rafter ends above the ridge
    for (let i = 0; i < 4; i++) {
      R(m.cx + i * u, m.top - (i + 1) * u, u, u, P.trim);
      R(m.cx - (i + 1) * u, m.top - (i + 1) * u, u, u, P.trim);
    }
  } else if (cfg.trim >= 2) {
    if (cfg.mode === "lady") for (let i = 0; i < 4; i++) R(m.cx - (i + 1) * u, gt + i * u, (i + 1) * 2 * u, u, i % 2 ? P.trim : P.accentDark);
    else {
      R(m.cx - h2, gt, u, 7 * u, P.trim);
      R(m.cx - 4 * u, gt + 6 * u, 8 * u, u, P.trim);
    }
  }
  // An attic window, lit when someone's in the game room
  const aw = (L.W >= 500 ? 8 : 6) * u;
  const ay = Math.round((gt + (p.eave - gt) * 0.5 - aw / 2) / u) * u;
  if (cfg.mode === "lady") {
    for (let j = 0; j < aw / u; j++) {
      const dy = (j + 0.5) * u - aw / 2;
      const hw = Math.round(Math.sqrt(Math.max(0, (aw / 2 + u) ** 2 - dy * dy)) / u) * u;
      const gw = Math.round(Math.sqrt(Math.max(0, (aw / 2) ** 2 - dy * dy)) / u) * u;
      R(m.cx - hw, ay + j * u, hw * 2, u, P.trim);
      R(m.cx - gw + u, ay + j * u, gw * 2 - 2 * u, u, P.glass);
    }
    R(m.cx - aw / 2 - u, ay - u, aw + 2 * u, u, P.trim);
    R(m.cx - aw / 2 - u, ay + aw, aw + 2 * u, u, P.trim);
  } else {
    R(m.cx - aw / 2 - u, ay - u, aw + 2 * u, aw + 2 * u, P.trim);
    R(m.cx - aw / 2, ay, aw, aw, P.glass);
  }
  R(m.cx - h2, ay, u, aw, P.trim);
  R(m.cx - aw / 2, ay + aw / 2 - h2, aw, u, P.trim);
  panes.push({ room: "games", x: m.cx - aw / 2 + u, y: ay + u, w: aw - 2 * u, h: aw - 2 * u });

  // ——— The terrace: a cornice, then a balustrade ———
  cornice(p.xr, L.W + u, L.top(2), "terrace", true);
  const bx0 = L.unit(1);
  const bx1 = L.unit(1) + L.UW;
  const by = L.feet(3) - 9 * u;
  for (let x = bx0 + 2 * u; x < bx1 - u; x += 3 * u) R(x, by + 2 * u, u, 6 * u, P.trim);
  R(bx0, by, bx1 - bx0, 2 * u, P.trim);
  R(bx0, L.feet(3) - u, bx1 - bx0, u, P.trim);
  R(bx0 - u, by - u, 3 * u, 9 * u, P.trim);
  R(bx1 - 2 * u, by - u, 3 * u, 9 * u, P.trim);
  if (xmas) {
    R(bx0 - u, by - 2 * u, bx1 - bx0 + 2 * u, u, P.snow);
    if (cfg.lights) for (let x = bx0 + 2 * u, i = 0; x < bx1 - 2 * u; x += u, i++) if (i % gap === 0) light(x, by + 2 * u);
  }

  // ——— Windows ———
  const dr = stream(cfg.seed, "dress");
  const kinds = shuffle([...shuffle(["S", "B", "A"], dr), ...shuffle(["SB", "SA", "AB"], dr).slice(0, 1 + Math.round(cfg.dressing * 2))], dr);
  // No awning on the top floor: it would crowd the carved trim under the roof.
  if (kinds[3].includes("A")) {
    const i = kinds.findIndex((k, j) => j < 3 && !k.includes("A"));
    [kinds[3], kinds[i]] = [kinds[i], kinds[3]];
  }
  const bay = pick(["living", "dining", "bedroom", "bath"] as Room[], stream(cfg.seed, "bay"));
  const d = F.door;
  const hood = gable(d.x - 4 * u, d.x + d.w + 4 * u, d.y - (cfg.mode === "cabin" ? 7 : 12) * u, 0.7, u, { ov: u, th: 3 * u });
  const hoodRight = hood.cx + hood.half + hood.ov;
  const cr = stream(cfg.seed, "cat");
  const catRoom = cfg.cat ? pick(WINDOWS.filter((r) => r !== "lobby"), cr) : null;
  const catRight = cr() < 0.5;
  const catInk = { k: pick(CATS, cr), y: "oklch(0.86 0.16 110)", p: "oklch(0.7 0.1 10)" };

  for (const room of WINDOWS) {
    const w = F.win(room);
    const lobby = room === "lobby";
    const isBay = room === bay;
    const kind = isBay ? "" : kinds[FLOOR[room] % kinds.length];
    const spaceL = lobby ? w.x - (d.x + d.w + (cfg.porch === "posts" ? 5 : 3) * u) : (L.UW - w.w) / 2;
    const spaceR = lobby ? L.unit(0) + L.UW - (w.x + w.w) : (L.UW - w.w) / 2;
    const fr = stream(cfg.seed, "flowers" + room);

    // A bay window juts out: angled sides with their own panes, a little roof, a bracketed base.
    let bp = 0;
    if (isBay) {
      bp = Math.max(3 * u, Math.min(6 * u, Math.floor(((L.UW - w.w) / 2 - 2 * u) / u) * u));
      for (const x of [w.x - bp, w.x + w.w]) {
        R(x, w.y - u, bp, w.h + 2 * u, P.bodyDark);
        R(x + h2, w.y + u, bp - u, w.h - 2 * u, P.trim);
        R(x + u, w.y + 2 * u, bp - 2 * u, w.h - 4 * u, P.glass);
        panes.push({ room, x: x + u, y: w.y + 2 * u, w: bp - 2 * u, h: w.h - 4 * u });
      }
      const rx = w.x - bp - u;
      const rw = w.w + 2 * bp + 2 * u;
      for (let i = 0; i < 5; i++) R(rx + (4 - i) * u, w.y - 6 * u + i * u, rw - 2 * (4 - i) * u, u, i % 2 ? P.roofDark : P.roof);
      R(rx, w.y - u, rw, u, P.trim);
      if (xmas) R(rx + 4 * u, w.y - 7 * u, rw - 8 * u, u, P.snow);
      ice(rx, rx + rw, w.y, "bay");
      for (let i = 0; i < 4; i++) R(w.x - bp + i * u, w.y + w.h + 2 * u + i * u, w.w + 2 * bp - 2 * i * u, u, i === 0 ? P.trim : P.bodyDark);
      R(w.x - bp - u, w.y + w.h, w.w + 2 * bp + 2 * u, 2 * u, P.trim);
    }

    // Curtains, tied back
    for (const right of [false, true]) {
      const x0 = right ? w.x + w.w - 7 * u : w.x + 2 * u;
      const tie = w.y + Math.round((w.h * 0.58) / u) * u;
      R(x0, w.y + 2 * u, 5 * u, tie - w.y - 2 * u, CURTAIN[room]);
      R(right ? x0 + 2 * u : x0, tie + u, 3 * u, w.y + w.h - 3 * u - tie, CURTAIN[room]);
      R(right ? x0 + u : x0, w.y + w.h - 4 * u, 4 * u, 2 * u, CURTAIN[room]);
      R(right ? x0 + 2 * u : x0, tie, 3 * u, u, "oklch(0.8 0.12 85)");
    }
    if (room === catRoom) pix(CAT, catRight ? w.x + w.w - 9 * u - 7 * u : w.x + 9 * u, w.y + w.h - 2 * u - 9 * u, catInk, catRight);
    // Frame, mullions, sill
    R(w.x, w.y, w.w, 2 * u, P.trim);
    R(w.x, w.y + w.h - 2 * u, w.w, 2 * u, P.trim);
    R(w.x, w.y, 2 * u, w.h, P.trim);
    R(w.x + w.w - 2 * u, w.y, 2 * u, w.h, P.trim);
    if (lobby) for (const f of [1 / 3, 2 / 3]) R(Math.round((w.x + w.w * f) / u) * u - h2, w.y, u, w.h, P.trim);
    else R(Math.round((w.x + w.w / 2) / u) * u - h2, w.y, u, w.h, P.trim);
    if (cfg.trim >= 2 && cfg.mode !== "cabin") R(w.x, w.y + 8 * u, w.w, u, P.trim);
    if (!isBay) {
      R(w.x - 2 * u, w.y + w.h, w.w + 4 * u, 2 * u, P.trim);
      R(w.x - u, w.y + w.h + 2 * u, w.w + 2 * u, u, P.trimDark);
    }
    if (xmas) R(w.x - 2 * u - (isBay ? bp : 0), w.y + w.h - u, w.w + 4 * u + (isBay ? 2 * bp : 0), u, P.snow);

    // Shutters, with louvres; a cabin's have hearts cut out
    if (kind.includes("S"))
      for (const [space, right] of [[spaceL, false], [spaceR, true]] as const) {
        const sw = Math.min(8 * u, Math.floor((space - 2 * u) / u) * u);
        if (sw < 3 * u) continue;
        const x = right ? w.x + w.w + u : w.x - u - sw;
        R(x, w.y, sw, w.h, P.accentDark);
        R(x + u, w.y + u, sw - 2 * u, w.h - 2 * u, P.accent);
        for (let y = w.y + 3 * u; y < w.y + w.h - 2 * u; y += 2 * u) R(x + u, y, sw - 2 * u, h2, P.accentDark);
        if (cfg.mode === "cabin" && sw >= 5 * u) pix(["k.k", "kkk", ".k."], x + sw / 2 - 1.5 * u, w.y + 3 * u, { k: P.body });
      }
    // A window box with flowers, or firs and berries at Christmas
    if (kind.includes("B")) {
      const bx = w.x - u;
      const by = w.y + w.h + 2 * u;
      for (let x = bx; x < bx + w.w + 2 * u; x += u) {
        if (fr() > 0.3 + 0.65 * cfg.flowers) continue;
        const hgt = 1 + Math.floor(fr() * 3);
        R(x, by - hgt * u, u, hgt * u, xmas ? pick(P.fir, fr) : pick(P.leaf, fr));
        if (fr() < 0.45) R(x, by - (hgt + 1) * u, u, u, xmas ? (fr() < 0.6 ? P.berry : P.snow) : pick(P.blooms, fr));
      }
      R(bx, by, w.w + 2 * u, 4 * u, cfg.mode === "cabin" ? P.wood : P.trim);
      R(bx, by + 3 * u, w.w + 2 * u, u, cfg.mode === "cabin" ? P.woodDark : P.trimDark);
    }
    // A striped awning with a scalloped edge, or else a crown over the window
    if (kind.includes("A")) {
      const ax = Math.max(w.x - 2 * u, lobby ? hoodRight + u : -Infinity);
      const aw = w.x + w.w + 2 * u - ax;
      const ay = w.y - 7 * u;
      for (let x = ax, i = 0; x < ax + aw; x += 3 * u, i++) {
        const sw = Math.min(3 * u, ax + aw - x);
        R(x, ay, sw, 5 * u, i % 2 ? P.trim : P.accent);
        R(x + h2, ay + 5 * u, sw - u, u, i % 2 ? P.trim : P.accent);
      }
      R(ax - u, ay - u, aw + 2 * u, u, P.accentDark);
      if (xmas) R(ax - u, ay - 2 * u, aw + 2 * u, u, P.snow);
    } else if (cfg.trim >= 2 && !isBay) {
      R(w.x - 2 * u, w.y - 3 * u, w.w + 4 * u, 2 * u, P.trim);
      if (cfg.trim >= 3 && cfg.mode === "lady") {
        D(tri(w.x + w.w / 2, rows(w.y - 7 * u, w.y - 3 * u, 0.12, u, w.w / 2 + 2 * u), u), P.trim);
        R(w.x + w.w / 2 - u, w.y - 5 * u, 2 * u, u, P.accent);
      } else if (cfg.trim >= 3) R(w.x + w.w / 2 - 2 * u, w.y - 5 * u, 4 * u, 4 * u, P.trim);
      if (xmas) R(w.x - 2 * u, w.y - 4 * u, w.w + 4 * u, u, P.snow);
    }
  }
  // The stair tower's windows
  STACK.forEach((_, f) => {
    const s = slit(L, f);
    R(s.x, s.y, s.w, u, P.trim);
    R(s.x, s.y + s.h - u, s.w, u, P.trim);
    R(s.x, s.y, u, s.h, P.trim);
    R(s.x + s.w - u, s.y, u, s.h, P.trim);
    if (cfg.mode === "lady") {
      R(s.x + u, s.y + u, u, u, P.trim);
      R(s.x + s.w - 2 * u, s.y + u, u, u, P.trim);
    }
    R(s.x - u, s.y + s.h, s.w + 2 * u, u, P.trim);
  });

  // ——— The front door, under its porch roof ———
  const f0 = L.feet(0);
  if (cfg.porch === "posts")
    for (const px of [d.x - 5 * u, d.x + d.w + 3 * u]) {
      R(px, hood.eave + 2 * u, 2 * u, f0 + 6 * u - hood.eave - 2 * u, P.trim);
      R(px - h2, hood.eave + 2 * u, 3 * u, u, P.trim);
      R(px - h2, Math.round((hood.eave + f0) / 2 / u) * u, 3 * u, u, P.trim);
    }
  R(d.x - 2 * u, d.y - 2 * u, d.w + 4 * u, d.h + 2 * u, P.trim);
  if (cfg.mode !== "cabin") {
    R(d.x - 2 * u, d.y - 6 * u, d.w + 4 * u, 4 * u, P.trim);
    R(d.x, d.y - 5 * u, d.w, 2 * u, P.glass);
    panes.push({ room: null, x: d.x, y: d.y - 5 * u, w: d.w, h: 2 * u });
  }
  R(d.x, d.y, d.w, d.h, P.accent);
  const pw = (d.w - 6 * u) / 2;
  for (const [py, ph] of [[3, 8], [13, 10]])
    for (const px of [d.x + 2 * u, d.x + 4 * u + pw]) {
      R(px, d.y + py * u, pw, ph * u, P.accentDark);
      R(px + u, d.y + (py + 1) * u, pw - u, (ph - 1) * u, P.accentLight);
    }
  R(d.x + d.w - 3 * u, d.y + 12 * u, 2 * u, 2 * u, P.gold);
  if (xmas) pix(WREATH, d.x + d.w / 2 - 4 * u, d.y + 2 * u, { G: P.fir[0], H: P.fir[1], r: P.berry, R: P.berry });
  gableArt(hood, "hood", url("gable"));
  cornice(hood.cx - hood.half - hood.ov, hood.cx + hood.half + hood.ov, hood.eave + 2 * u, "hood");
  if (cfg.porch === "hood")
    for (const [x, dir] of [[hood.cx - hood.half, 1], [hood.cx + hood.half - u, -1]] as const)
      for (let i = 0; i < 3; i++) R(dir > 0 ? x : x - (2 - i) * u, hood.eave + 2 * u + i * u, (3 - i) * u, u, P.trim);
  // A lantern by the door
  const lx = d.x - (cfg.porch === "posts" ? 10 : 8) * u;
  const ly = d.y + 4 * u;
  pix(LANTERN, lx, ly, { k: P.metal, L: WARM });
  lamps.push({ x: lx + 2 * u, y: ly + 3.5 * u });
  // Steps, swept in the middle, and a mat
  for (let i = 0; i < 3; i++) {
    const sx = d.x - 2 * u - 2 * u * i;
    const sw = d.w + 4 * u + 4 * u * i;
    const sy = f0 + 3 * u * i;
    R(sx, sy, sw, 3 * u, P.stone);
    R(sx, sy, sw, u, P.stoneLight);
    R(sx, sy + 3 * u - h2, sw, h2, P.stoneDark);
    if (xmas) {
      R(sx, sy - u, 2 * u, u, P.snow);
      R(sx + sw - 2 * u, sy - u, 2 * u, u, P.snow);
    }
  }
  R(d.x + 2 * u, f0, d.w - 4 * u, u, P.accentDark);

  // ——— Ivy up one corner, around the windows ———
  if (cfg.ivy > 0) {
    const ir = stream(cfg.seed, "ivy");
    const left = ir() < 0.5;
    const glass = [...WINDOWS.map((r) => F.win(r)), ...STACK.map((_, f) => slit(L, f)), { x: d.x - 2 * u, y: d.y - 6 * u, w: d.w + 4 * u, h: d.h + 6 * u }];
    const hit = (x: number, y: number) => glass.some((g) => x + 2 * u > g.x && x < g.x + g.w && y + 2 * u > g.y && y < g.y + g.h);
    const lo = left ? 0 : L.W - 12 * u;
    const hi = left ? 12 * u : L.W - u;
    const top = L.bottom - 4 * u - cfg.ivy * (L.bottom - 4 * u - (left ? p.towerTop : L.top(2)) - 2 * u);
    let sx = left ? 2 * u : L.W - 4 * u;
    for (let y = L.bottom - 5 * u; y > top; y -= u) {
      const up = (L.bottom - y) / (L.bottom - top);
      const r = ir();
      sx = Math.min(hi - u, Math.max(lo, sx + (r < 0.3 ? -u : r > 0.7 ? u : 0)));
      if (!hit(sx, y)) R(sx, y, u, u, P.stem);
      const leaves = ir() < 0.95 - up * 0.55 ? 1 + Math.floor(ir() * 3) : 0;
      for (let j = 0; j < leaves; j++) {
        const lx = Math.min(hi - 2 * u, Math.max(lo, sx + Math.round(ir() * 8 - 4) * u));
        const ly = y + Math.round(ir() * 2 - 1) * u;
        if (!hit(lx, ly)) R(lx, ly, 2 * u, 2 * u, pick(P.leaf, ir));
      }
    }
  }

  // ——— The street: pots, a bench under the big window, a mailbox ———
  const base = L.bottom + 6 * u;
  const pr = stream(cfg.seed, "pots");
  const stepsL = d.x - 6 * u;
  const stepsR = d.x + d.w + 6 * u;
  for (const x of [stepsR + 2 * u, stepsL - 8 * u, stepsR + 10 * u].slice(0, cfg.pots)) {
    const kind = xmas ? "fir" : pick(["bush", "grass", "ball"] as const, pr);
    if (kind === "fir")
      [8, 6, 4, 2].forEach((wd, i) => {
        R(x + 3 * u - (wd / 2) * u, base - 6 * u - i * 2 * u, wd * u, 2 * u, P.fir[i % 2]);
        if (xmas) R(x + 3 * u - (wd / 2) * u, base - 7 * u - i * 2 * u, u, u, P.snow);
      });
    else if (kind === "bush") {
      R(x - u, base - 9 * u, 8 * u, 5 * u, P.leaf[1]);
      R(x, base - 10 * u, 6 * u, u, P.leaf[1]);
      for (let i = 0; i < 5; i++) R(x - u + Math.floor(pr() * 7) * u, base - 10 * u + Math.floor(pr() * 5) * u, u, u, pick(P.blooms, pr));
    } else if (kind === "grass") for (let i = 0; i < 6; i++) R(x + i * u, base - 6 * u - Math.floor(pr() * 5) * u, u, 10 * u, pick(P.leaf, pr));
    else {
      R(x + 2.5 * u, base - 8 * u, u, 4 * u, P.stem);
      R(x, base - 13 * u, 6 * u, 5 * u, P.leaf[0]);
      R(x + u, base - 14 * u, 4 * u, 7 * u, P.leaf[0]);
    }
    R(x, base - 4 * u, 6 * u, 4 * u, P.pot);
    R(x - u, base - 5 * u, 8 * u, u, P.potLight);
  }
  const lw = F.win("lobby");
  if (cfg.bench && lw.w >= 40 * u) {
    const bw = 16 * u;
    const bx = lw.x + lw.w - bw - 4 * u;
    R(bx + u, base - 5 * u, u, 5 * u, P.metal);
    R(bx + bw - 2 * u, base - 5 * u, u, 5 * u, P.metal);
    R(bx, base - 6 * u, bw, 2 * u, P.wood);
    R(bx, base - 4 * u, bw, u, P.woodDark);
    R(bx + u, base - 10 * u, u, 4 * u, P.woodDark);
    R(bx + bw - 2 * u, base - 10 * u, u, 4 * u, P.woodDark);
    R(bx + u, base - 10 * u, bw - 2 * u, u, P.wood);
    R(bx + u, base - 8 * u, bw - 2 * u, u, P.wood);
    if (xmas) R(bx, base - 7 * u, bw, u, P.snow);
  }
  const mx = L.W - 16 * u;
  R(mx + 3 * u, base - 10 * u, u, 10 * u, P.woodDark);
  R(mx, base - 14 * u, 7 * u, 4 * u, P.accent);
  R(mx, base - 14 * u, 7 * u, u, P.accentDark);
  R(mx + 7 * u, base - 15 * u, u, 3 * u, P.berry);
  if (xmas) R(mx, base - 15 * u, 7 * u, u, P.snow);

  // Smoke from the chimney
  const smoke = [0, 1.4, 2.8].map((delay) => (
    <rect key={delay} className="ap-puff" x={C.x + C.w / 2 - 2 * u} y={C.y - 6 * u} width={4 * u} height={4 * u} style={{ fill: tone([0.9, 0.01, 250], n * 0.5), animationDelay: `${delay}s` }} />
  ));
  return { defs, out, bulbs, panes, lamps, smoke };
}

const glow = (a: number) => `oklch(0.86 0.13 80 / ${a})`;

/** The front of the house. `lit` says which rooms have someone in them; their windows glow. */
export function CozyFacade({ cfg, L, F, xmas, dark, lit }: { cfg: HouseConfig; L: Section; F: Front; xmas: boolean; dark: boolean; lit: Partial<Record<Room, boolean>> }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const n = xmas ? cfg.night : dark ? cfg.night * 0.8 : 0;
  const art = useMemo(() => draw(cfg, L, F, n, xmas, id), [cfg, L, F, n, xmas, id]);
  const g = cfg.glow * Math.min(1, n * 1.6);
  const u = L.u;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ zIndex: 850 }}>
      {/* Lights off in an empty room, at night */}
      {WINDOWS.map((r) => {
        const w = F.win(r);
        return (
          <div
            key={r}
            className={`absolute bg-[oklch(0.2_0.04_265/0.72)] transition-opacity duration-500 ease-out ${!lit[r] && (xmas || dark) ? "opacity-100" : "opacity-0"}`}
            style={{ left: w.x, top: w.y, width: w.w, height: w.h }}
          />
        );
      })}
      <svg className="absolute top-0 left-0 overflow-visible" width={L.W} height={L.bottom} shapeRendering="crispEdges">
        <defs>{art.defs}</defs>
        {art.out}
        <g className="ap-tw-a">{art.bulbs.map((b, i) => i % 2 === 0 && <rect key={i} x={b.x} y={b.y} width={u} height={2 * u} style={{ fill: b.c }} />)}</g>
        <g className="ap-tw-b">{art.bulbs.map((b, i) => i % 2 === 1 && <rect key={i} x={b.x} y={b.y} width={u} height={2 * u} style={{ fill: b.c }} />)}</g>
        {art.smoke}
      </svg>
      {g > 0 && (
        <>
          {/* Warm light around each lit window and spilling down the wall under it */}
          {WINDOWS.map((r) => {
            const w = F.win(r);
            return (
              <div key={r} className={`absolute transition-opacity duration-500 ease-out ${lit[r] ? "opacity-100" : "opacity-0"}`} style={{ left: w.x, top: w.y, width: w.w, height: w.h }}>
                <div className="absolute inset-0 mix-blend-screen" style={{ boxShadow: `0 0 ${14 * g}px ${3 * g}px ${glow(0.4 * g)}` }} />
                <div
                  className="absolute mix-blend-screen"
                  style={{ left: "-12%", right: "-12%", top: "100%", height: 18 * u, background: `radial-gradient(ellipse 50% 100% at 50% 0, ${glow(0.42 * g)}, transparent)` }}
                />
              </div>
            );
          })}
          {art.panes.map((pn, i) => (
            <div
              key={i}
              className={`absolute transition-opacity duration-500 ease-out ${pn.room === null || lit[pn.room] ? "opacity-100" : "opacity-0"}`}
              style={{ left: pn.x, top: pn.y, width: pn.w, height: pn.h, background: `oklch(0.82 0.12 80 / ${0.35 + 0.55 * g})` }}
            />
          ))}
          {art.lamps.map((l, i) => (
            <div
              key={i}
              className="absolute rounded-full mix-blend-screen"
              style={{ left: l.x - 16 * u, top: l.y - 16 * u, width: 32 * u, height: 32 * u, background: `radial-gradient(closest-side, ${glow(0.55 * g)}, transparent)` }}
            />
          ))}
        </>
      )}
    </div>
  );
}
