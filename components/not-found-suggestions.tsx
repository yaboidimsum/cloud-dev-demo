"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import type { IndexEntry } from "@/lib/search-index";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

// Ranks pages by how close their slug or title is to the last segment of the missed URL,
// with a small bonus for the same section (/projects, /blogs). 0.6 is the cut-off where
// matches stopped looking like typos when tried against real broken links.
function closest(path: string, entries: IndexEntry[]) {
  const parts = path.split("/").filter(Boolean);
  const section = normalize(parts[0] ?? "");
  // Every segment after the section is a candidate, so /projects/spacesheep/team still
  // finds SpaceSheep! (the section itself would always match its own index page).
  const words = (parts.length > 1 ? parts.slice(1) : parts).map(normalize).filter(Boolean);
  if (!words.length) return [];
  return entries
    .map((entry) => {
      const segments = entry.href.split("/").filter(Boolean);
      const slug = normalize(segments.at(-1) ?? "home");
      const title = normalize(entry.title);
      const distance = Math.min(
        ...words.map((word) =>
          Math.min(
            editDistance(word, slug) / Math.max(word.length, slug.length),
            editDistance(word, title.slice(0, word.length + 2)) / word.length,
          ),
        ),
      );
      const sameSection = segments[0] && editDistance(section, normalize(segments[0])) <= 2;
      return { entry, score: distance - (sameSection ? 0.08 : 0) };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .filter((match) => match.score < 0.6)
    .map((match) => match.entry);
}

// `path` stands in for the address bar, for the /prototypes demo.
export default function NotFoundSuggestions({ entries, path }: { entries: IndexEntry[]; path?: string }) {
  const current = usePathname();
  const raw = path ?? current;
  let pathname = raw;
  try {
    pathname = decodeURIComponent(raw);
  } catch {}
  const [top, ...rest] = closest(pathname, entries);

  return (
    <>
      <p className="font-mono text-xs break-all text-muted-foreground">404 · {pathname}</p>
      <h1 className="mt-2 text-xl font-medium text-balance text-foreground">
        {top ? "That link is a little off" : "Page not found"}
      </h1>
      <p className="mt-2 max-w-[60ch] text-pretty text-muted-foreground">
        {top
          ? "Nothing lives at this address. This looks like the closest match:"
          : "This page doesn't exist, or it moved. The link may be old or have a typo."}
      </p>

      {top && (
        <Link
          href={top.href}
          className={`group mt-6 flex items-center gap-4 rounded-xl bg-card p-3 shadow-[var(--elevation-raised)] transition-[box-shadow,scale] duration-150 ease-out hover:shadow-[var(--elevation-raised-hover)] active:scale-[0.99] ${focusRing}`}
        >
          {top.src ? (
            // eslint-disable-next-line @next/next/no-img-element -- one small thumbnail
            <img
              src={top.src}
              alt=""
              className="aspect-[16/10] w-20 shrink-0 rounded-md bg-muted object-cover sm:w-36"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex aspect-[16/10] w-20 shrink-0 items-center justify-center rounded-md bg-muted text-lg font-medium text-muted-foreground sm:w-36"
            >
              {top.title.charAt(0)}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted-foreground">{top.group}</span>
            <span className="mt-0.5 line-clamp-2 font-medium text-balance text-foreground">{top.title}</span>
            {top.abstract && (
              <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{top.abstract}</span>
            )}
          </span>
          <ArrowRight
            aria-hidden="true"
            className="mr-1 size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-out group-hover:translate-x-0.5"
          />
        </Link>
      )}

      {rest.length > 0 && (
        <>
          <p className="mt-8 text-xs font-medium text-muted-foreground">Also close</p>
          <ul className="mt-2 divide-y divide-border">
            {rest.map((entry) => (
              <li key={entry.value}>
                <Link
                  href={entry.href}
                  className={`flex min-h-12 items-center justify-between gap-4 text-sm transition-opacity duration-150 active:opacity-60 ${focusRing}`}
                >
                  <span className="truncate text-foreground">{entry.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{entry.group}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
