"use client";

import { useDeferredValue, useEffect, useState, type ReactNode } from "react";
import FilterBar from "@/components/filter-bar";
import { InstallBox, ModeSwitch, SourceLink, TweetFrame } from "@/components/agent-skills/install";
import {
  AGENT_SKILLS,
  SKILL_TAGS,
  creatorOf,
  type AgentSkill,
  type InstallMode,
} from "@/lib/agent-skills";

const MODE_KEY = "skills-install-mode";

const TYPE_OPTIONS = [{ key: "all", label: "All" }, ...SKILL_TAGS.map((t) => ({ key: t, label: t }))];
// Most skills first, then alphabetical.
const CREATORS = [...new Set(AGENT_SKILLS.map(creatorOf))].sort(
  (a, b) =>
    AGENT_SKILLS.filter((s) => creatorOf(s) === b).length -
      AGENT_SKILLS.filter((s) => creatorOf(s) === a).length || a.localeCompare(b),
);
const CREATOR_OPTIONS = [
  { key: "all", label: "All creators" },
  ...CREATORS.map((c) => ({ key: c, label: `@${c}` })),
];

function matches(s: AgentSkill, query: string) {
  if (!query) return true;
  return [s.name, s.note, s.source].some((t) => t.toLowerCase().includes(query));
}

export default function AgentSkillsList({ tweets }: { tweets: Record<string, ReactNode> }) {
  const [tag, setTag] = useState("all");
  const [creator, setCreator] = useState("all");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<InstallMode>("command");
  const q = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => {
    if (localStorage.getItem(MODE_KEY) === "prompt") setMode("prompt");
  }, []);
  const changeMode = (m: InstallMode) => {
    setMode(m);
    localStorage.setItem(MODE_KEY, m);
  };

  // Faceted counts: each filter's counts respect the search and the other filter.
  const searched = AGENT_SKILLS.filter((s) => matches(s, q));
  const byCreator = searched.filter((s) => creator === "all" || creatorOf(s) === creator);
  const byTag = searched.filter((s) => tag === "all" || s.tag === tag);
  const typeCount = (k: string) => (k === "all" ? byCreator.length : byCreator.filter((s) => s.tag === k).length);
  const creatorCount = (k: string) => (k === "all" ? byTag.length : byTag.filter((s) => creatorOf(s) === k).length);

  const groups = SKILL_TAGS.filter((t) => tag === "all" || tag === t)
    .map((t) => ({ t, rows: byCreator.filter((s) => s.tag === t) }))
    .filter((g) => g.rows.length > 0);
  const shown = groups.reduce((n, g) => n + g.rows.length, 0);

  const clear = () => {
    setQuery("");
    setTag("all");
    setCreator("all");
  };

  return (
    <>
      <FilterBar
        label="Skill type"
        noun={["skill", "skills"]}
        options={TYPE_OPTIONS}
        value={tag}
        onValueChange={setTag}
        countFor={typeCount}
        shown={shown}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search…"
        secondary={{
          label: "Creator",
          options: CREATOR_OPTIONS,
          value: creator,
          onValueChange: setCreator,
          countFor: creatorCount,
        }}
      />
      <div className="-mt-3 mb-8">
        <ModeSwitch mode={mode} onChange={changeMode} />
      </div>

      {shown === 0 ? (
        <div className="flex flex-col items-center gap-3 border-y border-border py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No skills match{q ? <> &ldquo;{query.trim()}&rdquo;</> : " these filters"}.
          </p>
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-secondary px-4 text-sm font-medium text-foreground transition-transform duration-150 ease-[var(--ease-smooth-out)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {groups.map(({ t, rows }) => (
            <section key={t} aria-labelledby={`skills-${t}`}>
              <h2 id={`skills-${t}`} className="mb-2 flex items-baseline gap-2 text-sm font-semibold text-foreground">
                {t}
                <span className="text-xs font-normal tabular-nums text-muted-foreground">{rows.length}</span>
              </h2>
              <ul className="divide-y divide-border border-y border-border">
                {rows.map((s) => (
                  <li key={s.name} className="py-5">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h3 className="text-sm font-semibold text-foreground">{s.name}</h3>
                      <SourceLink source={s.source} />
                    </div>
                    <p className="mt-1 max-w-[65ch] text-sm text-pretty text-muted-foreground">{s.note}</p>
                    <div className="mt-3">
                      <InstallBox skill={s} mode={mode} />
                    </div>
                    {s.via && (
                      <details className="group mt-3">
                        <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1 text-xs text-muted-foreground transition-colors duration-150 select-none hover:text-foreground [&::-webkit-details-marker]:hidden">
                          Found via @{s.via.handle}
                          <span aria-hidden="true" className="transition-transform duration-150 group-open:rotate-90 motion-reduce:transition-none">
                            ›
                          </span>
                        </summary>
                        <div className="mt-2">
                          <TweetFrame>{tweets[s.via.tweetId]}</TweetFrame>
                        </div>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
