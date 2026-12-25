// The ships, the troopers and the costumes, hand-drawn here on a pixel grid as a homage to the original
// trilogy: the battle station with its dish and trench, the long dagger of the fleet's flagship, the
// twin-wing fighters, the X-wing, white-armoured troopers and the rebels' fleet troopers.
import type { Outfit } from "@/components/claude-critters/outfits";

export type Rand = () => number;
/** A seeded random: the same seed draws the same station and plays the same battle. */
export function mulberry(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Hull greys sit in the middle of the lightness range, so the ships read on the light page and the dark one.
export const INK: Record<string, string> = {
  k: "var(--clawd-ink)",
  a: "oklch(0.84 0.008 255)",
  b: "oklch(0.72 0.01 255)",
  c: "oklch(0.6 0.012 255)",
  e: "oklch(0.46 0.014 255)",
  w: "oklch(0.97 0.004 90)",
  s: "oklch(0.68 0.008 255)",
  r: "oklch(0.6 0.19 28)",
  n: "oklch(0.38 0.07 255)",
  y: "oklch(0.93 0.14 95)",
  o: "oklch(0.8 0.16 62)",
  g: "oklch(0.86 0.21 145)",
  // Deep shadow, lit windows, engine glow, a trooper's tube stripes.
  D: "oklch(0.3 0.012 260)",
  Y: "oklch(0.93 0.07 95)",
  V: "oklch(0.86 0.11 230)",
  U: "oklch(0.58 0.14 252)",
};

/** One path per colour, so a scaled or rotated sprite shows no seams between its pixels. */
export function paths(rows: string[], y0 = 0) {
  const by = new Map<string, string>();
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const ch = row[x];
      if (ch === "." || ch === " ") {
        x++;
        continue;
      }
      let j = x;
      while (j + 1 < row.length && row[j + 1] === ch) j++;
      const w = j - x + 1.02;
      by.set(ch, (by.get(ch) ?? "") + `M${x} ${y + y0}h${w}v1.02h${-w}z`);
      x = j + 1;
    }
  });
  return [...by].map(([ch, d]) => `<path d="${d}" style="fill:${INK[ch] ?? ch}"/>`).join("");
}
/** Rings a sprite in ink, so it holds up on the light page as well as in space. */
export function outline(rows: string[], ink = "k") {
  const W = Math.max(...rows.map((r) => r.length)) + 2;
  const g = Array.from({ length: rows.length + 2 }, (_, y) => Array.from({ length: W }, (_, x) => rows[y - 1]?.[x - 1] ?? "."));
  const filled = (x: number, y: number) => {
    const ch = g[y]?.[x];
    return ch !== undefined && ch !== "." && ch !== "~";
  };
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < W; x++) if (g[y][x] === "." && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) g[y][x] = "~";
  return g.map((row) => row.join("").replaceAll("~", ink));
}
export function draw(rows: string[], px: number) {
  const w = Math.max(...rows.map((r) => r.length));
  return `<svg width="${w * px}" height="${rows.length * px}" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" overflow="visible" style="display:block">${paths(rows)}</svg>`;
}

/** The battle station: a grey sphere lit from the top left, panelled, with lit windows on its dark side, the
 * dish in the north, and the trench round the equator. The weak spot is the port in the trench. */
export function station(r: Rand, D = 35) {
  const c = (D - 1) / 2;
  const R = D / 2 - 0.2;
  const trench = Math.round(c);
  const dish = { x: c + D * 0.2, y: c - D * 0.21, r: D * 0.16 };
  const port = { x: Math.round(c + D * 0.14), y: trench };
  const panel = Array.from({ length: Math.ceil(D / 2) }, () => Array.from({ length: Math.ceil(D / 3) }, () => r()));
  const g = Array.from({ length: D }, (_, y) =>
    Array.from({ length: D }, (_, x) => {
      const dx = x - c;
      const dy = y - c;
      const d = Math.hypot(dx, dy);
      if (d > R) return ".";
      if (d > R - 1) return "k";
      if (x === port.x && y === trench) return "y";
      if (y === trench) return "D";
      const lit = -(dx * 0.62 + dy * 0.78) / R;
      let tone = lit > 0.35 ? 0 : lit > -0.15 ? 1 : lit > -0.55 ? 2 : 3;
      const p = panel[y >> 1][Math.floor(x / 3)];
      if (p < 0.22) tone = Math.min(3, tone + 1);
      else if (p > 0.86) tone = Math.max(0, tone - 1);
      const dd = Math.hypot(x - dish.x, y - dish.y);
      // The dish is a bowl: dark rim, its far side lit, a focus in the middle.
      if (dd < dish.r) return dd < 1.1 ? "D" : dd > dish.r - 1 ? "e" : x - dish.x + (y - dish.y) > 0 ? "b" : "c";
      if (tone >= 2 && r() < 0.045) return "Y";
      return "abce"[tone];
    }).join(""),
  );
  return { rows: g, W: D, H: D, D, body: { x: c + 0.5, y: c + 0.5 }, port: { x: port.x + 0.5, y: port.y + 0.5 } };
}

