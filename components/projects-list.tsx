"use client";

import { useDeferredValue, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";

interface Project {
  slug: string;
  title: string;
  publishedOn: string;
  abstract: string;
  src?: string;
  category?: string;
  stack?: string[];
}

const SECTIONS = [
  { key: "software-engineer", label: "Software" },
  { key: "web", label: "Web" },
  { key: "mobile", label: "Mobile" },
  { key: "game", label: "Games" },
] as const;
type SectionKey = (typeof SECTIONS)[number]["key"];
type Filter = "all" | SectionKey;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function matchesQuery(p: Project, query: string) {
  if (!query) return true;
  return [p.title, p.abstract, ...(p.stack ?? [])].some((text) =>
    text.toLowerCase().includes(query),
  );
}

export default function ProjectsList({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const sections = SECTIONS.filter((s) => filter === "all" || filter === s.key)
    .map((s) => ({
      ...s,
      items: projects.filter(
        (p) => p.category === s.key && matchesQuery(p, deferredQuery),
      ),
    }))
    .filter((s) => s.items.length > 0);
  const total = sections.reduce((n, s) => n + s.items.length, 0);

  const clear = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <div>
      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by type">
          {[{ key: "all" as const, label: "All" }, ...SECTIONS].map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={`min-h-11 cursor-pointer rounded-md px-3 sm:min-h-10 text-sm font-medium transition-[background-color,color,box-shadow,scale] duration-150 ease-out active:scale-[0.96] ${focusRing} ${
                filter === key
                  ? "bg-card text-foreground shadow-[var(--elevation-raised)]"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-56">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects or tech…"
            aria-label="Search projects"
            className="h-10 w-full rounded-md bg-card pr-10 pl-9 text-base text-foreground shadow-[var(--elevation-raised)] placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-0 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-muted-foreground transition-[color,scale] duration-150 ease-out hover:text-foreground active:scale-[0.96] sm:h-10 sm:w-10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {total} {total === 1 ? "project" : "projects"} shown
      </p>

      {total === 0 ? (
        <div className="flex flex-col items-center gap-3 border-y border-border py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No projects match{deferredQuery ? <> &ldquo;{query.trim()}&rdquo;</> : null}.
          </p>
          <button
            type="button"
            onClick={clear}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-md bg-secondary px-4 text-sm font-medium text-foreground transition-transform duration-150 active:scale-[0.96] ${focusRing}`}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {sections.map((section) => (
            <section key={section.key} aria-labelledby={`section-${section.key}`}>
              <h2
                id={`section-${section.key}`}
                className="mb-3 flex items-baseline gap-2 text-sm font-semibold text-foreground"
              >
                {section.label}
                <span className="text-xs font-normal tabular-nums text-muted-foreground">
                  {section.items.length}
                </span>
              </h2>
              <ul className="space-y-1">
                {section.items.map((p) => (
                  <ProjectRow key={p.slug} project={p} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectRow({ project: p }: { project: Project }) {
  return (
    <li className="relative -mx-2 flex items-center gap-4 rounded-lg px-2 py-2.5 transition-colors duration-150 hover:bg-secondary active:bg-secondary">
      <div className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
        {p.src ? (
          <Image
            src={p.src}
            alt=""
            fill
            sizes="96px"
            className="object-cover -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
          />
        ) : (
          <span aria-hidden="true" className="text-lg font-medium text-muted-foreground">
            {p.title.replace(/^Challenge \d+:\s*/, "").charAt(0)}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-medium text-foreground">
          <Link
            href={`/projects/${p.slug}`}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
          >
            {p.title}
          </Link>
        </h3>
        <p className="truncate text-sm text-muted-foreground">{p.abstract}</p>
        {p.stack?.length ? (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            <span className="sr-only">Built with </span>
            {p.stack.join(" · ")}
          </p>
        ) : null}
      </div>
      <span className="shrink-0 self-start text-sm tabular-nums text-muted-foreground">
        {p.publishedOn.slice(0, 4)}
      </span>
    </li>
  );
}
