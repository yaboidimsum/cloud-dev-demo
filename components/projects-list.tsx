"use client";

import React, { useState, useMemo, useDeferredValue } from "react";
import { Search, X } from "lucide-react";
import ProjectCard from "@/components/project-card";
import { motion, AnimatePresence } from "framer-motion";

interface Project {
  slug: string;
  title: string;
  publishedOn: string;
  abstract: string;
  src: string;
  tags: string[];
  category?: string;
}

interface ProjectsListProps {
  projects: Project[];
  route: string;
}

const CATEGORIES = [
  "all",
  "software-engineer",
  "web",
  "mobile",
  "game",
] as const;
type Category = (typeof CATEGORIES)[number];

const getCategoryLabel = (cat: Category) => {
  switch (cat) {
    case "all":
      return "All";
    case "software-engineer":
      return "Software";
    case "web":
      return "Web";
    case "mobile":
      return "Mobile";
    case "game":
      return "Games";
  }
};

const exitAnimation = {
  opacity: 0,
  scale: 0.96,
  transition: { duration: 0.15, ease: "easeIn" },
} as const;

const layoutTransition = {
  type: "spring",
  stiffness: 260,
  damping: 30,
} as const;

export default function ProjectsList({ projects, route }: ProjectsListProps) {
  const [filter, setFilter] = useState<Category>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);

  const filteredProjects = useMemo(() => {
    const query = deferredQuery.toLowerCase();

    return projects.filter((p) => {
      let matchesCategory = false;
      if (filter === "all") {
        matchesCategory = true;
      } else if (p.category === filter) {
        matchesCategory = true;
      } else {
        const pTags = (p.tags || []).map((t) => t.toLowerCase());
        if (filter === "software-engineer") {
          matchesCategory = pTags.some(
            (t) =>
              t.includes("software engineer") ||
              t.includes("computer vision") ||
              t.includes("generative ai") ||
              t.includes("research") ||
              t.includes("gin") ||
              t.includes("gorm") ||
              t.includes("backend") ||
              t.includes("mysql")
          );
        } else if (filter === "web") {
          matchesCategory =
            pTags.some(
              (t) =>
                t.includes("web") ||
                t.includes("frontend") ||
                t.includes("react") ||
                t.includes("nextjs") ||
                t.includes("ui/ux") ||
                t.includes("3d") ||
                t.includes("user experience") ||
                t.includes("user interface")
            ) || !p.category;
        } else if (filter === "mobile") {
          matchesCategory = pTags.some(
            (t) =>
              t.includes("mobile") ||
              t.includes("ios") ||
              t.includes("swift") ||
              t.includes("react native") ||
              t.includes("android") ||
              t.includes("flutter")
          );
        } else if (filter === "game") {
          matchesCategory = pTags.some(
            (t) =>
              t === "game" ||
              t.includes("game jam") ||
              t.includes("game design") ||
              t.includes("unity") ||
              t.includes("godot")
          );
        }
      }

      const matchesSearch =
        query === "" ||
        p.title.toLowerCase().includes(query) ||
        p.abstract.toLowerCase().includes(query) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(query)));

      return matchesCategory && matchesSearch;
    });
  }, [projects, filter, deferredQuery]);

  return (
    <div className="space-y-6">
      <div className="relative w-full">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3.5 z-10 flex items-center text-zinc-500"
        >
          <Search size={16} />
        </span>
        <input
          type="search"
          enterKeyHint="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search projects…"
          aria-label="Search projects"
          className="w-full rounded-full border border-zinc-200 bg-card py-2.5 pl-10 pr-12 text-base text-zinc-900 shadow-sm transition-[border-color,box-shadow] duration-150 ease-[var(--ease-smooth-out)] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:text-zinc-50 dark:focus-visible:ring-zinc-600 md:text-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
            className="absolute inset-y-0 right-1 z-10 flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full text-zinc-500 hover:text-zinc-900 dark:text-muted-foreground dark:hover:text-zinc-100"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            aria-pressed={filter === cat}
            className={`min-h-10 cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-[background-color,color,box-shadow,scale] duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              filter === cat
                ? "bg-card text-foreground shadow-[var(--elevation-raised)]"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {getCategoryLabel(cat)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredProjects.map((project, index) => (
            <motion.div
              layout
              key={project.slug}
              exit={exitAnimation}
              transition={layoutTransition}
              className="project-card-enter"
              style={{ animationDelay: `${Math.min(index, 5) * 35}ms` }}
            >
              <ProjectCard route={route} {...project} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredProjects.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No projects match{deferredQuery ? <> &ldquo;{deferredQuery}&rdquo;</> : null}
            {filter !== "all" ? <> in {getCategoryLabel(filter)}</> : null}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setFilter("all");
            }}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-secondary px-4 text-sm font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-[color-mix(in_oklch,var(--secondary)_90%,var(--foreground))] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
