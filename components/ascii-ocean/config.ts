import type { Stage } from "@/lib/ascii-sharks/renderer";
import type { SharkKind } from "@/lib/ascii-sharks/world";

// The site background: ASCII sharks and fish drifting behind every page.
// Decided in plans/ascii-sharks-decision.md. Tweak the values here.
export const OCEAN = {
  /** Turn the background off everywhere. */
  enabled: true,
  /** How strongly the glyphs tint the page, 0 to 1. Keep it low so text stays easy to read. */
  opacity: 0.14,
  /** Simulation speed for everything. 1 is the library's pace; lower is calmer. */
  speed: 1,
  /** Shark cruise speed on top of `speed`. Fish keep their own pace. */
  sharkSpeed: 1,
  /** Advance the sim on every display frame (smooth on 120 Hz screens) instead of a fixed 60 Hz. */
  smooth: true,
  /** Character cell width in px. Smaller moves in finer steps but draws more cells. 0 = auto (8–13). */
  cellSize: 6,
  /** Softens the glyphs, in px. 0 keeps them crisp. */
  blur: 0,
  /** Number of fish. 0 leaves only the sharks. */
  fish: 40,
  /** Number of sharks, 1 to 4. Each one is a little smaller than the one before. */
  sharks: 2,
  /** Shark species: one kind for all, or "mixed" for hammerhead, mako, nurse and whale. */
  cast: "classic" as SharkKind | "mixed",
  /** How much of each shark is drawn: "silhouette", "shaded" or "full". */
  stage: "full" as Stage,
};
