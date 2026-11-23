import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import styles from "./nfc-card.module.css";

const ARCS = [
  "M2 6.5a5 5 0 0 1 0 5",
  "M6 4a10 10 0 0 1 0 10",
  "M10 1.5a15 15 0 0 1 0 15",
];

const svgProps = {
  viewBox: "0 0 15 18",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
} as const;

export function ContactlessBeam({ className }: { className?: string }) {
  return (
    <div className={cn("relative aspect-[15/18]", className)} aria-hidden="true">
      <div className={styles.castLight} />
      <svg {...svgProps} className="absolute inset-0 size-full text-[#63625f]">
        {ARCS.map((arc) => (
          <path key={arc} d={arc} />
        ))}
      </svg>
      {/* One layer per arc, so each glow is rasterized once and only opacity animates. */}
      {ARCS.map((arc, index) => (
        <svg
          key={arc}
          {...svgProps}
          className={styles.litArc}
          style={{ "--arc": index } as CSSProperties}
        >
          <path d={arc} />
        </svg>
      ))}
    </div>
  );
}
