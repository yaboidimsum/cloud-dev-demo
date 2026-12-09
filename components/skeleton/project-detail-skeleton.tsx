import { DitherSkeleton } from "@/components/dither/dither-skeleton";
const block = "motion-safe:animate-pulse dither-block rounded bg-muted";

// Mirrors the header in app/projects/[id]/page.tsx so nothing shifts when it lands.
export default function ProjectDetailSkeleton() {
  return (
    <DitherSkeleton aria-hidden="true">
      <div className="-mx-4 h-72 bg-muted motion-safe:animate-pulse dither-block sm:mx-0 sm:h-96 sm:rounded-lg" />
      <div className="max-w-[41rem]">
        <div className="mt-4 flex min-h-11 items-center">
          <div className={`h-4 w-32 ${block}`} />
        </div>
        <div className={`mt-2 h-10 w-4/5 ${block}`} />
        <div className="mt-6 grid grid-cols-[7.5rem_1fr] gap-x-4 gap-y-2.5">
          {[56, 28, 16, 12].map((w, i) => (
            <div key={i} className="contents">
              <div className="flex h-5 items-center">
                <div className={`h-3.5 w-20 ${block}`} />
              </div>
              <div className="flex h-5 items-center">
                <div className={`h-3.5 ${block}`} style={{ width: `${w}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 h-[5.25rem] rounded-md bg-muted motion-safe:animate-pulse dither-block" />
        <div className="mt-6 space-y-3 border-t border-border pt-8">
          <div className={`h-7 w-1/2 ${block}`} />
          <div className={`h-4 w-full ${block}`} />
          <div className={`h-4 w-full ${block}`} />
          <div className={`h-4 w-3/4 ${block}`} />
        </div>
      </div>
    </DitherSkeleton>
  );
}
