"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Copy, Search, X } from "lucide-react";
import CommandPalette from "@/components/command-palette";
import ContactSheet from "@/components/contact-sheet";
import ExperienceTimeline, { type Job } from "@/components/experience-timeline";
import FilterBar from "@/components/filter-bar";
import ImageLightbox from "@/components/image-lightbox";
import { Figure, Gallery } from "@/components/mdx-figure";
import NotFoundSuggestions from "@/components/not-found-suggestions";
import { contact } from "@/data/contact";
import experience from "@/data/experience.json";
import type { IndexEntry } from "@/lib/search-index";
import type { ProtoData } from "../data";
import type { Demo, DemoProps } from "../types";

// Six features from plans/ui-sdk-features-decision.md. The kept version of each is the real
// component the site ships; the rejected ones are rebuilt here.

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const button = `inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-secondary px-4 text-sm font-medium text-foreground transition-[background-color,scale] duration-150 hover:bg-secondary/80 active:scale-[0.96] ${focusRing}`;
const sheetBase = "m-0 max-w-none bg-transparent p-0 backdrop:bg-black/40 open:flex";

const FEATURES: Record<string, string[]> = {
  "⌘K palette": ["Spotlight", "Preview", "Thumb"],
  Lightbox: ["Theater", "Filmstrip", "Bottom sheet"],
  "Projects filter": ["Segmented", "Facets"],
  "404 page": ["Suggest", "Search"],
  Contact: ["Sheet", "Popover", "Copy only"],
  Timeline: ["Parity", "Ledger"],
};

// --- ⌘K palette -------------------------------------------------------------------------------

// "contains" marks one run; "fuzzy" marks scattered letters, which is what read as broken.
function marks(title: string, q: string, fuzzy: boolean): ReactNode {
  if (!q) return title;
  const lower = title.toLowerCase();
  if (!fuzzy) {
    const i = lower.indexOf(q);
    return i < 0 ? title : <>{title.slice(0, i)}<mark className="bg-transparent font-semibold text-foreground">{title.slice(i, i + q.length)}</mark>{title.slice(i + q.length)}</>;
  }
  let k = 0;
  return [...title].map((ch, i) =>
    k < q.length && ch.toLowerCase() === q[k] ? (k++, <mark key={i} className="bg-transparent font-semibold text-foreground">{ch}</mark>) : ch,
  );
}

function matches(title: string, q: string, fuzzy: boolean) {
  const t = title.toLowerCase();
  if (!fuzzy) return t.includes(q);
  let k = 0;
  for (const ch of t) if (ch === q[k]) k++;
  return k === q.length;
}

function useResults(entries: IndexEntry[], query: string, fuzzy: boolean) {
  const q = query.trim().toLowerCase();
  return useMemo(() => entries.filter((e) => !q || matches(e.title, q, fuzzy)).slice(0, 12), [entries, q, fuzzy]);
}

