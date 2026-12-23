// While something else directs the eggs, Codex and the swift step aside: each lets go of any Claude it
// holds, stops what it was doing and hides, and says where it was. Let go, each picks up from where it's
// put back. Codex's point is its top left on the page; the swift's is its middle on the screen.
export const HOLD = "egg:hold";
export type Egg = "codex" | "swift";
export type Point = { x: number; y: number };
export type Hold = { on: true; reply: (egg: Egg, at: Point) => void } | { on: false; at?: Partial<Record<Egg, Point>> };
export const hold = (d: Hold) => dispatchEvent(new CustomEvent<Hold>(HOLD, { detail: d }));
