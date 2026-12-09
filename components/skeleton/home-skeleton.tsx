import { DitherSkeleton } from "@/components/dither/dither-skeleton";
const block = "motion-safe:animate-pulse dither-block rounded bg-muted";

export default function HomeSkeleton() {
  return (
    <DitherSkeleton aria-hidden="true" className="pt-10 pb-16">
      <div className="mb-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 shrink-0 motion-safe:animate-pulse dither-block rounded-full bg-muted" />
              <div className={`h-6 w-16 ${block}`} />
            </div>
            <div className={`mt-2 h-4 w-48 ${block}`} />
          </div>
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-7 w-7 motion-safe:animate-pulse dither-block rounded-full bg-muted" />
            ))}
          </div>
        </div>
        <div className="mt-4 max-w-[60ch] space-y-2">
          <div className={`h-5 w-full ${block}`} />
          <div className={`h-5 w-full ${block}`} />
          <div className={`h-5 w-1/2 ${block}`} />
        </div>
        <div className="mt-3 flex min-h-11 items-center">
          <div className={`h-4 w-56 ${block}`} />
        </div>
      </div>

      <div className="mb-12 border-y border-border py-4">
        <div className={`h-5 w-64 ${block}`} />
      </div>

      <div className="mb-12">
        <div className={`mb-3 h-5 w-28 ${block}`} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 py-2.5">
            <div className="h-12 w-20 shrink-0 motion-safe:animate-pulse dither-block rounded-md bg-muted" />
            <div className="flex-1 space-y-1.5">
              <div className={`h-4 w-48 ${block}`} />
              <div className={`h-4 w-full max-w-sm ${block}`} />
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className={`mb-3 h-5 w-24 ${block}`} />
        <div className="ml-3 space-y-6 border-l border-border pl-8">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1.5">
              <div className={`h-3 w-32 ${block}`} />
              <div className={`h-4 w-56 ${block}`} />
              <div className={`h-4 w-40 ${block}`} />
            </div>
          ))}
        </div>
      </div>
    </DitherSkeleton>
  );
}
