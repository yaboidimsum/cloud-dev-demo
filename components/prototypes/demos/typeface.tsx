"use client";

import { Inter } from "next/font/google";
import type { ProtoData } from "../data";
import type { Demo, DemoProps } from "../types";

// Loaded only on this prototype, to compare against the system stack the site ships.
const inter = Inter({ subsets: ["latin"], display: "swap" });

const SYSTEM = `-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;

function View({ variant, values, data }: DemoProps<ProtoData>) {
  const body = variant === "Inter" ? inter.style.fontFamily : SYSTEM;
  const heading = variant === "SF Rounded" ? `ui-rounded, ${SYSTEM}` : body;
  const h = (base: number) => ({ fontFamily: heading, letterSpacing: `${+values.tracking + base}em` });
  return (
    <div className="rounded-xl border border-border bg-background p-6 sm:p-8" style={{ fontFamily: body }}>
      <h1 className="text-3xl font-medium text-foreground" style={h(0)}>
        Dimas Prihady Setyawan
      </h1>
      <p className="mt-2 max-w-[65ch] text-sm text-pretty text-muted-foreground">
        iOS &amp; Design Engineer at the Apple Developer Academy @ UC, Jakarta. I build apps, games and
        the small interactions in between.
      </p>
      <h2 className="mt-8 mb-3 text-sm font-semibold text-foreground" style={h(0.005)}>
        Projects
      </h2>
      <ul className="divide-y divide-border border-y border-border">
        {data.projects.slice(0, 4).map((p) => (
          <li key={p.slug} className="py-3">
            <h3 className="text-base font-medium text-foreground" style={h(0.01)}>
              {p.title}
            </h3>
            <p className="mt-0.5 line-clamp-2 text-sm text-pretty text-muted-foreground">{p.abstract}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs tabular-nums text-muted-foreground">
        {variant === "Inter" ? "+48 KB font download, re-wraps when it swaps in" : variant === "SF Rounded" ? "Rounded headings only where the system has them (Safari)" : "No font download"}
      </p>
    </div>
  );
}

export const typeface: Demo<ProtoData> = {
  variants: ["System", "Inter", "SF Rounded"],
  controls: [
    { key: "tracking", label: "Heading tracking", type: "range", min: -0.05, max: 0.02, step: 0.005, value: -0.015, unit: "em" },
  ],
  View,
};
