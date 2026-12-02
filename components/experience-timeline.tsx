"use client";

import { useState } from "react";
import experienceData from "@/data/experience.json";

const VISIBLE = 5;

// Sits centred on the timeline line; falls back to a monogram when the
// organisation has no verified logo in public/experience/logos.
function CompanyLogo({ company, src }: { company: string; src?: string }) {
  return (
    <span
      aria-hidden="true"
      className="absolute top-0 -left-3 flex h-6 w-6 items-center justify-center overflow-hidden rounded-md bg-card shadow-[var(--elevation-raised)] ring-4 ring-background"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- 16px static logo, no optimisation needed
        <img
          src={src}
          alt=""
          width={16}
          height={16}
          loading="lazy"
          decoding="async"
          className="h-4 w-4 object-contain"
        />
      ) : (
        <span className="text-xs font-semibold text-muted-foreground">
          {company.charAt(0)}
        </span>
      )}
    </span>
  );
}

export default function ExperienceTimeline() {
  const [showAll, setShowAll] = useState(false);
  const jobs = experienceData.workHistory;
  const visible = showAll ? jobs : jobs.slice(0, VISIBLE);

  return (
    <>
      <ol className="relative ml-3 border-l border-border">
        {visible.map((job) => (
          <li key={`${job.company}-${job.period}`} className="relative pb-6 pl-8 last:pb-0">
            <CompanyLogo
              company={job.company}
              src={"logo" in job ? job.logo : undefined}
            />
            <p className="text-xs tabular-nums text-muted-foreground">
              {job.period} · {job.workType}
            </p>
            <h3 className="mt-0.5 text-sm font-medium text-foreground">{job.title}</h3>
            <p className="text-sm text-muted-foreground">{job.company}</p>
            {job.description[0] && (
              <p className="mt-1.5 line-clamp-2 text-sm text-pretty text-muted-foreground">
                {job.description[0]}
              </p>
            )}
          </li>
        ))}
      </ol>
      {jobs.length > VISIBLE && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          aria-expanded={showAll}
          className="mt-2 inline-flex min-h-11 cursor-pointer items-center text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {showAll ? "Show less" : `Show all ${jobs.length} roles`}
        </button>
      )}
    </>
  );
}
