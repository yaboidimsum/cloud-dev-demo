"use client";

import Link from "next/link";
import { useOut } from "./summon";

// Drawn on the critters' grid, a cell to 2px: 9×14 cells is 18×28px, the height of Awan's name.
const INK: Record<string, string> = { k: "var(--clawd-ink)", o: "#d97757", q: "#b95f42", c: "#93c4ef", y: "#f2c14e", x: "#fff3c4" };
const FRAME = ["kkkkkkkkk", ...Array(12).fill("kxxxxxxxk"), "kyyyyyyyk"];
const PANEL = ["ooooooo", "occccco", "occccco", "ooooooo", "oqqqqqo", "oqoooqo", "oqqqqqo", "oooooyo", "oqqqqqo", "oqoooqo", "oqoooqo", "oqqqqqo", "ooooooo"];

function Pixels({ rows, className }: { rows: string[]; className?: string }) {
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      let j = x;
      while (row[j + 1] === row[x]) j++;
      paths.set(row[x], (paths.get(row[x]) ?? "") + `M${x} ${y}h${j - x + 1.02}v1.02h${-(j - x + 1.02)}z`);
      x = j + 1;
    }
  });
  return (
    <svg viewBox={`0 0 ${rows[0].length} ${rows.length}`} width={rows[0].length * 2} height={rows.length * 2} aria-hidden="true" shapeRendering="crispEdges" className={className}>
      {[...paths].map(([c, d]) => (
        <path key={c} d={d} style={{ fill: INK[c] }} />
      ))}
    </svg>
  );
}

/**
 * The door beside Awan's name, there while the Claudes are out: it leads to where they go on their
 * break. It's always in the row, just invisible, so it never pushes the name around when it appears.
 */
export function Door() {
  const out = useOut();
  return (
    <Link
      href="/agent-playground"
      data-door
      aria-label="A door: the Claudes’ playground"
      inert={!out}
      className={`group relative block shrink-0 [--clawd-ink:#2b2833] [perspective:60px] select-none before:absolute before:-inset-x-3 before:-inset-y-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring dark:[--clawd-ink:#6a6578] ${
        out
          ? "visible scale-100 opacity-100 transition-[opacity,scale] delay-150 duration-300 ease-[cubic-bezier(0.34,1.5,0.64,1)]"
          : "invisible scale-90 opacity-0 transition-[opacity,scale,visibility] duration-150 ease-out"
      } motion-reduce:transition-none`}
    >
      <Pixels rows={FRAME} />
      {/* The door itself swings out on its hinge: a little on hover, wide on press */}
      <Pixels
        rows={PANEL}
        className="absolute top-[2px] left-[2px] origin-left transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:[transform:rotateY(-40deg)] group-focus-visible:[transform:rotateY(-40deg)] group-active:[transform:rotateY(-70deg)] motion-reduce:transition-none"
      />
    </Link>
  );
}
