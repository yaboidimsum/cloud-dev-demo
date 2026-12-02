import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ProjectsLoading() {
  return (
    <div className="pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex items-center text-zinc-400 transition-colors duration-150 ease-in-out hover:text-zinc-600 dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4 " /> Back to Home
      </Link>

      {/* Mirror the real page's header, search and filter rows so nothing shifts when it lands. */}
      <h1 className="mb-2 text-3xl font-medium text-zinc-900 dark:text-zinc-50">Projects</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        A curated collection of web applications, mobile software, and engineering projects I&apos;ve built.
      </p>

      <div className="space-y-6">
        <div className="h-[42px] w-full animate-pulse rounded-full border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900" />
        <div className="mb-8 flex flex-wrap gap-2">
          {[52, 136, 64, 80, 72].map((width) => (
            <div key={width} className="h-[28px] animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900" style={{ width }} />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Generate 6 skeleton cards matching ProjectCard layout */}
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950"
            >
              {/* Image placeholder (aspect-video) */}
              <div className="relative aspect-video w-full animate-pulse bg-zinc-200 dark:bg-zinc-900" />

              {/* Content area */}
              <div className="p-4">
                {/* Tags placeholder (at the top) */}
                <div className="mb-4 flex flex-wrap gap-2">
                  <div className="h-5 w-12 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-900" />
                  <div className="h-5 w-16 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-900" />
                  <div className="h-5 w-14 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-900" />
                </div>

                {/* Title placeholder */}
                <div className="mb-1 h-6 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-900" />

                {/* Date placeholder */}
                <div className="mb-4 h-4 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-900" />

                {/* Description/Abstract placeholder (line-clamp-2 shape) */}
                <div className="mb-4 space-y-2">
                  <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-900" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-200 dark:bg-zinc-900" />
                </div>

                <hr className="border-zinc-200 dark:border-zinc-800 my-4" />

                {/* Footer views/likes placeholder */}
                <div className="flex justify-between">
                  <div className="flex gap-8">
                    <div className="h-4 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-900" />
                    <div className="h-4 w-14 animate-pulse rounded bg-zinc-200 dark:bg-zinc-900" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
