"use client";

import Image from "next/image";
import { format } from "date-fns";
import { DitherReveal } from "@/components/dither/dither-reveal";

interface CertificateCardProps {
  title: string;
  publishedOn: string;
  src: string;
  slug: string;
  route: string;
  tags: Array<string>;
}

export function CertificateGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">{children}</div>
  );
}

export default function CertificateCard({
  title,
  publishedOn,
  src,
  tags,
}: CertificateCardProps) {
  let humanizedDate = "Unknown date";
  const parsedDate = new Date(publishedOn);
  if (!isNaN(parsedDate.getTime())) {
    humanizedDate = format(parsedDate, "MMMM do, yyyy");
  }

  return (
    <article className="h-full overflow-hidden rounded-lg bg-card text-card-foreground shadow-[var(--elevation-raised)] flex flex-col justify-between">
      <div className="relative aspect-video overflow-hidden border-b border-border bg-muted">
        <Image
          src={src}
          alt={title || "Certificate thumbnail"}
          fill
          sizes="(min-width: 768px) 360px, 100vw"
          className="object-cover -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
        />
        <DitherReveal />
      </div>

      <div className="flex flex-grow flex-col justify-between p-5">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <time
              className="text-xs font-medium text-muted-foreground"
              dateTime={publishedOn}
            >
              {humanizedDate}
            </time>
          </div>

          <h2 className="mb-1 text-base font-semibold text-zinc-900 dark:text-zinc-50">
            {title}
          </h2>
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
    </article>
  );
}
