const block = "motion-safe:animate-pulse rounded bg-muted";

const GROUPS = [
  { label: "w-12", rows: 4 },
  { label: "w-10", rows: 3 },
];

export default function ResourcesLoading() {
  return (
    <div aria-hidden="true" className="pt-8">
      <div className="mb-8 flex min-h-11 items-center">
        <div className={`h-4 w-28 ${block}`} />
      </div>

      <div className="mb-12">
        <div className={`mb-2 h-9 w-40 ${block}`} />
        <div className="mb-8 max-w-[41rem] space-y-2">
          <div className={`h-4 w-full ${block}`} />
          <div className={`h-4 w-2/3 ${block}`} />
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {["w-12", "w-16", "w-14", "w-20", "w-16"].map((w, i) => (
            <div key={i} className={`h-10 ${w} ${block} rounded-md`} />
          ))}
        </div>

        <div className="space-y-10">
          {GROUPS.map((g, gi) => (
            <div key={gi}>
              <div className={`mb-2 h-5 ${g.label} ${block}`} />
              <div className="border-t border-border">
                {Array.from({ length: g.rows }, (_, i) => (
                  <div
                    key={i}
                    className="flex min-h-14 items-center gap-3 border-b border-border py-3"
                  >
                    <div className="h-8 w-8 shrink-0 motion-safe:animate-pulse rounded-lg bg-muted" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className={`h-4 w-40 ${block}`} />
                      <div className={`h-4 w-full max-w-md ${block}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
