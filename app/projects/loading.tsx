import { ArrowLeft } from "lucide-react";

const block = "motion-safe:animate-pulse rounded bg-muted";

// Mirrors app/projects/page.tsx + ProjectsList so nothing shifts when it lands.
export default function ProjectsLoading() {
  return (
    <div aria-hidden="true" className="pt-8">
      <div className="mb-8 inline-flex min-h-11 items-center text-muted-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
      </div>

      <div className="mb-12">
        <h1 className="mb-2 text-3xl font-medium text-foreground">Projects</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          iOS apps, web interfaces, ML research and game-jam entries, newest first in each group.
        </p>

        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {[40, 76, 52, 64, 64].map((w, i) => (
              <div key={i} className={`h-11 sm:h-10 ${block}`} style={{ width: w }} />
            ))}
          </div>
          <div className={`h-10 sm:w-56 ${block}`} />
        </div>

        <div className="space-y-10">
          {[3, 4].map((rows, s) => (
            <div key={s}>
              <div className={`mb-3 h-5 w-20 ${block}`} />
              <div className="space-y-1">
                {Array.from({ length: rows }, (_, i) => (
                  <div key={i} className="flex items-center gap-4 py-2.5">
                    <div className={`h-14 w-24 shrink-0 rounded-md ${block}`} />
                    {/* Line boxes match the row: 20px title, 20px abstract, 2px gap + 16px stack. */}
                    <div className="flex-1">
                      <div className="flex h-5 items-center"><div className={`h-3.5 w-48 ${block}`} /></div>
                      <div className="flex h-5 items-center"><div className={`h-3.5 w-full max-w-sm ${block}`} /></div>
                      <div className="mt-0.5 flex h-4 items-center"><div className={`h-3 w-32 ${block}`} /></div>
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
