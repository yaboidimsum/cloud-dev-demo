import type { Metadata } from "next";
import Link from "next/link";
import NotFoundPrinter from "@/components/iso/not-found-printer";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default function NotFound() {
  return (
    <div className="pt-10 pb-16">
      <div className="aspect-[8/5] w-full overflow-hidden rounded-[20px] bg-zinc-50 shadow-[var(--elevation-raised)] select-none dark:bg-zinc-900/50">
        <NotFoundPrinter />
      </div>

      <h1 className="mt-8 text-xl font-medium text-balance text-foreground">
        Page not found
      </h1>
      <p className="mt-2 max-w-[60ch] text-pretty text-muted-foreground">
        This page doesn&apos;t exist, or it moved. The link may be old or have a typo.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center rounded-md bg-foreground px-4 text-sm font-medium text-background transition-[opacity,scale] duration-150 ease-out hover:opacity-90 active:scale-[0.96] ${focusRing}`}
        >
          Back to home
        </Link>
        <Link
          href="/projects"
          className={`inline-flex min-h-11 items-center rounded-md bg-secondary px-4 text-sm font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-secondary/80 active:scale-[0.96] ${focusRing}`}
        >
          See projects
        </Link>
      </div>
    </div>
  );
}
