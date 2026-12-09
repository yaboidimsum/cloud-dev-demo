import { ArrowLeft } from "lucide-react";
import { DitherSkeleton } from "@/components/dither/dither-skeleton";
import FilterBarSkeleton from "@/components/skeleton/filter-bar-skeleton";
const block = "motion-safe:animate-pulse dither-block rounded bg-muted";

const GROUPS = [
  { label: "w-12", rows: 4 },
  { label: "w-10", rows: 3 },
];

export default function ResourcesLoading() {
  return (
    <DitherSkeleton aria-hidden="true" className="pt-8">
      <div className="mb-8 inline-flex min-h-11 items-center text-muted-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
      </div>

      <div className="mb-12">
        <h1 className="mb-2 text-3xl font-medium text-foreground">Resources</h1>
        <p className="mb-8 max-w-[41rem] text-sm text-pretty text-muted-foreground">
          A curated collection of design guidelines, courses, and utilities that
          I learn from and use in daily engineering work. The agent skills I keep installed
          live on <span className="text-foreground underline decoration-border underline-offset-4">their own page</span>.
        </p>

        <FilterBarSkeleton chips={[62, 82, 79, 103, 95, 109]} segmentedFrom="md" />

        <div className="space-y-10">
          {GROUPS.map((g, gi) => (
            <div key={gi}>
              <div className="mb-2 flex h-5 items-center"><div className={`h-3.5 ${g.label} ${block}`} /></div>
              <div className="border-t border-border">
                {Array.from({ length: g.rows }, (_, i) => (
                  <div
                    key={i}
                    className="flex min-h-14 items-center gap-3 border-b border-border py-3"
                  >
                    <div className="h-8 w-8 shrink-0 motion-safe:animate-pulse dither-block rounded-lg bg-muted" />
                    {/* 20px title + 20px description line boxes, as in ResourceRow. */}
                    <div className="min-w-0 flex-1">
                      <div className="flex h-5 items-center"><div className={`h-3.5 w-40 ${block}`} /></div>
                      <div className="flex h-5 items-center"><div className={`h-3.5 w-full max-w-md ${block}`} /></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DitherSkeleton>
  );
}