function ResultList({ results, active, query, fuzzy, onPick, onHover }: { results: IndexEntry[]; active: number; query: string; fuzzy: boolean; onPick: (e: IndexEntry) => void; onHover: (i: number) => void }) {
  return (
    <ul role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto overscroll-contain p-2">
      {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">No results for “{query}”.</li>}
      {results.map((e, i) => (
        <li
          key={e.value}
          role="option"
          aria-selected={i === active}
          onMouseMove={() => onHover(i)}
          onClick={() => onPick(e)}
          className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-sm text-muted-foreground ${i === active ? "bg-muted" : ""}`}
        >
          <span className="truncate">{marks(e.title, query.trim().toLowerCase(), fuzzy)}</span>
          <span className="shrink-0 text-xs">{e.group}</span>
        </li>
      ))}
    </ul>
  );
}

function RebuiltPalette({ entries, fuzzy, shape }: { entries: IndexEntry[]; fuzzy: boolean; shape: "Preview" | "Thumb" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const results = useResults(entries, query, fuzzy);
  const hit = results[Math.min(active, results.length - 1)];
  const pick = (e: IndexEntry) => {
    dialog.current?.close();
    router.push(e.href);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && hit) pick(hit);
  };
  const input = (
    <div className="flex items-center gap-2.5 border-border px-4">
      <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <input
        aria-label="Search the site"
        placeholder="Search projects, writing, art…"
        value={query}
        onChange={(e) => (setQuery(e.target.value), setActive(0))}
        onKeyDown={onKey}
        enterKeyHint="go"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="h-13 min-w-0 flex-1 bg-transparent text-base outline-none"
      />
    </div>
  );
  const list = <ResultList results={results} active={active} query={query} fuzzy={fuzzy} onPick={pick} onHover={setActive} />;
  return (
    <>
      <button type="button" className={button} onClick={() => dialog.current?.showModal()}>
        <Search className="size-4" aria-hidden="true" /> Search
      </button>
      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className={shape === "Thumb" ? `${sheetBase} fixed inset-x-0 top-auto bottom-0 w-full` : `${sheetBase} m-auto mt-[12dvh] w-[min(52rem,calc(100%-2rem))]`}
      >
        {shape === "Thumb" ? (
          <div className="flex w-full flex-col rounded-t-2xl border border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-2xl">
            {list}
            <div className="border-t border-border">{input}</div>
          </div>
        ) : (
          <div className="grid w-full overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:grid-cols-[1fr_18rem]">
            <div>
              <div className="border-b border-border">{input}</div>
              {list}
            </div>
            <div className="hidden border-l border-border p-4 sm:block">
              {hit?.src ? (
                <Image src={hit.src} alt="" width={288} height={180} className="aspect-[16/10] w-full rounded-md bg-muted object-cover" />
              ) : (
                <div className="aspect-[16/10] rounded-md bg-muted" />
              )}
              <p className="mt-3 text-sm font-medium text-foreground">{hit?.title}</p>
              {hit?.abstract && <p className="mt-1 line-clamp-4 text-sm text-muted-foreground">{hit.abstract}</p>}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

// --- Lightbox ---------------------------------------------------------------------------------

const SHOTS = [
  { src: "/portfolio/projects/bisindo-coreml/image-1.jpg", alt: "Bisindo Sign Language app interface", width: 1920, height: 1080 },
  { src: "/portfolio/projects/bisindo-coreml/image-2.jpg", alt: "CoreML model training pipeline", width: 1080, height: 1920 },
  { src: "/portfolio/projects/bisindo-coreml/image-4.jpg", alt: "Camera stream processing", width: 1206, height: 1206 },
  { src: "/portfolio/projects/bisindo-coreml/image-5.jpg", alt: "Live prototype demonstration", width: 1280, height: 1707 },
];

function RebuiltLightbox({ shape }: { shape: "Filmstrip" | "Sheet" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const open = (n: number) => (setI(n), dialog.current?.showModal());
  const shot = SHOTS[i];
  const nav = (d: number) => setI((n) => (n + d + SHOTS.length) % SHOTS.length);
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {SHOTS.map((s, n) => (
          <button key={s.src} type="button" onClick={() => open(n)} aria-label={`Open ${s.alt}`} className={`cursor-zoom-in overflow-hidden rounded-lg ${focusRing}`}>
            <Image src={s.src} alt="" width={s.width} height={s.height} sizes="320px" className="h-auto w-full" />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        onKeyDown={(e) => (e.key === "ArrowRight" ? nav(1) : e.key === "ArrowLeft" ? nav(-1) : null)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className={shape === "Sheet" ? `${sheetBase} fixed inset-x-0 top-auto bottom-0 w-full` : `${sheetBase} m-auto w-[min(48rem,calc(100%-2rem))]`}
      >
        <div className={`flex w-full flex-col gap-3 border border-border bg-card p-3 shadow-2xl ${shape === "Sheet" ? "rounded-t-2xl pb-[max(0.75rem,env(safe-area-inset-bottom))]" : "rounded-2xl"}`}>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span className="tabular-nums">{i + 1} / {SHOTS.length}</span>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className={`grid size-11 cursor-pointer place-items-center rounded-full hover:bg-muted ${focusRing}`}>
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className={`relative ${shape === "Sheet" ? "h-[38dvh]" : "h-[52dvh]"}`}>
            <Image src={shot.src} alt={shot.alt} fill sizes="768px" className="object-contain" />
          </div>
          {shape === "Filmstrip" ? (
            <div className="flex justify-center gap-2">
              {SHOTS.map((s, n) => (
                <button key={s.src} type="button" aria-label={`Show ${s.alt}`} aria-current={n === i} onClick={() => setI(n)} className={`relative size-14 cursor-pointer overflow-hidden rounded-md outline-2 outline-offset-2 ${n === i ? "outline-foreground" : "outline-transparent"}`}>
                  <Image src={s.src} alt="" fill sizes="56px" className="object-cover" />
                </button>
              ))}
            </div>
          ) : (
            <div className="flex justify-center gap-2">
              <button type="button" aria-label="Previous image" onClick={() => nav(-1)} className={`grid size-11 cursor-pointer place-items-center rounded-full bg-muted ${focusRing}`}><ChevronLeft className="size-4" aria-hidden="true" /></button>
              <button type="button" aria-label="Next image" onClick={() => nav(1)} className={`grid size-11 cursor-pointer place-items-center rounded-full bg-muted ${focusRing}`}><ChevronRight className="size-4" aria-hidden="true" /></button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

// --- Projects filter --------------------------------------------------------------------------

function Segmented({ projects }: { projects: ProtoData["projects"] }) {
  const types = [...new Set(projects.map((p) => p.category ?? "other"))];
  const [type, setType] = useState("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const searched = projects.filter((p) => !q || p.title.toLowerCase().includes(q));
  const shown = searched.filter((p) => type === "all" || p.category === type);
  return (
    <>
      <FilterBar
        label="Project type"
        noun={["project", "projects"]}
        options={[{ key: "all", label: "All" }, ...types.map((t) => ({ key: t, label: t }))]}
        value={type}
        onValueChange={setType}
        countFor={(k) => (k === "all" ? searched.length : searched.filter((p) => p.category === k).length)}
        shown={shown.length}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search…"
      />
      <ProjectRows rows={shown} />
    </>
  );
}

function Facets({ projects }: { projects: ProtoData["projects"] }) {
  const tools = [...new Set(projects.flatMap((p) => p.stack ?? []))].sort();
  const [on, setOn] = useState<string[]>([]);
  const shown = projects.filter((p) => on.every((t) => p.stack?.includes(t)));
  return (
    <>
      <div role="group" aria-label="Tools" className="mb-6 flex flex-wrap gap-1.5">
        {tools.map((t) => {
          const active = on.includes(t);
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => setOn((now) => (active ? now.filter((x) => x !== t) : [...now, t]))}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs transition-colors duration-150 ${active ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"} ${focusRing}`}
            >
              {t}
              <span className="tabular-nums opacity-60">{projects.filter((p) => p.stack?.includes(t)).length}</span>
            </button>
          );
        })}
      </div>
      <ProjectRows rows={shown} />
    </>
  );
}

