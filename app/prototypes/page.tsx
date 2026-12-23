import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getBlogPostList } from "@/app/helpers/file-helpers";
import { Preview } from "@/components/prototypes/preview";
import { PROTOTYPES, versionCount, type Prototype } from "@/lib/prototypes";
import { getSearchIndex } from "@/lib/search-index";

export const metadata: Metadata = {
  title: "Prototypes",
  description:
    "UI decisions I prototyped before building: the versions I tried, the one I kept, and why the others lost. Every prototype runs live.",
};

const total = PROTOTYPES.reduce((n, p) => n + versionCount(p), 0);
// Numbered in the order they were run (EXP-01 first); listed newest first.
const RUN = [...PROTOTYPES].sort((a, b) => a.date.localeCompare(b.date) || PROTOTYPES.indexOf(b) - PROTOTYPES.indexOf(a));
const number = (p: Prototype) => `EXP-${String(RUN.indexOf(p) + 1).padStart(2, "0")}`;
const day = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short" });
const KEPT = "bg-[oklch(0.7_0.17_150)]";

/** One dot per version built: the kept one filled, the rest open. */
function Tally({ p }: { p: Prototype }) {
  const n = versionCount(p);
  return (
    <span role="img" aria-label={`${n} versions built, 1 kept`} className="inline-flex shrink-0 items-center gap-1">
      <span className={`size-2.5 rounded-full ${KEPT}`} />
      {Array.from({ length: n - 1 }, (_, i) => (
        <span key={i} className="size-2.5 rounded-full border border-muted-foreground/50" />
      ))}
    </span>
  );
}

export default async function PrototypesPage() {
  const [projects, entries] = await Promise.all([getBlogPostList("projects"), getSearchIndex()]);
  const data = {
    projects: projects.map((x) => ({ slug: x.slug, title: x.title, abstract: x.abstract, src: x.src, year: x.publishedOn.slice(0, 4), category: x.category, stack: x.stack })),
    entries,
    tweets: {},
  };
  return (
    <div className="pt-8">
      <Link
        href="/resources"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Resources
      </Link>
      <h1 className="mb-2 text-3xl font-medium text-balance text-foreground">Prototypes</h1>
      <p className="max-w-[41rem] text-sm text-pretty text-muted-foreground">
        Every UI decision I prototyped before building it. Each card is one experiment: the versions I built, the one that survived, running, and the page it
        lives on now. Open one to flip through all the versions and tune the numbers.
      </p>
      <p className="mt-3 mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className={`size-2 rounded-full ${KEPT}`} /> kept
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full border border-muted-foreground/50" /> discarded
        </span>
        <span>
          · {PROTOTYPES.length} experiments · {total} versions
        </span>
      </p>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
        {PROTOTYPES.map((p) => (
          <li
            key={p.slug}
            id={p.slug}
            className="group relative flex scroll-mt-20 flex-col rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[border-color,box-shadow] duration-150 ease-out hover:border-foreground/20 hover:shadow-[0_6px_18px_-8px_rgb(0_0_0/0.18)] has-[:focus-visible]:border-foreground/30"
          >
            <Preview slug={p.slug} kept={p.kept.name} data={data} shot={p.shot} />
            <div className="mt-4 flex items-center justify-between px-1 font-mono text-[11px] tabular-nums text-muted-foreground">
              <span>{number(p)}</span>
              <time dateTime={p.date}>{day(p.date)}</time>
            </div>
            <h2 className="mt-2 px-1 text-[15px] leading-snug font-semibold text-balance text-foreground">
              {/* The whole card is the link's hit area. */}
              <Link href={`/prototypes/${p.slug}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
                {p.title}
              </Link>
            </h2>
            <p className="mt-2 line-clamp-3 px-1 text-sm text-pretty text-muted-foreground">{p.problem}</p>
            <div className="mt-auto pt-4">
              <div className="flex items-center gap-2.5 rounded-xl bg-muted/60 px-3 py-2.5">
                <Tally p={p} />
                <span title={`${p.kept.name} of ${versionCount(p)}`} className="min-w-0 truncate text-sm text-foreground">
                  <span className="font-medium">{p.kept.name}</span>
                  <span className="text-muted-foreground"> of {versionCount(p)}</span>
                </span>
              </div>
              <p className="mt-3 flex items-center justify-between gap-3 px-1 text-xs text-muted-foreground">
                <span className="truncate">Lives on {p.live.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-colors duration-150 group-hover:text-foreground" aria-hidden="true" />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
