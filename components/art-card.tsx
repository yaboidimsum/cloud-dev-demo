"use client";

import { format } from "date-fns";
import { type ReactNode, useState } from "react";
import { Copy, Check, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ArtFrame } from "@/components/art-stage";

interface ArtCardProps {
  title: string;
  publishedOn: string;
  src: ReactNode;
  tags?: Array<string>;
  promptText?: string;
  id?: string;
  /** Width the piece needs to lay out; narrower frames scale it down. */
  stageWidth?: number;
}

export default function ArtCard({
  title,
  publishedOn,
  src,
  promptText,
  id,
  stageWidth,
}: ArtCardProps) {
  const [copied, setCopied] = useState(false);

  let humanizedDate = "Unknown date";
  const parsedDate = new Date(publishedOn);
  if (!isNaN(parsedDate.getTime())) {
    humanizedDate = format(parsedDate, "MMM d, yyyy");
  }

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!promptText) return;
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <article className="w-full">
      <div className="vault-card group rounded-[20px] bg-white p-2 shadow-[var(--elevation-raised)] transition-shadow duration-150 ease-out hover:shadow-[var(--elevation-raised-hover)] dark:bg-zinc-950">
        <ArtFrame
          stageWidth={stageWidth}
          className="relative mx-auto flex aspect-video w-full items-center justify-center overflow-hidden rounded-[12px] border border-zinc-100 bg-zinc-50/50 max-sm:aspect-[1/1.15] dark:border-zinc-900 dark:bg-zinc-900/50"
        >
          {src}

          {promptText && (
            <div className="absolute right-3 top-3 z-20 opacity-100 transition-opacity duration-150 focus-within:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy prompt"
                className="relative inline-grid h-8 cursor-pointer place-items-center whitespace-nowrap rounded-md bg-white/95 px-2.5 text-xs font-medium text-zinc-600 shadow-[var(--elevation-raised)] transition-[color,background-color,scale] duration-150 ease-out hover:bg-zinc-50 hover:text-zinc-950 active:scale-[0.96] before:absolute before:-inset-1.5 dark:bg-zinc-900/95 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                <span
                  aria-hidden={!copied}
                  className={`inline-flex items-center gap-1.5 [grid-area:1/1] transition-opacity duration-150 ${
                    copied ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <Check
                    className="h-3.5 w-3.5 text-green-600 dark:text-green-400"
                    aria-hidden="true"
                  />
                  <span className="text-green-600 dark:text-green-400">
                    Copied!
                  </span>
                </span>
                <span
                  aria-hidden={copied}
                  className={`inline-flex items-center gap-1.5 [grid-area:1/1] transition-opacity duration-150 ${
                    copied ? "pointer-events-none opacity-0" : "opacity-100"
                  }`}
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Prompt</span>
                </span>
              </button>
            </div>
          )}
        </ArtFrame>

        <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-2.5">
          {id ? (
            <Link
              href={`/art/${id}`}
              className="inline-flex min-h-9 items-center gap-1 truncate text-sm font-medium text-zinc-900 transition-colors duration-150 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-zinc-50 dark:hover:text-zinc-200"
            >
              <span className="truncate">{title}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 opacity-50 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
              {title}
            </span>
          )}
          <time
            dateTime={publishedOn}
            className="shrink-0 text-xs tabular-nums text-muted-foreground"
          >
            {humanizedDate}
          </time>
        </div>
      </div>
    </article>
  );
}
