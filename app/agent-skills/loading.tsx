import { ArrowLeft } from "lucide-react";
import { DitherSkeleton } from "@/components/dither/dither-skeleton";
import FilterBarSkeleton from "@/components/skeleton/filter-bar-skeleton";

const block = "motion-safe:animate-pulse dither-block rounded bg-muted";

// Mirrors app/agent-skills/page.tsx + AgentSkillsList so nothing shifts when it lands
// (without it, the root loading UI — the home skeleton — showed here).
export default function AgentSkillsLoading() {
  return (
    <DitherSkeleton aria-hidden="true" className="pt-8">
      <div className="mb-8 inline-flex min-h-11 items-center text-muted-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" /> Resources
      </div>
      <h1 className="mb-2 text-3xl font-medium text-foreground">Agent skills</h1>
      <p className="mb-8 max-w-[41rem] text-sm text-pretty text-muted-foreground">
        Public skills I keep installed, and the posts that led me to them. Copy the command, or
        copy a prompt and let your agent install it.
      </p>

      <FilterBarSkeleton chips={[62, 91, 91, 124, 107]} secondary />
      {/* Command / AI prompt switch: 44px row. */}
      <div className="-mt-3 mb-8 flex h-11 items-center gap-0.5">
        <div className={`h-9 w-[91px] ${block} rounded-md`} />
        <div className={`h-9 w-[89px] ${block} rounded-md`} />
      </div>

      <div className="space-y-10">
        {[3, 2].map((rows, g) => (
          <div key={g}>
            <div className="mb-2 flex h-5 items-center"><div className={`h-3.5 w-24 ${block}`} /></div>
            <div className="divide-y divide-border border-y border-border">
              {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="py-5">
                  <div className="flex h-5 items-center gap-2">
                    <div className={`h-3.5 w-36 ${block}`} />
                    <div className={`h-3 w-28 ${block}`} />
                  </div>
                  <div className="mt-1 max-w-[65ch]">
                    <div className="flex h-5 items-center"><div className={`h-3.5 w-full ${block}`} /></div>
                    <div className="flex h-5 items-center"><div className={`h-3.5 w-2/3 ${block}`} /></div>
                  </div>
                  <div className={`mt-3 h-11 ${block} rounded-md`} />
                  {/* The first skill was found via a post: its "Found via" line. */}
                  {g === 0 && i === 0 && (
                    <div className="mt-3 flex h-9 items-center"><div className={`h-3 w-32 ${block}`} /></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DitherSkeleton>
  );
}
