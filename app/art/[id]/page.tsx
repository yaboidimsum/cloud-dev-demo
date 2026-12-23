import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { X } from "lucide-react";
import { ArtStage } from "@/components/art-stage";
import { ART_ITEMS } from "@/data/art-items";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Only slugs generated at build time exist; anything else is a real 404 status,
// not a 200 streamed past the loading skeleton.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(ART_ITEMS).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const item = ART_ITEMS[id];
  if (!item) return {};
  const description = `Interactive UI experiment: ${item.title} (${item.tags.join(", ")}).`;
  return {
    title: item.title,
    description,
    openGraph: {
      title: `${item.title} · Awan`,
      description,
      type: "article",
    },
  };
}

export default async function ArtDetailPage({ params }: PageProps) {
  const { id } = await params;
  const item = ART_ITEMS[id];

  if (!item) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl px-6 pb-24 pt-12 sm:px-4">
      <header className="mb-10 flex items-center justify-between gap-4">
        <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          {item.title}
        </h1>
        <Link
          href="/art"
          aria-label="Close"
          className="relative flex h-9 w-9 items-center justify-center rounded-md text-zinc-500 transition-[background-color,color,scale] duration-150 ease-out hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.96] before:absolute before:-inset-1 dark:text-muted-foreground dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>

      <ArtStage stageWidth={item.stageWidth}>{item.component}</ArtStage>

      <article className="flex min-w-0 flex-col gap-10 text-[15px] leading-[1.7]">
        {item.explanation}
      </article>
    </div>
  );
}
