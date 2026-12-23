"use client";

import Link from "next/link";
import { useEffect } from "react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60dvh] flex-col items-start justify-center py-16">
      <p className="text-xs font-medium tracking-[0.04em] text-muted-foreground uppercase">
        Error
      </p>
      <h1 className="mt-2 text-2xl font-medium text-balance text-foreground">
        This page ran into a problem
      </h1>
      <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-pretty text-muted-foreground">
        Try loading the page again, or head back to the homepage.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,scale] duration-150 ease-out active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90 ${focusRing}`}
        >
          Try again
        </button>
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center justify-center rounded-full bg-secondary px-5 text-sm font-medium text-foreground transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary/80 ${focusRing}`}
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
