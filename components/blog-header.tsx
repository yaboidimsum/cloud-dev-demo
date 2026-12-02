"use client";

import React from "react";
import { format } from "date-fns";
import Image from "next/image";
import { Eye, Clock, Heart } from "lucide-react";
import { useViewCounter } from "@/hooks/useViewCounter";

interface BlogHeaderProps {
  title: string;
  publishedOn: string;
  abstract: string;
  authorPict: string;
  slug: string;
  type: "project" | "blog";
}

function BlogHeader({
  title,
  publishedOn,
  abstract,
  authorPict,
  slug,
  type,
}: BlogHeaderProps) {
  const humanizedDate = format(new Date(publishedOn), "MMMM do, yyyy");
  const { views } = useViewCounter(slug, type);

  return (
    <header>
      <div>
        <h1 className="mb-4 mt-6 text-2xl font-bold text-balance lg:text-5xl">
          {title}
        </h1>
        <div className="flex flex-col">
          <p className="mb-4 max-w-[41rem] text-start text-pretty text-muted-foreground">
            {abstract}
          </p>
          <div className="my-6 flex items-center gap-4">
            <Image
              src={authorPict}
              width={48}
              height={48}
              alt="Author Profile"
              className="h-12 w-12 shrink-0 rounded-full object-cover -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
            />
            <div className="flex flex-col">
              <p className="text-lg font-semibold text-zinc-800 dark:text-zinc-50">
                Kumo
              </p>
              <time
                className="text-sm font-medium text-muted-foreground"
                dateTime={publishedOn}
              >
                {humanizedDate}
              </time>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <hr className="border-0 border-t-[var(--border-hairline)] border-zinc-200 dark:border-zinc-800" />
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2 tabular-nums">
                <Eye size={16} aria-hidden="true" />
                <span className="inline-flex items-baseline gap-1">
                  <span className="inline-grid justify-items-end">
                    <span className="invisible [grid-area:1/1]" aria-hidden="true">
                      0000
                    </span>
                    <span className="[grid-area:1/1]">
                      {views !== null ? views : "…"}
                    </span>
                  </span>
                  <span>Views</span>
                </span>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <Clock size={16} aria-hidden="true" />
                  <span>~10 Minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart size={16} aria-hidden="true" />
                  <span className="tabular-nums">0 Likes</span>
                </div>
              </div>
            </div>
            <hr className="border-0 border-t-[var(--border-hairline)] border-zinc-200 dark:border-zinc-800" />
          </div>
        </div>
      </div>
    </header>
  );
}

export default BlogHeader;
