import type { Metadata } from "next";
import Link from "next/link";
import NotFoundPrinter from "@/components/iso/not-found-printer";
import NotFoundSuggestions from "@/components/not-found-suggestions";
import { getSearchIndex } from "@/lib/search-index";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default async function NotFound() {
  return (
    <div className="pt-10 pb-16">
      <NotFoundSuggestions entries={await getSearchIndex()} />

      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center rounded-md bg-secondary px-4 text-sm font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-secondary/80 active:scale-[0.96] ${focusRing}`}
        >
          Back to home
        </Link>
        <Link
          href="/projects"
          className={`inline-flex min-h-11 items-center rounded-md px-4 text-sm font-medium text-muted-foreground transition-[color,scale] duration-150 ease-out hover:text-foreground active:scale-[0.96] ${focusRing}`}
        >
          All projects
        </Link>
      </div>

      <div
        className="mt-12 aspect-[8/5] w-full overflow-hidden rounded-[20px] bg-zinc-50 opacity-70 shadow-[var(--elevation-raised)] select-none dark:bg-zinc-900/50"
      >
        <NotFoundPrinter />
      </div>
    </div>
  );
}