/** The destroyer, nose to the right, seen from a little above: the long wedge of its deck, the darker wall of
 * its flank with lit windows and green guns along the keel, the stepped superstructure, the bridge tower with
 * its two domes at the stern, engines glowing blue. It's the fleet's flagship: long, thin as a dagger, its
 * deck a city of lights. */
export function cruiser(r: Rand) {
  const L = 104;
  const up = 5;
  const H = up + 12;
  const g = Array.from({ length: H }, () => Array<string>(L).fill("."));
  const set = (x: number, y: number, ch: string) => {
    if (x >= 0 && x < L && y >= 0 && y < H) g[y][x] = ch;
  };
  const top = (x: number) => up + Math.round(1 + 5 * (x / (L - 1)));
  const deck = (x: number) => up + Math.round(7 - x / (L - 1));
  const keel = (x: number) => deck(x) + Math.max(1, Math.round(2 * (1 - x / (L - 1))));
  const emitters: [number, number][] = [];
  for (let x = 0; x < L; x++) {
    const mid = (top(x) + deck(x)) / 2;
    for (let y = top(x); y < deck(x); y++) {
      let ch = y === top(x) ? "a" : r() < 0.1 ? "c" : "b";
      if (x > 8 && x < L * 0.75 && Math.abs(y - mid) < 1.6) ch = r() < 0.08 ? "Y" : r() < 0.4 ? "a" : r() < 0.3 ? "c" : "b";
      set(x, y, ch);
    }
    for (let y = deck(x); y < keel(x); y++) set(x, y, r() < 0.06 ? "Y" : "e");
    if (x % 8 === 5 && x < L * 0.8) {
      set(x, keel(x) - 1, "g");
      emitters.push([x + 1, keel(x) + 1]);
    }
  }
  // The bridge tower: a neck, the wide bridge with its windows, the two domes.
  const [n0, n1, b0, b1] = [9, 12, 7, 14];
  const by = up - 3;
  for (let y = by + 1; y <= top(n1); y++) for (let x = n0; x < n1; x++) set(x, y, "b");
  for (let x = b0; x < b1; x++) set(x, by, "a");
  for (const x of [b0 + 1, b1 - 2]) set(x, by - 1, "a");
  // Engines at the stern.
  for (let y = top(0) + 1; y < keel(0); y += 2) {
    set(0, y, "V");
    set(1, y, "w");
  }
  return {
    rows: outline(g.map((row) => row.join(""))),
    L: L + 2,
    H: H + 2,
    emitters,
    hangar: [Math.round(L * 0.42) + 1, keel(Math.round(L * 0.42)) + 1] as [number, number],
    stern: [2, Math.round((top(0) + keel(0)) / 2) + 1] as [number, number],
    /** The underside at column `gx` of the outlined grid, as a row of it. */
    keelAt: (gx: number) => keel(Math.min(L - 1, Math.max(0, Math.round(gx) - 1))) + 1,
  };
}

/** The X-wing, nose to the right, wings open: the long white nose with its red stripe, the canopy and the
 * little astromech behind it, the wings angled up and down to the stern with their red markings, cannons
 * reaching forward from the wingtips, engines glowing at the back. */
const XWING = [
  "..wrrwwwwwwwwwwwsk........",
  "...wrw....................",
  "ooeewwrw..................",
  "ooeewwwwww.Uw..nn.........",
  "..wwwwwwwwwwwwwnnnwwww....",
  "..wrrrrrrrrrrwwwwwwwwwwwwk",
  "..ssssssssssssssssssss....",
  "ooeewwwwww................",
  "ooeewwrw..................",
  "...wrw....................",
  "..wrrwwwwwwwwwwwsk........",
];
/** An X-wing; the whole squadron wears red. */
export const fighter = (stripe = "r") => outline(XWING.map((row) => row.replaceAll("r", stripe)));

