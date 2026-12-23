import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getBlogPostList } from "@/app/helpers/file-helpers";
import AppleLocation from "@/components/apple-location";
import { COVERS } from "@/components/selected-work/covers";

export const metadata: Metadata = {
  title: "Apple Developer Academy",
  description:
    "Seven challenges from Apple Developer Academy @ Central Jakarta (Cohort 2026), from UX discovery to shipping SpaceSheep! on the App Store.",
};

const COHORT_ORDER: { slug: string; step: string; label: string }[] = [
  { slug: "challenge-0", step: "00", label: "Challenge 0" },
  { slug: "challenge-1-courage-industry", step: "01", label: "Challenge 1" },
  { slug: "challenge-2-rujak-meal", step: "02", label: "Challenge 2" },
  { slug: "hitch-ride-proposal", step: "03", label: "Challenge 3" },
  { slug: "bisindo-sign-language-coreml", step: "04", label: "Challenge 4" },
  { slug: "challenge-5-trail", step: "05", label: "Challenge 5" },
  { slug: "spacesheep", step: "06", label: "Final · App Store" },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default async function AppleDevPage() {
  const all = await getBlogPostList("projects");
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const projects = COHORT_ORDER.flatMap(({ slug, step, label }) => {
    const p = bySlug.get(slug);
    return p ? [{ ...p, step, label }] : [];
  });

  return (
    <div className="pt-8 pb-20">
      <Link
        href="/"
        className={`mb-8 inline-flex min-h-11 w-fit items-center text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground ${focusRing}`}
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>

      <div className="mb-6 flex flex-col gap-2">
        <AppleLocation text="Apple Developer Academy @ Central Jakarta" />
        <h1 className="text-3xl font-medium text-balance text-foreground">
          Apple Developer Academy (Cohort 2026)
        </h1>
      </div>

      <p className="mb-8 max-w-[58ch] text-[16px] leading-[1.6] text-pretty text-muted-foreground">
        From Challenge 0 wayfinding to an App Store ARKit game — every iteration from my year at
        Apple Developer Academy @ Central Jakarta, in order.
      </p>

      <ol className="relative space-y-6 border-l border-border pl-6">
        {projects.map((p) => {
          const cover = COVERS[p.slug];
          const stack = p.stack ?? [];
          return (
            <li key={p.slug} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[29px] size-2 rounded-full bg-border ring-4 ring-background"
              />
              <Link
                href={`/projects/${p.slug}`}
                className={`group -m-2 block rounded-xl p-2 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary/50 ${focusRing}`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                      <span className="font-mono font-medium text-foreground">{p.step}</span>
                      <span>·</span>
                      <span>{p.label}</span>
                      {stack.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="truncate">{stack.slice(0, 3).join(", ")}</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 text-[16px] font-semibold tracking-normal text-foreground">
                      {cover?.name ?? p.title}
                    </h2>
                    <p className="mt-0.5 text-sm text-pretty text-muted-foreground">
                      {cover?.line ?? p.abstract}
                    </p>
                  </div>

                  {p.src && (
                    <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-36">
                      <Image src={p.src} alt="" fill sizes="(min-width: 640px) 144px, 92vw" className="object-cover" />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-lg shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]"
                      />
                    </div>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
