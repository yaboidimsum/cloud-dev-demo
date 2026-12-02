"use client";

import { useEffect, useState } from "react";

type ViewType = "project" | "blog";

const batchCache = new Map<ViewType, Record<string, number>>();
const inflightRequests = new Map<ViewType, Promise<Record<string, number>>>();

function loadBatchViews(type: ViewType): Promise<Record<string, number>> {
  const cached = batchCache.get(type);
  if (cached) return Promise.resolve(cached);

  const existing = inflightRequests.get(type);
  if (existing) return existing;

  const promise = fetch(`/api/views?type=${type}`)
    .then(async (response) => {
      if (!response.ok) throw new Error("Failed to fetch views");
      const data = await response.json();
      const map: Record<string, number> =
        data && typeof data.views === "object" && data.views !== null
          ? data.views
          : {};
      batchCache.set(type, map);
      return map;
    })
    .finally(() => {
      inflightRequests.delete(type);
    });

  inflightRequests.set(type, promise);
  return promise;
}

export function useViewCounter(slug: string, type: ViewType) {
  const [views, setViews] = useState<number | null>(() => {
    const cached = batchCache.get(type);
    return cached && slug ? (cached[slug] ?? 0) : null;
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    const run = () => {
      loadBatchViews(type)
        .then((map) => {
          if (active) setViews(map[slug] ?? 0);
        })
        .catch(() => {
          if (active) {
            setError("Failed to load view count");
            setViews(null);
          }
        });
    };

    const hasRic = typeof window.requestIdleCallback === "function";
    const id = hasRic
      ? window.requestIdleCallback(run)
      : window.setTimeout(run, 1);

    return () => {
      active = false;
      if (hasRic && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(id);
      } else {
        clearTimeout(id);
      }
    };
  }, [slug, type]);

  return { views, error };
}
