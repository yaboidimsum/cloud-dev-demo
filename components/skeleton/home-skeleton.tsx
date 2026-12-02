const block = "motion-safe:animate-pulse rounded bg-muted";

export default function HomeSkeleton() {
  return (
    <div aria-hidden="true" className="pt-8 pb-12">
      <div className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 motion-safe:animate-pulse rounded-full bg-muted" />
          <div className="space-y-2">
            <div className={`h-7 w-24 ${block}`} />
            <div className={`h-4 w-56 ${block}`} />
          </div>
        </div>

        <div className="max-w-[65ch] space-y-4">
          <div className="space-y-2">
            <div className={`h-5 w-full ${block}`} />
            <div className={`h-5 w-full ${block}`} />
            <div className={`h-5 w-2/3 ${block}`} />
          </div>
          <div className="space-y-2">
            <div className={`h-5 w-full ${block}`} />
            <div className={`h-5 w-1/2 ${block}`} />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className={`h-11 w-28 ${block} rounded-md`} />
          <div className={`h-4 w-16 ${block}`} />
          <div className={`h-4 w-20 ${block}`} />
          <div className={`h-4 w-16 ${block}`} />
        </div>
        <div className={`mt-4 h-5 w-64 ${block}`} />
      </div>

      <div className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <div className={`h-7 w-32 ${block}`} />
          <div className={`h-4 w-24 ${block}`} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-lg bg-card shadow-[var(--elevation-raised)]"
            >
              <div className="aspect-video motion-safe:animate-pulse bg-muted" />
              <div className="space-y-2 p-5">
                <div className={`h-3 w-24 ${block}`} />
                <div className={`h-5 w-3/4 ${block}`} />
                <div className={`h-3 w-full ${block}`} />
                <div className={`h-3 w-2/3 ${block}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className={`mb-4 h-7 w-32 ${block}`} />
        <div className="mb-4 h-11 w-full motion-safe:animate-pulse rounded-full bg-muted" />
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className={`h-24 w-full ${block} rounded-lg`} />
          ))}
        </div>
      </div>
    </div>
  );
}
