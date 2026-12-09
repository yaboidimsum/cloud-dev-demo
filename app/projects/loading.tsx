import { ArrowLeft } from "lucide-react";
import { DitherSkeleton } from "@/components/dither/dither-skeleton";
import FilterBarSkeleton from "@/components/skeleton/filter-bar-skeleton";

const block = "motion-safe:animate-pulse dither-block rounded bg-muted";

// Mirrors app/projects/page.tsx + ProjectsList (flat list, FilterBar) so nothing shifts when it lands.
export default function ProjectsLoading() {
  return (
    <DitherSkeleton aria-hidden="true" className="pt-8">
      <div className="mb-8 inline-flex min-h-11 items-center text-muted-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
      </div>

      <div className="mb-12">
        <h1 className="mb-2 text-3xl font-medium text-balance text-foreground">Projects</h1>
        <p className="mb-8 max-w-[41rem] text-sm text-pretty text-muted-foreground">
          iOS apps, web interfaces, ML research and game-jam entries, newest first.
        </p>

        <FilterBarSkeleton chips={[62, 89, 91, 75, 104]} />

        <ul className="space-y-1">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className="-mx-2 flex items-center gap-4 px-2 py-2.5">
              <div className="h-14 w-24 shrink-0 rounded-md motion-safe:animate-pulse dither-block bg-muted" />
              {/* Line boxes match the row: 20px title, 20px abstract, 2px gap + 16px stack. */}
              <div className="min-w-0 flex-1">
                <div className="flex h-5 items-center"><div className={`h-3.5 w-48 max-w-full ${block}`} /></div>
                <div className="flex h-5 items-center"><div className={`h-3.5 w-full max-w-sm ${block}`} /></div>
                <div className="mt-0.5 flex h-4 items-center"><div className={`h-3 w-32 ${block}`} /></div>
              </div>
              <div className="flex h-5 shrink-0 items-center self-start"><div className={`h-3.5 w-9 ${block}`} /></div>
            </li>
          ))}
        </ul>
      </div>
    </DitherSkeleton>
  );
}
