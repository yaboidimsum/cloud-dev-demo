"use client";

import { useDeferredValue, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import FilterBar from "@/components/filter-bar";
import { DitherReveal } from "@/components/dither/dither-reveal";
import { DitherText } from "@/components/dither/dither-text";

interface Project {
  slug: string;
  title: string;
  publishedOn: string;
  abstract: string;
  src?: string;
  category?: string;
  stack?: string[];
}

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "mobile", label: "Mobile" },
  { key: "game", label: "Games" },
  { key: "web", label: "Web" },
  { key: "software-engineer", label: "Software" },
] as const;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function matchesQuery(p: Project, query: string) {
  if (!query) return true;
  return [p.title, p.abstract, ...(p.stack ?? [])].some((text) =>
    text.toLowerCase().includes(query),
  );
}

export default function ProjectsList({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const searched = projects.filter((p) => matchesQuery(p, deferredQuery));
  const countFor = (key: string) =>
    key === "all"
      ? searched.length
      : searched.filter((p) => p.category === key).length;
  const shown = searched.filter(
    (p) => category === "all" || p.category === category,
  );

  const clear = () => {
    setQuery("");
    setCategory("all");
  };

  return (
    <div>
      <FilterBar
        label="Project type"
        noun={["project", "projects"]}
        options={CATEGORIES}
        value={category}
        onValueChange={setCategory}
        countFor={countFor}
        shown={shown.length}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search…"
      />

      {projects.length === 0 ? (
        <p className="border-y border-border py-12 text-center text-sm text-muted-foreground">
          No projects yet.
        </p>
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 border-y border-border py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No projects match
            {deferredQuery ? (
              <> &ldquo;{query.trim()}&rdquo;</>
            ) : (
              " this filter"
            )}
            .
          </p>
          <button
            type="button"
            onClick={clear}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-md bg-secondary px-4 text-sm font-medium text-foreground transition-transform duration-150 ease-[var(--ease-smooth-out)] active:scale-[0.96] ${focusRing}`}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="space-y-1">
          {shown.map((p) => (
            <ProjectRow key={p.slug} project={p} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ProjectRow({ project: p }: { project: Project }) {
  const [broken, setBroken] = useState(false);
  return (
    <li className="relative -mx-2 flex items-center gap-4 rounded-lg px-2 py-2.5 transition-colors duration-150 hover:bg-secondary active:bg-secondary">
      <div className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
        {p.src && !broken ? (
          <>
            <Image
              src={p.src}
              alt=""
              fill
              sizes="96px"
              onError={() => setBroken(true)}
              className="object-cover -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
            />
            <DitherReveal />
          </>
        ) : (
          <span
            aria-hidden="true"
            className="text-lg font-medium text-muted-foreground"
          >
            {p.title.replace(/^Challenge \d+:\s*/, "").charAt(0)}
          </span>
        )}
      </div>
      <DitherText className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-sm font-medium text-balance text-foreground">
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
      </DitherText>
      <span className="shrink-0 self-start text-sm tabular-nums text-muted-foreground">
        {p.publishedOn.slice(0, 4)}
      </span>
    </li>
  );
}
