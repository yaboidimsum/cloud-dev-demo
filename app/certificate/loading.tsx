import { DitherSkeleton } from "@/components/dither/dither-skeleton";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function BlogsLoading() {
  return (
    <DitherSkeleton className="mx-auto max-w-4xl pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex items-center text-zinc-400 transition-colors duration-150 ease-in-out hover:text-zinc-600 dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
      </Link>

      <h1 className="mb-8 text-3xl font-medium  balance">
        Certificates
      </h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Generate 6 skeleton cards matching CertificateCard layout */}
        {[...Array(6)].map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950"
          >
            {/* Image placeholder (aspect-video) */}
            <div className="relative aspect-video w-full motion-safe:animate-pulse dither-block bg-zinc-200 dark:bg-zinc-900" />

            {/* Content area */}
            <div className="p-4">
              {/* Tags placeholder (at the top) */}
              <div className="mb-4 flex flex-wrap gap-2">
                <div className="h-5 w-12 motion-safe:animate-pulse dither-block rounded-full bg-zinc-100 dark:bg-zinc-900" />
                <div className="h-5 w-16 motion-safe:animate-pulse dither-block rounded-full bg-zinc-100 dark:bg-zinc-900" />
              </div>

              {/* Title placeholder */}
              <div className="mb-1 h-6 w-3/4 motion-safe:animate-pulse dither-block rounded bg-zinc-200 dark:bg-zinc-900" />

              {/* Date placeholder */}
              <div className="h-4 w-1/4 motion-safe:animate-pulse dither-block rounded bg-zinc-200 dark:bg-zinc-900" />
            </div>
          </div>
        ))}
      </div>
    </DitherSkeleton>
  );
}
