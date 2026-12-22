// What each section's Claude wears, drawn on the same pixel grid as the body (16×10, x 0–15, y 0–9;
// the body is x 2–13, its arms x 0–15 on rows 4–5). Things above the head have negative y, things
// held out to the side go past 0 or 15. "." is empty; the letters are PAINT colors.

export const PAINT: Record<string, string> = {
  k: "var(--clawd-ink)", // near-black, lifted a little in dark mode so it doesn't vanish
  w: "#f6f3ec",
  u: "#e9e1cc", // newsprint
  s: "#a19d96",
  d: "#6e6a63",
  r: "#d94a4a",
  b: "#4a74d9",
  c: "#93c4ef",
  n: "#2c3f86",
  y: "#f2c14e",
  m: "#8a5a35",
  t: "#e0b878",
  h: "#ee7aa6",
  g: "#5fa55a",
};

type Layer = { at: [number, number]; px: string[] };
export type Outfit = { name: string; layers: Layer[]; sleepy?: boolean };

export const OUTFITS: Record<string, Outfit> = {
  press: {
    name: "in a flat cap, with the paper",
    layers: [
      { at: [5, -3], px: ["ssssss"] },
      { at: [3, -2], px: ["sssssssssss"] },
      { at: [2, -1], px: ["ssssssssssssddd"] },
      { at: [-3, 2], px: ["uuu", "sds", "uuu", "usu", "uuu", "usu"] },
    ],
  },
  "work-heading": {
    name: "in a beret, with a brush",
    layers: [
      { at: [8, -3], px: ["r"] },
      { at: [4, -2], px: ["rrrrrrrr"] },
      { at: [1, -1], px: ["rrrrrrrrrrrr"] },
      { at: [16, 0], px: ["....b", "...s.", "..m..", ".m...", "m...."] },
    ],
  },
  "games-heading": {
    name: "with a controller",
    layers: [{ at: [2, 5], px: [".sskssssrss.", "sskkkssssbss", "ssskssssssss", "ss........ss"] }],
  },
  "testimonials-heading": {
    name: "in reading glasses",
    layers: [
      { at: [1, 1], px: [".kkkkk..kkkkk.", "kk...kkkk...kk", ".k...k..k...k.", ".kkkkk..kkkkk."] },
      { at: [6, -6], px: ["hh.hh", "hhhhh", ".hhh.", "..h.."] },
    ],
  },
  "places-heading": {
    name: "in a tie, with a briefcase",
    layers: [
      { at: [6, 4], px: ["wnnw", ".nn.", ".nn.", ".nn."] },
      { at: [14, 6], px: [".mmm.", "mmymm", "mmmmm", "mmmmm"] },
    ],
  },
  "education-heading": {
    name: "in a mortarboard",
    layers: [
      { at: [4, -3], px: ["kkkkykkk"] },
      { at: [1, -2], px: ["kkkkkkkkkkkkkk"] },
      { at: [4, -1], px: ["kkkkkkkk"] },
      { at: [15, -2], px: ["y.", "y.", "y.", "y.", "yy"] },
    ],
  },
  "activity-heading": {
    name: "in a straw hat, with a watering can",
    layers: [
      { at: [6, -4], px: ["tttt"] },
      { at: [5, -3], px: ["tttttt", "mmmmmm"] },
      { at: [1, -1], px: ["tttttttttttttt"] },
      { at: [16, 4], px: ["bbb..b", "bbbbb.", "bbb...", "bbb..c", "......", ".....c"] },
    ],
  },
  "book-heading": {
    name: "in a headset",
    layers: [
      { at: [5, -2], px: ["kkkkkk"] },
      { at: [3, -1], px: ["kk......kk"] },
      { at: [1, 0], px: ["kk..........kk", "kk..........kk", "kk..........kk", ".k"] },
      { at: [3, 4], px: ["kks"] },
    ],
  },
  footer: {
    name: "in a nightcap, asleep",
    sleepy: true,
    layers: [
      { at: [13, -5], px: ["yy", "yy"] },
      { at: [9, -4], px: ["bbbb"] },
      { at: [6, -3], px: ["bbcbbcb"] },
      { at: [3, -2], px: ["bbbbbbbbbb"] },
      { at: [2, -1], px: ["cccccccccccc"] },
      { at: [16, -9], px: ["bbbbb", "...b.", "..b..", ".b...", "bbbbb"] },
    ],
  },
};

/** How many pixels the outfit reaches above the head. */
export const reach = (o?: Outfit) => (o ? Math.max(0, ...o.layers.map((l) => -l.at[1])) : 0);