function ProjectRows({ rows }: { rows: ProtoData["projects"] }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {rows.slice(0, 8).map((p) => (
        <li key={p.slug} className="flex items-baseline justify-between gap-3 py-3 text-sm">
          <span className="font-medium text-foreground">{p.title}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{p.category}</span>
        </li>
      ))}
      {rows.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No projects use all of these.</li>}
    </ul>
  );
}

// --- 404 --------------------------------------------------------------------------------------

function SearchNotFound({ entries, path }: { entries: IndexEntry[]; path: string }) {
  const [query, setQuery] = useState(path.split("/").filter(Boolean).at(-1)?.replace(/[-_]/g, " ") ?? "");
  const results = useResults(entries, query, false);
  return (
    <>
      <p className="font-mono text-xs text-muted-foreground">404 · {path}</p>
      <h1 className="mt-2 text-xl font-medium text-foreground">Page not found</h1>
      <p className="mt-2 text-muted-foreground">Search for what you were looking for:</p>
      <label className="mt-4 flex items-center gap-2 rounded-lg border border-border px-3">
        <Search className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">Search the site</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none" />
      </label>
      <ul className="mt-2 divide-y divide-border">
        {results.slice(0, 5).map((e) => (
          <li key={e.value}>
            <Link href={e.href} className="flex min-h-11 items-center justify-between gap-3 text-sm text-foreground">
              {e.title} <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
        {results.length === 0 && <li className="py-4 text-sm text-muted-foreground">Nothing matches “{query}”.</li>}
      </ul>
    </>
  );
}

// --- Contact ----------------------------------------------------------------------------------

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      className={button}
      onClick={() => navigator.clipboard.writeText(contact.email).then(() => setCopied(true), () => {})}
    >
      {copied ? <Check className="size-4 text-green-600 dark:text-green-400" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      {copied ? "Copied" : contact.email}
    </button>
  );
}

function Popover() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button type="button" aria-expanded={open} className={button} onClick={() => setOpen((o) => !o)}>
        {contact.email}
      </button>
      {open && (
        <div className="absolute top-full left-0 z-20 mt-2 w-64 origin-top-left rounded-xl border border-border bg-card p-1.5 shadow-xl">
          <CopyEmail />
          {contact.links.filter((l) => ["LinkedIn", "GitHub", "Résumé"].includes(l.label)).map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-between rounded-lg px-3 text-sm hover:bg-muted">
              {l.label} <span className="text-xs text-muted-foreground">{l.detail}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Timeline ---------------------------------------------------------------------------------

function Ledger() {
  const jobs = experience.workHistory as Job[];
  return (
    <ul className="divide-y divide-border border-y border-border">
      {jobs.map((j) => (
        <li key={`${j.company}-${j.period}`}>
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="font-medium text-foreground">{j.title}</span>
                <span className="text-muted-foreground"> · {j.company}</span>
              </span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{j.period}</span>
            </summary>
            <ul className="mb-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {j.description.map((d) => <li key={d}>{d}</li>)}
            </ul>
          </details>
        </li>
      ))}
    </ul>
  );
}

// --- View -------------------------------------------------------------------------------------

function View({ variant, values, data }: DemoProps<ProtoData>) {
  const feature = String(values.feature);
  const fuzzy = values.matching === "Fuzzy";
  let body: ReactNode = null;
  if (feature === "⌘K palette")
    body =
      variant === "Spotlight" ? (
        <CommandPalette entries={data.entries} triggerClassName={`${button} border-0`}>
          <Search className="size-4" aria-hidden="true" /> Search
        </CommandPalette>
      ) : (
        <RebuiltPalette entries={data.entries} fuzzy={fuzzy} shape={variant as "Preview" | "Thumb"} />
      );
  else if (feature === "Lightbox")
    body =
      variant === "Theater" ? (
        <ImageLightbox>
          <Gallery>
            {SHOTS.map((s) => <Figure key={s.src} {...s} />)}
          </Gallery>
        </ImageLightbox>
      ) : (
        <RebuiltLightbox shape={variant === "Filmstrip" ? "Filmstrip" : "Sheet"} />
      );
  else if (feature === "Projects filter") body = variant === "Segmented" ? <Segmented projects={data.projects} /> : <Facets projects={data.projects} />;
  else if (feature === "404 page")
    body = variant === "Suggest" ? <NotFoundSuggestions entries={data.entries} path={String(values.url)} /> : <SearchNotFound entries={data.entries} path={String(values.url)} />;
  else if (feature === "Contact") body = variant === "Sheet" ? <ContactSheet /> : variant === "Popover" ? <Popover /> : <CopyEmail />;
  else body = variant === "Parity" ? <ExperienceTimeline /> : <Ledger />;

  return <div className="min-h-64 rounded-xl border border-border bg-background p-4 sm:p-6">{body}</div>;
}

const kept = (text: string) => ({ status: "Kept" as const, text });
const no = (text: string) => ({ status: "Rejected" as const, text });

export const uiSdk: Demo<ProtoData> = {
  notes: {
    Spotlight: kept("centred, grouped, plain \"contains\" matching. Try Fuzzy on the others."),
    Preview: no("too wide, and the preview pane is hidden on phones."),
    Thumb: no("good on phones, odd with a mouse."),
    Theater: kept("full-screen black, swipe and arrow keys. Tap an image."),
    Filmstrip: no("the heaviest UI."),
    "Bottom sheet": no("image area too short on desktop."),
    Segmented: kept("live count per type, search below."),
    Facets: no("needs clean data first: \"Unity 6 (URP)\" and \"Unity\" are two chips."),
    Suggest: kept("ranked by edit distance on the broken URL."),
    Search: no("more work for the visitor."),
    Sheet: kept("copy email, links, résumé, save contact. Tap the email."),
    Popover: no("cramped on phones."),
    "Copy only": no("the links are less visible."),
    Parity: kept("same look, list semantics, arrow keys between events."),
    Ledger: no("dense rows hide the description that carries the story."),
  },
  variants: (v) => FEATURES[String(v.feature)],
  controls: [
    { key: "feature", label: "Feature", type: "select", options: Object.keys(FEATURES), value: "⌘K palette" },
    { key: "matching", label: "Matching", type: "select", options: ["Contains", "Fuzzy"], value: "Contains", only: ["Preview", "Thumb"] },
    { key: "url", label: "Broken URL", type: "select", options: ["/projects/spacesheap", "/projcts/forest-patrol", "/art/nav-serchbar", "/blogs/2012", "/xyz"], value: "/projects/spacesheap", only: ["Suggest", "Search"] },
  ],
  View,
};
