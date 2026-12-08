import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { ArrowLeft } from "lucide-react";
import AppleLocation from "@/components/apple-location";
import ConstructionTruck from "@/components/iso/construction-truck";

export const metadata: Metadata = { title: "Apple Developer Academy" };

export default function AppleDevPage() {
  return (
    <div className="mx-auto max-w-4xl pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-zinc-500 transition-colors duration-150 ease-out hover:text-zinc-900 dark:text-muted-foreground dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>
      <div className="flex flex-col gap-2">
        <AppleLocation text="Apple Developer Academy @ Central Jakarta" />
        <h1 className="mb-8 text-3xl font-medium text-balance">
          Apple Developer Academy Challenge (Cohort 2026)
        </h1>
      </div>
      <p className="max-w-[41rem] text-pretty text-muted-foreground">
        Get ready! This section will highlight some of the new challenges
        I&apos;ll be facing in the academy next year. Stay tuned for more
        details.
      </p>
      <div className="mt-8 aspect-video w-full overflow-hidden rounded-[20px] bg-zinc-50 shadow-[var(--elevation-raised)] select-none dark:bg-zinc-900/50">
        <ConstructionTruck />
      </div>
    </div>
  );
}
