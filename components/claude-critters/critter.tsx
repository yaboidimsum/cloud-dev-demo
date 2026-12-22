import styles from "./critters.module.css";
import { PAINT, type Outfit } from "./outfits";

const O = "#d97757";
const EYE = "#0a0a0c";
const W = "#ffffff";

/** Claude Code's critter on a 16×10 grid, in one of seven faces, with whatever it's wearing on top. */
export type Face = "open" | "shut" | "wide" | "squint" | "dizzy" | "happy" | "cross";

// The body with no face: 12 wide, arms either side on rows 4–5 (or raised to rows 1–2).
const body = (up: boolean) =>
  Array.from({ length: 8 }, (_, y) =>
    [...Array(16)].map((_, x) => {
      if (x >= 2 && x <= 13) return true;
      const arm = x <= 1 || x >= 14;
      return arm && (up ? y === 1 || y === 2 : y === 4 || y === 5);
    }),
  );
// [x, y, white?] — everything else on the face is the eye colour.
const FACES: Record<Face, [number, number, boolean?][]> = {
  open: [[4, 2], [4, 3], [11, 2], [11, 3]],
  shut: [[4, 3], [11, 3]],
  wide: [[3, 2, true], [4, 2], [3, 3], [4, 3], [11, 2, true], [12, 2], [11, 3], [12, 3], [7, 5], [8, 5], [7, 6], [8, 6]],
  squint: [[3, 1], [4, 2], [3, 3], [12, 1], [11, 2], [12, 3]],
  dizzy: [[3, 1], [5, 1], [4, 2], [3, 3], [5, 3], [10, 1], [12, 1], [11, 2], [10, 3], [12, 3]],
  happy: [[3, 3], [4, 2], [5, 3], [10, 3], [11, 2], [12, 3]],
  cross: [[3, 1], [4, 1], [5, 2], [12, 1], [11, 1], [10, 2], [4, 3], [11, 3], [7, 6], [8, 6]],
};
const LEGS = {
  still: ["...o.o....o.o...", "...o.o....o.o..."],
  a: ["...o.o....o.o...", ".....o......o..."],
  b: ["...o.o....o.o...", "...o......o....."],
};

type Cell = [x: number, y: number, fill: string];

// One path per colour, not a rect per pixel: once the critter is rotated mid-throw, Chrome's GPU raster
// leaves hairline seams between neighbouring rects and the page shows through. A path has no inner edges.
function Paint({ cells }: { cells: Cell[] }) {
  const rows = new Map<string, Map<number, number[]>>();
  for (const [x, y, fill] of cells) {
    const byRow = rows.get(fill) ?? rows.set(fill, new Map()).get(fill)!;
    (byRow.get(y) ?? byRow.set(y, []).get(y)!).push(x);
  }
  return [...rows].map(([fill, byRow]) => {
    let d = "";
    for (const [y, xs] of byRow) {
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; ) {
        let j = i;
        while (j + 1 < xs.length && xs[j + 1] === xs[j] + 1) j++;
        const w = xs[j] - xs[i] + 1.02; // the 0.02 overlaps the next colour, so colours don't seam either
        d += `M${xs[i]} ${y}h${w}v1.02h${-w}z`;
        i = j + 1;
      }
    }
    return <path key={fill} d={d} style={{ fill }} />;
  });
}
const legs = (rows: string[]): Cell[] => rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === "." ? [] : [[x, y + 8, O] as Cell])));

export function Critter({
  size,
  walking,
  blinking,
  flip,
  outfit,
  face = "open",
  arms = false,
}: {
  size: number;
  walking: boolean;
  blinking: boolean;
  flip: boolean;
  outfit?: Outfit;
  face?: Face;
  arms?: boolean;
}) {
  // Blinks and the nightcap's sleep only close an ordinary face; being thrown wakes anyone up.
  const shown: Face = face === "open" && (blinking || outfit?.sleepy) ? "shut" : face;
  return (
    <svg
      viewBox="0 0 16 10"
      width={size}
      height={(size * 10) / 16}
      aria-hidden="true"
      shapeRendering="crispEdges"
      overflow="visible"
      className="block overflow-visible drop-shadow-[0_2px_2px_rgb(0_0_0/0.18)] [--clawd-ink:#2b2833] dark:[--clawd-ink:#6a6578]"
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
    >
      {/* The step bobs this group, not the <svg>: Safari clips an animated <svg> to its own box, which cut off every hat while they walked. */}
      <g className={walking ? styles.walk : undefined}>
        <Paint cells={body(arms).flatMap((row, y) => row.flatMap((on, x) => (on ? [[x, y, O] as Cell] : [])))} />
        <Paint cells={FACES[shown].map(([x, y, white]) => [x, y, white ? W : EYE])} />
        {walking ? (
          <>
            <g className={styles.legsA}>
              <Paint cells={legs(LEGS.a)} />
            </g>
            <g className={styles.legsB}>
              <Paint cells={legs(LEGS.b)} />
            </g>
          </>
        ) : (
          <Paint cells={legs(LEGS.still)} />
        )}
        {/* A path per layer, so a later layer still draws over an earlier one */}
        {outfit?.layers.map(({ at: [x0, y0], px: rows }, i) => (
          <g key={i}>
            <Paint cells={rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === "." ? [] : [[x0 + x, y0 + y, PAINT[c]] as Cell])))} />
          </g>
        ))}
      </g>
    </svg>
  );
}
