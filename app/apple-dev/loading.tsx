import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { DitherSkeleton } from "@/components/dither/dither-skeleton";

export default function AppleDevLoading() {
  return (
    <DitherSkeleton className="pt-8 pb-20">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>

      <div className="mb-6 flex flex-col gap-2">
        <div className="h-6 w-64 rounded bg-muted motion-safe:animate-pulse dither-block" />
        <div className="h-9 w-80 rounded bg-muted motion-safe:animate-pulse dither-block" />
      </div>

      <div className="mb-8 max-w-[58ch] space-y-2">
        <div className="h-4 w-full rounded bg-muted motion-safe:animate-pulse dither-block" />
        <div className="h-4 w-3/4 rounded bg-muted motion-safe:animate-pulse dither-block" />
      </div>

      <ol className="relative space-y-6 border-l border-border pl-6">
        {Array.from({ length: 7 }).map((_, index) => (
          <li key={index} className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <span
              aria-hidden="true"
              className="absolute top-1.5 -left-[29px] size-2 rounded-full bg-border ring-4 ring-background"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-40 rounded bg-muted motion-safe:animate-pulse dither-block" />
              <div className="h-5 w-48 rounded bg-muted motion-safe:animate-pulse dither-block" />
              <div className="h-4 w-72 rounded bg-muted motion-safe:animate-pulse dither-block" />
            </div>
            <div className="aspect-video w-full shrink-0 rounded-lg bg-muted motion-safe:animate-pulse dither-block sm:w-36" />
          </li>
        ))}
      </ol>
    </DitherSkeleton>
  );
}
