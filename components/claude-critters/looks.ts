// All 22 looks a Claude can wear: each section's own 10 (outfits.ts), and 12 more on the same 16×10
// grid, each with a line of its own. None are copied from anywhere; they're drawn for this site.
import { SPOTS } from "./lines";
import { OUTFITS, type Outfit } from "./outfits";

export type Look = { id: string; home: string; outfit?: Outfit; line: string };

const NEW: Record<string, Outfit & { home: string; line: string }> = {
  santa: {
    home: "top",
    name: "in a Santa hat, with a present",
    line: "Yes, the Santa hat is year-round. It’s a good hat.",
    layers: [
      { at: [12, -5], px: ["rrr"] },
      { at: [8, -4], px: ["rrrrrr"] },
      { at: [5, -3], px: ["rrrrrrrr"] },
      { at: [3, -2], px: ["rrrrrrrrrr"] },
      { at: [1, -1], px: ["wwwwwwwwwwwwww"] },
      { at: [15, -4], px: ["ww", "ww"] },
      { at: [14, 4], px: ["..y..", "bbybb", "yyyyy", "bbybb", "bbybb"] },
    ],
  },
  party: {
    home: "top",
    name: "in a party hat, with a balloon",
    line: "Every merged pull request gets a party hat. I have a drawer of them.",
    layers: [
      { at: [7, -5], px: ["..y..", "..h..", ".hyh.", ".hhh.", "hhyhh"] },
      { at: [-4, -8], px: [".bbb.", "bcbbb", "bbbbb", ".bbb.", "..b..", "..s..", "...s.", "...s.", "....s", "....s", "....s", "....s"] },
    ],
  },
  coffee: {
    home: "press",
    name: "with a kopi susu",
    line: "Kopi susu, number three. Jakarta runs on it, and so does this page.",
    layers: [
      { at: [15, -1], px: [".s.", "..s", ".s.", "s.."] },
      { at: [15, 3], px: ["mmm.", "wwws", "wwws", "www."] },
    ],
  },
  camera: {
    home: "work-heading",
    name: "with a camera",
    line: "Every photo on /kaleidoscope is Awan’s. I just hold the camera for the bit.",
    layers: [{ at: [7, 1], px: [".kk.....", "kkkkkkkk", "kkkcckwk", "kkkcckkk", "kkkkkkkk"] }], // up to its eye
  },
  hardhat: {
    home: "work-heading",
    name: "in a hard hat, with a wrench",
    line: "Hard hat zone. Home gets rebuilt most days, mind the folders.",
    layers: [
      { at: [5, -3], px: ["yyywyy"] },
      { at: [4, -2], px: ["yyyyyyyy"] },
      { at: [1, -1], px: ["yyyyyyyyyyyyyy"] },
      { at: [-4, 0], px: ["s.s.", "sss.", ".s..", "..s.", "...s"] },
    ],
  },
  crown: {
    home: "games-heading",
    name: "in a crown",
    line: "SpaceSheep is played with your head. Mine’s busy holding this crown.",
    layers: [{ at: [3, -3], px: ["y...yy...y", "yy.yyyy.yy", "yyyyrryyyy"] }],
  },
  pirate: {
    home: "testimonials-heading",
    name: "in a tricorn, with an eyepatch",
    line: "One eye on the code, one on the design. The patch helps me pick.",
    layers: [
      { at: [5, -3], px: ["kkkkkk"] },
      { at: [3, -2], px: ["kkkkkkkkkk"] },
      { at: [1, -1], px: ["kkkkkkwkkkkkkk"] },
      { at: [6, 0], px: ["......kk", "kkkkkk.."] },
      { at: [3, 2], px: ["kkk", "kkk"] },
    ],
  },
  umbrella: {
    home: "places-heading",
    name: "under an umbrella",
    line: "Jakarta rain. I don’t melt, the folders might.",
    layers: [
      { at: [8, -7], px: ["....bbbbb....", "..bbbbbbbbb..", ".bbbcbbbbbbb.", "bbbbbbbbbbbbb", "b..b..b..b..b"] },
      { at: [14, -2], px: ["s", "s", "s", "s", "s", "s"] },
      { at: [1, -4], px: ["c...", "....", "..c.", "....", "c..."] },
    ],
  },
  viking: {
    home: "places-heading",
    name: "in a horned helmet",
    line: "I raided the old Experiences section. Now it’s folders.",
    layers: [
      { at: [6, -3], px: ["ssss"] },
      { at: [4, -2], px: ["sswsssss"] },
      { at: [2, -1], px: ["ddyddddddydd"] },
      { at: [0, -5], px: ["w...", "ww..", ".ww.", "..ww"] },
      { at: [12, -5], px: ["...w", "..ww", ".ww.", "ww.."] },
    ],
  },
  flowers: {
    home: "activity-heading",
    name: "in a flower crown",
    line: "Picked from the GitHub graph. Blue ones, like the dots.",
    layers: [{ at: [2, -2], px: [".h...c...y..", "hyhgcwcgyhyg"] }],
  },
  detective: {
    home: "book-heading",
    name: "in a deerstalker, with a magnifying glass",
    line: "The case of the jumpy sentence. Suspect: line wrapping. Solved with a glide.",
    layers: [
      { at: [6, -3], px: ["tmtm"] },
      { at: [4, -2], px: ["tmtmtmtm"] },
      { at: [1, -1], px: ["tttttttttttttt"] },
      { at: [17, 1], px: [".ss.", "sccs", "sccs", ".ss."] },
      { at: [16, 5], px: ["m"] },
    ],
  },
  cat: {
    home: "footer",
    name: "in cat ears",
    line: "Kumo said I could borrow the ears. Kumo did not say that.",
    layers: [
      { at: [3, -3], px: ["k..", "kk.", "khk"] },
      { at: [10, -3], px: ["..k", ".kk", "khk"] },
      { at: [7, 3], px: ["hh"] },
      { at: [-3, 0], px: ["k..", "k..", "k..", ".k.", ".k.", "..k"] },
    ],
  },
};

const ORDER = ["camera", "party", "santa", "crown", "hardhat", "coffee", "pirate", "cat", "detective", "viking", "flowers", "umbrella"];

/** Home's own ten, then the twelve new ones. */
export const LOOKS: Look[] = [
  ...SPOTS.map((s) => ({ id: s.id, home: s.id, outfit: s.id === "top" ? undefined : OUTFITS[s.id], line: s.lines[0] })),
  ...ORDER.map((id) => {
    const { home, line, ...outfit } = NEW[id];
    return { id, home, outfit, line };
  }),
];
export const look = (id: string) => LOOKS.find((l) => l.id === id)!;
export const label = (l: Look) => `Claude${l.outfit ? ` ${l.outfit.name}` : ""}`;
