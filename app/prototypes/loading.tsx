import { ArrowLeft } from "lucide-react";
import { DitherSkeleton } from "@/components/dither/dither-skeleton";

const block = "motion-safe:animate-pulse dither-block rounded bg-muted";

function Line({ w }: { w: string }) {
  return (
    <div className="flex h-5 items-center">
      <div className={`h-3.5 ${w} ${block}`} />
    </div>
  );
}

// Mirrors app/prototypes/page.tsx so nothing shifts when it lands.
export default function PrototypesLoading() {
  return (
    <DitherSkeleton aria-hidden="true" className="pt-8">
      <div className="mb-8 inline-flex min-h-11 items-center text-muted-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" /> Resources
      </div>
      <h1 className="mb-2 text-3xl font-medium text-foreground">Prototypes</h1>
      <p className="max-w-[41rem] text-sm text-pretty text-muted-foreground">
        When I&rsquo;m unsure how a piece of UI should work, I build several real versions, flip between
        them on real content, keep one and delete the rest. Each one is rebuilt here so you can flip
        through the versions and tune the numbers, next to what I kept and why the others lost.
      </p>
      <div className="mt-3 mb-4 flex h-4 items-center">
        <div className={`h-3 w-72 ${block}`} />
      </div>
      <div className="divide-y divide-border border-y border-border">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="py-6">
            <div className="flex h-6 items-center gap-3">
              <div className={`h-4 w-56 ${block}`} />
              <div className={`h-3 w-40 ${block}`} />
            </div>
            <div className="mt-2 max-w-[65ch]"><Line w="w-full" /><Line w="w-2/3" /></div>
            <div className="mt-2"><Line w="w-32" /></div>
            <div className="mt-3 flex h-11 items-center"><div className={`h-3.5 w-28 ${block}`} /></div>
          </div>
        ))}
      </div>
    </DitherSkeleton>
  );
}
