"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Eye } from "lucide-react";
import { useViewCounter } from "@/hooks/useViewCounter";

interface ProjectCardProps {
  slug: string;
  title: string;
  publishedOn: string;
  abstract: string;
  src: string;
  route: string;
  tags: Array<string>;
}

export default function ProjectCard({
  slug,
  title,
  publishedOn,
  src,
  abstract,
  route,
  tags,
}: ProjectCardProps) {
  const href = `/${route}/${slug}`;
  const viewType = route === "blogs" ? "blog" : "project";
  const { views } = useViewCounter(slug, viewType);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setIsLoaded(true);
    }
  }, []);

  let humanizedDate = "Unknown date";
  const parsedDate = new Date(publishedOn);
  if (!isNaN(parsedDate.getTime())) {
    humanizedDate = format(parsedDate, "MMMM do, yyyy");
  }

  return (
    <article className="group relative h-full">
      <div className="relative h-full transition-[translate,scale] duration-200 ease-[var(--ease-smooth-out)] motion-safe:group-hover:-translate-y-2 group-active:scale-[0.98]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-lg opacity-0 shadow-[var(--elevation-raised-hover)] transition-opacity duration-200 ease-[var(--ease-smooth-out)] group-hover:opacity-100"
        />
        <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-lg bg-card text-card-foreground shadow-[var(--elevation-raised)]">
          <div
            className={`t-skel relative flex aspect-video items-center justify-center overflow-hidden border-b border-border bg-zinc-100 dark:bg-zinc-900 ${
              isLoaded ? "is-revealed" : ""
            }`}
          >
            <div className="t-skel-skeleton is-pulsing h-full w-full bg-zinc-200 dark:bg-zinc-900" />
            <div className="t-skel-content h-full w-full">
              <Image
                ref={imgRef}
                src={src}
                alt={title || "Project thumbnail"}
                fill
                sizes="(min-width: 640px) 360px, 100vw"
                onLoad={() => setIsLoaded(true)}
                className="object-cover -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
              />
            </div>
          </div>

          <div className="flex flex-grow flex-col justify-between p-5">
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <time
                  className="text-xs font-medium text-muted-foreground"
                  dateTime={publishedOn}
                >
                  {humanizedDate}
                </time>
                <div className="flex items-center justify-end gap-1 text-xs font-medium tabular-nums text-muted-foreground">
                  <Eye size={12} aria-hidden="true" className="shrink-0" />
                  <span className="inline-grid justify-items-end">
                    <span className="invisible [grid-area:1/1]" aria-hidden="true">
                      0000
                    </span>
                    <span className="[grid-area:1/1]">
                      {views !== null ? views : "…"}
                    </span>
                  </span>
                </div>
              </div>

              <h3 className="mb-1 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                <Link
                  href={href}
                  className="transition-colors duration-150 after:absolute after:inset-0 group-hover:underline decoration-zinc-300 underline-offset-4 dark:decoration-zinc-600 focus-visible:outline-none focus-visible:underline"
                >
                  {title}
                </Link>
              </h3>
              <p
                className="mb-4 line-clamp-2 text-sm leading-normal text-pretty text-muted-foreground"
                title={abstract}
              >
                {abstract}
              </p>
            </div>

            <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
              {tags?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-zinc-100/70 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800/70 dark:text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
