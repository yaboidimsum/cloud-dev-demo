// /agent-playground: everything about the house that a config decides, and the bounds of
// each knob. No "use client", so the lab's save route can check a config with the same rules.
export type Mode = "lady" | "cottage" | "cabin";
export type HouseConfig = {
  seed: number;
  mode: Mode;
  palette: number;
  siding: "lap" | "shingle" | "batten";
  board: number;
  pitch: number;
  trim: number;
  dressing: number;
  flowers: number;
  ivy: number;
  pots: number;
  bench: boolean;
  porch: "hood" | "posts";
  cat: boolean;
  glow: number;
  night: number;
  lights: number;
  snow: number;
};

export type C3 = [number, number, number];
type Palette = { name: string; body: C3; trim: C3; accent: C3; roof: C3 };

export const PALETTES: Record<Mode, Palette[]> = {
  lady: [
    { name: "Sage and plum", body: [0.66, 0.06, 145], trim: [0.95, 0.025, 90], accent: [0.45, 0.12, 345], roof: [0.4, 0.04, 280] },
    { name: "Blue and mustard", body: [0.64, 0.065, 240], trim: [0.96, 0.02, 95], accent: [0.72, 0.13, 80], roof: [0.36, 0.035, 250] },
    { name: "Lavender and teal", body: [0.68, 0.06, 300], trim: [0.95, 0.02, 90], accent: [0.52, 0.09, 190], roof: [0.38, 0.045, 300] },
    { name: "Rose and forest", body: [0.72, 0.07, 10], trim: [0.97, 0.015, 90], accent: [0.43, 0.08, 155], roof: [0.4, 0.035, 30] },
  ],
  cottage: [
    { name: "Cream and blue", body: [0.91, 0.03, 90], trim: [0.58, 0.07, 240], accent: [0.55, 0.16, 28], roof: [0.48, 0.05, 55] },
    { name: "Butter and green", body: [0.83, 0.08, 95], trim: [0.97, 0.01, 95], accent: [0.48, 0.1, 155], roof: [0.4, 0.03, 250] },
    { name: "Whitewash and slate", body: [0.9, 0.012, 80], trim: [0.55, 0.04, 250], accent: [0.58, 0.1, 230], roof: [0.36, 0.02, 260] },
    { name: "Sage and terracotta", body: [0.8, 0.045, 140], trim: [0.97, 0.01, 90], accent: [0.6, 0.12, 45], roof: [0.44, 0.05, 45] },
  ],
  cabin: [
    { name: "Falu red", body: [0.48, 0.14, 28], trim: [0.95, 0.01, 90], accent: [0.4, 0.07, 160], roof: [0.3, 0.02, 260] },
    { name: "Ochre", body: [0.72, 0.12, 80], trim: [0.95, 0.01, 90], accent: [0.42, 0.1, 250], roof: [0.32, 0.02, 40] },
    { name: "Forest", body: [0.42, 0.06, 160], trim: [0.93, 0.015, 90], accent: [0.55, 0.15, 30], roof: [0.3, 0.02, 250] },
    { name: "Charcoal and gold", body: [0.34, 0.012, 260], trim: [0.9, 0.02, 85], accent: [0.72, 0.13, 75], roof: [0.26, 0.01, 260] },
  ],
};

export const MODE_NAMES: Record<Mode, string> = { lady: "Painted lady", cottage: "Cottage", cabin: "Cabin" };

/** What each mode starts from when you switch to it; the seed and the night stay as they are. */
export const PRESETS: Record<Mode, Partial<HouseConfig>> = {
  lady: { palette: 0, siding: "lap", board: 3, pitch: 1.15, trim: 3, porch: "posts", dressing: 0.6, flowers: 0.7, ivy: 0.35 },
  cottage: { palette: 0, siding: "shingle", board: 4, pitch: 1.35, trim: 2, porch: "hood", dressing: 0.4, flowers: 0.95, ivy: 0.65 },
  cabin: { palette: 0, siding: "batten", board: 5, pitch: 1, trim: 1, porch: "hood", dressing: 0.2, flowers: 0.4, ivy: 0.2, snow: 4 },
};

export const DEFAULT: HouseConfig = {
  seed: 1222,
  mode: "lady",
  palette: 0,
  siding: "lap",
  board: 3,
  pitch: 1.15,
  trim: 3,
  dressing: 0.6,
  flowers: 0.7,
  ivy: 0.35,
  pots: 2,
  bench: true,
  porch: "posts",
  cat: true,
  glow: 0.8,
  night: 0.6,
  lights: 0.6,
  snow: 3,
};

/** Each knob with its tested range: [key, label, min, max, step, unit]. */
export const SLIDERS = [
  ["board", "board size", 2, 6, 1, " cells"],
  ["pitch", "roof pitch", 0.7, 1.5, 0.05, ""],
  ["trim", "carved trim", 1, 3, 1, ""],
  ["dressing", "window dressing", 0, 1, 0.05, ""],
  ["flowers", "flowers", 0, 1, 0.05, ""],
  ["ivy", "ivy", 0, 1, 0.05, ""],
  ["pots", "pots by the steps", 0, 3, 1, ""],
  ["glow", "window glow", 0, 1, 0.05, ""],
  ["night", "night", 0, 1, 0.05, ""],
  ["lights", "Christmas lights", 0, 1, 0.05, ""],
  ["snow", "snow on the roof", 0, 5, 1, " cells"],
] as const;

/** A config from outside (a request, a saved file), with every value forced into its tested range. */
export function clean(raw: unknown): HouseConfig {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const num = (k: keyof HouseConfig, lo: number, hi: number) => {
    const v = Number(r[k]);
    return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : (DEFAULT[k] as number);
  };
  const one = <T extends string>(k: keyof HouseConfig, xs: readonly T[]) => (xs.includes(r[k] as T) ? (r[k] as T) : (DEFAULT[k] as T));
  const out = {
    ...DEFAULT,
    seed: Math.floor(num("seed", 0, 2 ** 31 - 1)),
    mode: one("mode", ["lady", "cottage", "cabin"] as const),
    palette: Math.round(num("palette", 0, 3)),
    siding: one("siding", ["lap", "shingle", "batten"] as const),
    porch: one("porch", ["hood", "posts"] as const),
    bench: typeof r.bench === "boolean" ? r.bench : DEFAULT.bench,
    cat: typeof r.cat === "boolean" ? r.cat : DEFAULT.cat,
  };
  for (const [k, , lo, hi, step] of SLIDERS) (out as Record<string, unknown>)[k] = +(Math.round(num(k, lo, hi) / step) * step).toFixed(4);
  return out;
}
