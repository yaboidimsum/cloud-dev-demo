"use client";

import { DitherSkeleton } from "@/components/dither/dither-skeleton";

export default function SkillsSkeleton() {
  const SkillBadgeSkeleton = () => {
    return (
      <div className="mb-2 mr-2 inline-flex h-8 w-28 motion-safe:animate-pulse dither-block items-center space-x-1.5 rounded-md bg-gray-200 px-3 py-1.5 text-sm dark:bg-zinc-900" />
    );
  };

  const SectionTitleSkeleton = () => (
    <div className="mb-3 mt-6 h-4 w-24 motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />
  );

  return (
    <DitherSkeleton className="mx-auto max-w-4xl pt-8">
      <div className="mb-12">
        {/* Title skeleton */}
        <div className="mx-auto mb-2 h-9 w-32 motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />

        {/* Subtitle skeleton */}
        <div className="mx-auto mb-12 h-4 w-48 motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />

        {/* Description paragraphs skeleton */}
        <div className="mb-8 space-y-2">
          <div className="space-y-2">
            <div className="h-5 w-full motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />
            <div className="h-5 w-5/6 motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />
            <div className="h-5 w-4/6 motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />
          </div>

          <div className="mt-4 space-y-2">
            <div className="h-5 w-full motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />
            <div className="h-5 w-3/4 motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />
          </div>
        </div>

        <div>
          {/* LANGUAGES section */}
          <SectionTitleSkeleton />
          <div className="flex flex-wrap">
            {[...Array(5)].map((_, i) => (
              <SkillBadgeSkeleton key={`lang-${i}`} />
            ))}
          </div>

          {/* FRAMEWORKS section */}
          <SectionTitleSkeleton />
          <div className="flex flex-wrap">
            {[...Array(3)].map((_, i) => (
              <SkillBadgeSkeleton key={`frame-${i}`} />
            ))}
          </div>

          {/* LIBRARIES section */}
          <SectionTitleSkeleton />
          <div className="flex flex-wrap">
            {[...Array(2)].map((_, i) => (
              <SkillBadgeSkeleton key={`lib-${i}`} />
            ))}
          </div>

          {/* TOOLS section */}
          <SectionTitleSkeleton />
          <div className="flex flex-wrap">
            {[...Array(3)].map((_, i) => (
              <SkillBadgeSkeleton key={`tool-${i}`} />
            ))}
          </div>

          {/* PLATFORMS section */}
          <SectionTitleSkeleton />
          <div className="flex flex-wrap">
            {[...Array(3)].map((_, i) => (
              <SkillBadgeSkeleton key={`platform-${i}`} />
            ))}
          </div>

          {/* Footer text skeleton */}
          <div className="mt-8 h-4 w-56 motion-safe:animate-pulse dither-block rounded bg-gray-200 dark:bg-zinc-900" />
        </div>
      </div>
    </DitherSkeleton>
  );
}
