import Image from "next/image";
import Link from "next/link";
import { COVERS } from "./covers";
import { WorkCover } from "./work-cover";

export type WorkItem = {
  slug: string;
  title: string;
  abstract: string;
  /** Left out by the loading skeleton, which dithers the empty cover. */
  src?: string;
};

export default function SelectedWork({ items }: { items: WorkItem[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2">
      {items.map((item) => {
        const cover = COVERS[item.slug];
        return (
          <li key={item.slug} className="group relative">
            <div
              className={`relative isolate aspect-video overflow-hidden rounded-xl bg-muted transition-[scale] duration-150 ease-out group-active:scale-[0.985] ${cover || item.src ? "" : "dither-block"}`}
              style={cover && { background: cover.background }}
            >
              {cover ? (
                <WorkCover shot={cover.shot}>
                  <div
                    aria-hidden="true"
                    className="@container absolute inset-0 grid grid-rows-[minmax(0,1fr)] place-items-center"
                  >
                    {cover.art}
                  </div>
                </WorkCover>
              ) : (
                item.src && (
                  <Image src={item.src} alt="" fill sizes="(min-width: 640px) 340px, 90vw" className="object-cover" />
                )
              )}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]"
              />
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <h3 className="min-w-0 truncate text-[15px] font-medium text-foreground">
                <Link
                  href={`/projects/${item.slug}`}
                  className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
                >
                  {cover?.name ?? item.title}
                </Link>
              </h3>
              {cover?.tag && (
                <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                  {cover.tag}
                </span>
              )}
            </div>
            <p
              title={cover?.line ?? item.abstract}
              className="truncate text-sm text-muted-foreground"
            >
              {cover?.line ?? item.abstract}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
