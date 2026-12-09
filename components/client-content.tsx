"use client";

import type React from "react";
import { useRef, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import ImageLightbox from "@/components/image-lightbox";
import TableOfContents from "@/components/table-of-content";
import { useTheme } from "@/context/theme-context";
import { Drawer } from "vaul";

const Giscus = dynamic(() => import("@giscus/react"), {
  ssr: false,
  loading: () => (
    <div className="my-8 h-[340px] w-full motion-safe:animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
  ),
});

interface Heading {
  id: string;
  title: string;
  level: number;
}

interface ClientBlogContentProps {
  children: React.ReactNode;
  headings: Heading[];
  articleClassName?: string;
}

const PROSE_ARTICLE =
  "prose w-full max-w-[41rem] dark:prose-invert prose-headings:scroll-mt-20 prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-pre:bg-transparent prose-pre:p-0";

export default function ClientBlogContent({
  children,
  headings,
  articleClassName = PROSE_ARTICLE,
}: ClientBlogContentProps) {
  const { theme } = useTheme();

  const contentRef = useRef<HTMLDivElement>(null);
  const commentsRef = useRef<HTMLDivElement>(null);
  const [currentId, setCurrentId] = useState<string | null>(
    headings.length > 0 ? headings[0].id : null
  );
  const [showTOC, setShowTOC] = useState(false);
  const [mountComments, setMountComments] = useState(false);

  useEffect(() => {
    const container = contentRef.current;
    if (!container || headings.length === 0) return;

    const headingElements =
      container.querySelectorAll<HTMLHeadingElement>("h1, h2, h3, h4");
    const headingMap = new Map<Element, string>();

    headingElements.forEach((element) => {
      if (!element.id) {
        const headingText = element.textContent?.trim() || "";
        const matchingHeading = headings.find((h) => {
          const cleanTitle = h.title
            .replace(/^(👉|--)\s*/, "")
            .replace(/\s*(?:\.\.\.|…)$/, "")
            .trim()
            .toLowerCase();
          const cleanText = headingText
            .replace(/^(👉|--)\s*/, "")
            .replace(/\s*(?:\.\.\.|…)$/, "")
            .trim()
            .toLowerCase();
          return (
            cleanTitle === cleanText ||
            cleanTitle.includes(cleanText) ||
            cleanText.includes(cleanTitle)
          );
        });

        if (matchingHeading) {
          element.id = matchingHeading.id;
          headingMap.set(element, matchingHeading.id);
        }
      } else if (headings.some((h) => h.id === element.id)) {
        headingMap.set(element, element.id);
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        let topmostVisibleId: string | null = null;
        let minTop = Infinity;

        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = headingMap.get(entry.target);
            const top = entry.boundingClientRect.top;
            if (id && top >= 0 && top < minTop) {
              minTop = top;
              topmostVisibleId = id;
            }
          }
        }

        if (topmostVisibleId) {
          setCurrentId(topmostVisibleId);
        }
      },
      {
        rootMargin: "-100px 0px -66% 0px",
        threshold: 0,
      }
    );

    headingElements.forEach((element) => {
      if (headingMap.has(element)) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [headings]);

  useEffect(() => {
    const target = commentsRef.current;
    if (!target || mountComments) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMountComments(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [mountComments]);

  return (
    <>
      <div className="relative w-full">
        <article
          ref={contentRef}
          className={articleClassName}
        >
          <ImageLightbox>{children}</ImageLightbox>
        </article>

        {headings.length > 0 && (
          <>
            <div className="pointer-events-none absolute -top-10 left-full ml-12 hidden h-full w-56 xl:block 2xl:w-64">
              <div className="pointer-events-auto sticky top-24 mt-10">
                <TableOfContents headings={headings} currentId={currentId} />
              </div>
            </div>

            <Drawer.Root open={showTOC} onOpenChange={setShowTOC}>
              <Drawer.Trigger asChild>
                <button
                  type="button"
                  className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] z-40 flex min-h-11 items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg transition-[background-color,scale] duration-150 ease-out hover:bg-zinc-800 active:scale-[0.96] xl:hidden"
                >
                  Contents
                </button>
              </Drawer.Trigger>
              <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 z-40 bg-black/50" />
                <Drawer.Content className="fixed right-0 bottom-0 left-0 z-50 mt-24 flex max-h-[82dvh] flex-col rounded-t-[24px] border-t border-zinc-200 bg-zinc-50 p-6 outline-none dark:border-zinc-900 dark:bg-zinc-950">
                  <div className="mx-auto mb-4 h-1.5 w-12 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-800" />
                  <Drawer.Title className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                    Table of Contents
                  </Drawer.Title>
                  <div className="overflow-y-auto overscroll-contain pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
                    <TableOfContents
                      headings={headings}
                      currentId={currentId}
                      onItemClick={() => setShowTOC(false)}
                    />
                  </div>
                </Drawer.Content>
              </Drawer.Portal>
            </Drawer.Root>
          </>
        )}
      </div>

      <div ref={commentsRef} className="mt-12 min-h-[340px]">
        {mountComments && (
          <Giscus
            id="comments"
            repo="yaboidimsum/cloud-dev-demo"
            repoId="R_kgDOOkIpzw"
            category="General"
            categoryId="DIC_kwDOOkIpz84CpzVS"
            mapping="pathname"
            strict="0"
            term="Welcome to @giscus/react component!"
            reactionsEnabled="1"
            emitMetadata="0"
            inputPosition="bottom"
            theme={theme}
            lang="en"
            loading="lazy"
          />
        )}
      </div>
      <div className="mb-32" />
    </>
  );
}
