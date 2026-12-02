"use client";

import { useViewCounter } from "@/hooks/useViewCounter";

export default function ViewCount({ slug }: { slug: string }) {
  const { views } = useViewCounter(slug, "project");
  return <span className="inline-block min-w-[4ch]">{views ?? "…"}</span>;
}
