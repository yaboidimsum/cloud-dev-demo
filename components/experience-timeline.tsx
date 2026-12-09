"use client";

import { useState } from "react";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@ui-sdk/react/timeline";
import experienceData from "@/data/experience.json";

const VISIBLE = 5;
// Delays taper (0, 36, 65, 88…ms) so the revealed rows land as one gesture, not a metronome.
const staggerDelay = (n: number) => Math.round(180 * (1 - 0.8 ** n));
// Roles past the first five fade up when "Show all" adds them; reduced motion keeps the fade.
const reveal =
  "transition-[opacity,translate] duration-[220ms] ease-[var(--ease-smooth-out)] starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0";
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export type Job = Omit<(typeof experienceData.workHistory)[number], "logo"> & { logo?: string };

// "Feb 2026 - Present" → "2026-02", for <time dateTime>.
function startDate(period: string) {
  const match = period.match(/([A-Za-z]{3})\w* (\d{4})/);
  if (!match) return undefined;
  const month = MONTHS.indexOf(match[1].toLowerCase()) + 1;
  return `${match[2]}-${String(month || 1).padStart(2, "0")}`;
}

// Sits centred on the timeline line; falls back to a monogram when the
// organisation has no verified logo in public/experience/logos.
function CompanyLogo({ job }: { job: Job }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-md bg-card shadow-[var(--elevation-raised)] ring-4 ring-background">
      {job.logo && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- 16px static logo, no optimisation needed
        <img
          src={job.logo}
          alt=""
          width={16}
          height={16}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-4 w-4 object-contain"
        />
      ) : (
        <span className="text-xs font-semibold text-muted-foreground">{job.company.charAt(0)}</span>
      )}
    </span>
  );
}

export default function ExperienceTimeline({
  jobs = experienceData.workHistory as Job[],
}: {
  jobs?: Job[];
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? jobs : jobs.slice(0, VISIBLE);

  return (
    <>
      <Timeline aria-label="Work experience" className="ml-3 gap-0">
        {visible.map((job, i) => (
          <TimelineItem
            key={`${job.company}-${job.period}`}
            style={i >= VISIBLE ? { transitionDelay: `${staggerDelay(i - VISIBLE)}ms` } : undefined}
            className={`relative block rounded-none pb-6 pl-8 last:pb-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${i >= VISIBLE ? reveal : ""}`}
          >
            <TimelineMarker className="absolute top-0 -left-3 z-10 size-auto border-0 bg-transparent p-0">
              <CompanyLogo job={job} />
            </TimelineMarker>
            {i < visible.length - 1 && (
              <TimelineConnector className="absolute top-0 bottom-0 left-0 w-px bg-border" />
            )}
            <TimelineTime
              dateTime={startDate(job.period)}
              className="block text-xs tabular-nums text-muted-foreground"
            >
              {[job.period, job.workType].filter(Boolean).join(" · ")}
            </TimelineTime>
            <TimelineTitle className="mt-0.5 block text-sm font-medium text-balance text-foreground">
              {job.title}
            </TimelineTitle>
            <TimelineDescription className="block text-sm text-muted-foreground">
              {job.company}
              {job.description[0] && (
                <span className="mt-1.5 line-clamp-2 block text-pretty [overflow-wrap:anywhere]">{job.description[0]}</span>
              )}
            </TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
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
