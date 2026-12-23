"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, ArrowLeft } from "lucide-react";

export default function ArtDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the runtime error for debugging
    console.error("Runtime art component error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-6 sm:px-4 pt-24 pb-24 flex flex-col items-center justify-center text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/30 text-red-500 mb-4 border border-red-200/50 dark:border-red-900/30">
        <AlertCircle className="h-6 w-6" />
      </div>

      <h2 className="mb-2 text-base font-semibold text-foreground">
        Could not load this demo
      </h2>

      <p className="mb-8 max-w-md text-sm leading-relaxed text-pretty text-muted-foreground">
        Something went wrong while rendering this interactive piece. Try reloading it or return to the gallery.
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground shadow-[var(--elevation-raised)] transition-[background-color,color,scale] duration-150 ease-out hover:bg-secondary active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Try again</span>
        </button>

        <Link
          href="/art"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-foreground px-3.5 text-sm font-medium text-background transition-[opacity,scale] duration-150 ease-out hover:opacity-90 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Craft</span>
        </Link>
      </div>
    </div>
  );
}
