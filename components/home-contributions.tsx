"use client";

import dynamic from "next/dynamic";

const ContributionGraph = dynamic(
  () => import("@/components/contribution-graph"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[194px] w-full pb-4 sm:min-h-[178px]">
        <div
          aria-hidden="true"
          className="h-[178px] w-full motion-safe:animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900 sm:h-[162px]"
        />
      </div>
    ),
  }
);

export default function HomeContributions() {
  return <ContributionGraph />;
}