/** The twin-wing fighter, head on: the ball cockpit with its many-paned window between two tall wings. It
 * doesn't turn to its path; it slides. */
/** The TIE before its outline, so a kill can draw its wings and its ball apart. */
export const TIE = [
  ".b.............b.",
  "bDb...........bDb",
  "bDb...........bDb",
  "bDb....aaa....bDb",
  "bDb...abbba...bDb",
  "bDb..abDDDba..bDb",
  "bDbaaabDeDbaaabDb",
  "bDb..abDDDba..bDb",
  "bDb...abbba...bDb",
  "bDb....aaa....bDb",
  "bDb...........bDb",
  "bDb...........bDb",
  ".b.............b.",
];
export const INTERCEPTOR = outline(TIE);

// The trooper: a critter in white armour and helmet, dark eye lenses, the frown of its grille and the blue
// tubes beside it, blaster forward. Same grid as a Claude (body x 2–13),
// two helmet rows on top, so 36px tall at 3px a pixel. Its feet are at the bottom middle, x 8.
export const TROOPER = {
  body: [
    "....wwwwwwww.......",
    "...wwwwwwwwww......",
    "..eeeeeeeeeeee.....",
    "..wkkkwwwwkkkw.....",
    "..wwkkwwwwkkww.....",
    "..wUwwskkswwUw.....",
    "wwwwwwwwwwwwwwkkkkk",
    "wwwkwwwwwwwkwwwk...",
    "..ssssssssssss.....",
    "..wwwwwwwwwwww.....",
  ],
  still: ["...w.w....w.w...", "...s.s....s.s..."],
  a: ["...w.w....w.w...", ".....s......s..."],
  b: ["...w.w....w.w...", "...s......s....."],
};
export function trooperSvg(px = 3) {
  const leg = (rows: string[], cls: string) => `<g class="${cls}">${paths(rows, 10)}</g>`;
  return `<svg width="${19 * px}" height="${12 * px}" viewBox="0 0 19 12" shape-rendering="crispEdges" overflow="visible" style="display:block">${paths(TROOPER.body)}${leg(TROOPER.still, "sw-legs-still")}${leg(TROOPER.a, "sw-legs-a")}${leg(TROOPER.b, "sw-legs-b")}</svg>`;
}

/** What a Claude wears to fight back: a hood up, a tunic and a belt. Its blade is drawn apart, to glow. */
export const ROBE: Outfit = {
  name: "in a hooded robe",
  layers: [
    { at: [3, -2], px: ["mmmmmmmmmm"] },
    { at: [1, -1], px: ["mmmmmmmmmmmmmm"] },
    { at: [1, 0], px: ["m............m", "m............m", "m............m"] },
    { at: [2, 6], px: ["mmmmmmmmmmmm", "tttttttttttt"] },
  ],
};

/** What the rest wear to join the rebels, as the fleet troopers do: a black helmet with its white band and
 * an antenna, a black vest over a pale blue shirt, a silver belt. Their blasters are drawn apart. */
export const REBEL: Outfit = {
  name: "in a rebel fleet trooper's helmet and vest",
  layers: [
    { at: [12, -5], px: ["s", "s"] },
    { at: [4, -3], px: ["kkkkkkkk"] },
    { at: [3, -2], px: ["kkkkkkkkkk"] },
    { at: [2, -1], px: ["wwwwwwwwwwww"] },
    { at: [2, 5], px: ["kkkcccccckkk", "kkkcccccckkk", "ssssssssssss"] },
  ],
};
/** A rebel's blaster pistol, held at the hand and pointing the way the Claude faces: dark, a silver muzzle. */
export const GUN = 7;
export const gunSvg = (px = 3) =>
  `<svg width="${GUN * px}" height="${3 * px}" viewBox="0 0 ${GUN} 3" shape-rendering="crispEdges" style="display:block">${paths(["eeeeeaw", "ee.....", "e......"])}</svg>`;

export const BLADE = { blue: "oklch(0.74 0.16 240)", green: "oklch(0.84 0.2 145)" };
export const BOLT = { red: "oklch(0.66 0.24 27)", green: "oklch(0.86 0.22 145)", orange: "oklch(0.8 0.17 60)" };
