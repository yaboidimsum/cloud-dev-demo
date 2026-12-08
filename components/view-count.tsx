"use client";

import { useViewCounter } from "@/hooks/useViewCounter";

const number = new Intl.NumberFormat("en-US");

/**
 * A page's view count, the one place it is rendered. The slot is held at four digits so the
 * number arriving doesn't move its neighbours; it grows past that only for five-digit counts.
 * Shows "…" while loading and "—" if the count can't be fetched, so it never spins forever.
 */
export default function ViewCount({
  slug,
  type = "project",
  withLabel = false,
  align = "end",
}: {
  slug: string;
  type?: "project" | "blog";
  /** Appends "View" / "Views", pluralised to the count. */
  withLabel?: boolean;
  /** "end" lines digits up in a right-aligned spot; "start" for a left-aligned column. */
  align?: "start" | "end";
}) {
  const { views, error } = useViewCounter(slug, type);
  const value = error ? "—" : views === null ? "…" : number.format(views);

  return (
    <span className="inline-flex items-baseline gap-1 tabular-nums">
      <span className={`inline-grid ${align === "end" ? "justify-items-end" : "justify-items-start"}`}>
        <span className="invisible [grid-area:1/1]" aria-hidden="true">
          0,000
        </span>
        <span className="[grid-area:1/1]">
          <span aria-hidden={error ? true : undefined}>{value}</span>
          {error && <span className="sr-only">unavailable</span>}
        </span>
      </span>
      {withLabel && <span>{views === 1 ? "View" : "Views"}</span>}
    </span>
  );
}
