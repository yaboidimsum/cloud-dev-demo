"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import experienceData from "@/data/experience.json";
import { cn } from "@/lib/utils";

export default function ExperienceSection() {
  const [showAllWork, setShowAllWork] = useState(false);
  const [expandedJobs, setExpandedJobs] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState("work");

  const toggleJobExpand = (index: number) => {
    setExpandedJobs((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const visibleWork = showAllWork
    ? experienceData.workHistory
    : experienceData.workHistory.slice(0, 3);

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-xl font-medium">Experience</h2>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="relative flex h-11 w-full rounded-full border border-zinc-200/70 bg-zinc-100/70 p-1 select-none dark:border-zinc-800/70 dark:bg-zinc-900">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 z-0 w-[calc(50%-4px)] rounded-full bg-white shadow-sm transition-transform duration-200 ease-[var(--ease-smooth-out)] dark:bg-zinc-800"
            style={{
              transform:
                activeTab === "education"
                  ? "translateX(100%)"
                  : "translateX(0%)",
            }}
          />
          <TabsTrigger
            value="work"
            className="relative z-10 flex-1 rounded-full bg-transparent py-1.5 text-sm font-medium text-zinc-500 shadow-none transition-colors duration-150 data-[state=active]:bg-transparent data-[state=active]:text-zinc-950 data-[state=active]:shadow-none dark:text-muted-foreground dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-zinc-50"
          >
            Work History
          </TabsTrigger>
          <TabsTrigger
            value="education"
            className="relative z-10 flex-1 rounded-full bg-transparent py-1.5 text-sm font-medium text-zinc-500 shadow-none transition-colors duration-150 data-[state=active]:bg-transparent data-[state=active]:text-zinc-950 data-[state=active]:shadow-none dark:text-muted-foreground dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-zinc-50"
          >
            Education
          </TabsTrigger>
        </TabsList>

        <TabsContent value="work" className="mt-4">
          <div className="space-y-4">
            {visibleWork.map((job, index) => {
              const isCompact = index >= 3;
              const isExpanded = !isCompact || expandedJobs.includes(index);

              return (
                <div
                  key={`${job.company}-${job.period}`}
                  className="rounded-lg bg-card p-4 shadow-[var(--elevation-raised)]"
                >
                  {isCompact ? (
                    <button
                      type="button"
                      onClick={() => toggleJobExpand(index)}
                      aria-expanded={isExpanded}
                      className="flex w-full cursor-pointer items-start justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-medium">{job.title}</h3>
                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              "h-4 w-4 text-muted-foreground transition-transform duration-150 ease-[var(--ease-smooth-out)]",
                              isExpanded ? "rotate-180" : "rotate-0"
                            )}
                          />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {job.company} · {job.period}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                        {job.workType}
                      </span>
                    </button>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-medium">{job.title}</h3>
                        <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                          {job.workType}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {job.company} · {job.period}
                      </p>
                    </>
                  )}

                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-200 ease-[var(--ease-smooth-out)]",
                      isExpanded
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                    inert={!isExpanded}
                  >
                    <div className="overflow-hidden">
                      <p className="mt-2 text-xs text-muted-foreground">
                        {job.location}
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                        {job.description.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}

            {experienceData.workHistory.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllWork(!showAllWork)}
                className="mt-2 min-h-11 w-full cursor-pointer rounded-md border border-zinc-200/70 bg-zinc-50 py-2.5 text-xs font-medium text-zinc-600 transition-[background-color,color,transform] duration-150 ease-out hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.98] dark:border-zinc-800/70 dark:bg-zinc-900/50 dark:text-muted-foreground dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
              >
                {showAllWork
                  ? "Show Less"
                  : `Show More (${experienceData.workHistory.length - 3} older roles)`}
              </button>
            )}
          </div>
        </TabsContent>

        <TabsContent value="education" className="mt-4">
          <div className="space-y-4">
            {experienceData.education.map((edu) => (
              <div
                key={`${edu.institution}-${edu.period}`}
                className="rounded-lg bg-card p-4 shadow-[var(--elevation-raised)]"
              >
                <h3 className="font-medium">{edu.institution}</h3>
                <p className="text-sm text-muted-foreground">
                  {edu.degree} • {edu.period}
                </p>
                <p className="text-xs italic text-muted-foreground">
                  {edu.location}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                  {edu.description.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        You can see more here{" "}
        <a
          href="https://www.linkedin.com/in/dimas-prihady-setyawan-47a66821a/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue-600 underline-offset-2 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
        >
          tehee :3
        </a>
      </p>
    </section>
  );
}
