import type { Metadata } from "next";
import { YEARS } from "./data";
import { MemoryCard } from "./memory-card";

export const metadata: Metadata = {
  title: "Kaleidoscope",
  description: "A memory lane, from 2026 back to 2021.",
};

// Fixed nudges, so every other print sits a little lower and the grid reads as a collage.
const NUDGE = ["0rem", "2.5rem", "-1rem", "1.5rem", "-0.5rem", "3rem", "0.5rem", "-1.5rem", "2rem"];

export default function Kaleidoscope() {
  return (
    <div className="pb-24">
      <header className="pt-24 pb-10">
        <h1 className="text-3xl font-medium text-balance text-foreground">Kaleidoscope</h1>
        <p className="mt-2 max-w-[60ch] text-pretty text-muted-foreground">A memory lane, from 2026 back to 2021.</p>
      </header>
      {YEARS.map((y) => (
        <section key={y.year} aria-labelledby={`year-${y.year}`} className="relative mt-10 overflow-x-clip pb-10">
          {/* The year, huge and faint behind the prints. Centred and sized to fit the viewport. */}
          <p
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 text-[clamp(9rem,40vw,24rem)] leading-[0.8] font-bold tracking-[-0.06em] whitespace-nowrap tabular-nums text-foreground/[0.06] select-none"
          >
            {y.year}
          </p>
          <h2 id={`year-${y.year}`} className="relative pt-6">
            <span className="block text-5xl font-semibold tracking-[-0.03em] tabular-nums text-foreground">{y.year}</span>
            <span className="mt-1 block text-xl font-medium text-balance text-muted-foreground">{y.title}</span>
          </h2>
          <ul className="relative mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5">
            {y.memories.map((m, i) => (
              <li
                key={m.title + m.img}
                // Earlier prints sit on top; the one being opened rises above its neighbours.
                className="relative z-(--z) hover:z-20 focus-within:z-20"
                style={{ marginTop: i % 2 ? NUDGE[i % NUDGE.length] : undefined, "--z": y.memories.length - i } as React.CSSProperties}
              >
                <MemoryCard memory={m} year={y.year} index={i} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
