import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EmbeddedTweet, TweetNotFound } from "react-tweet";
import { getTweet } from "react-tweet/api";
import { getBlogPostList } from "@/app/helpers/file-helpers";
import { Breakdown, Meta } from "@/components/prototypes/breakdown";
import { RecordStage } from "@/components/prototypes/record-stage";
import { PrototypeStage } from "@/components/prototypes/stage";
import { AGENT_SKILLS } from "@/lib/agent-skills";
import { PROTOTYPES } from "@/lib/prototypes";
import { getSearchIndex } from "@/lib/search-index";

// Posts on the agent skills prototype are fetched at build time and refreshed daily.
export const revalidate = 86400;

export function generateStaticParams() {
  return PROTOTYPES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PROTOTYPES.find((x) => x.slug === slug);
  return p ? { title: `${p.title} · Prototypes`, description: p.problem } : {};
}

export default async function PrototypePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = PROTOTYPES.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = PROTOTYPES[i];
  const next = PROTOTYPES[(i + 1) % PROTOTYPES.length];

  const [projects, entries] = await Promise.all([getBlogPostList("projects"), getSearchIndex()]);
  const tweets: Record<string, ReactNode> = {};
  if (slug === "agent-skills")
    await Promise.all(
      AGENT_SKILLS.flatMap((s) => (s.via ? [s.via.tweetId] : [])).map(async (id) => {
        const t = await getTweet(id).catch(() => undefined);
        tweets[id] = t ? <EmbeddedTweet tweet={t} /> : <TweetNotFound />;
      }),
    );

  return (
    <div className="pt-16 pb-24 sm:pt-8">
      <Link
        href={`/prototypes#${p.slug}`}
        className="mb-8 inline-flex min-h-11 w-fit items-center text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Prototypes
      </Link>
      <h1 className="mb-2 text-3xl font-medium text-balance text-foreground">{p.title}</h1>
      <Meta p={p} />
      <p className="mt-3 max-w-[65ch] text-sm text-pretty text-muted-foreground">{p.problem}</p>
      {p.shot ? (
        <div className="mt-6">
          <RecordStage kept={p.kept} rejected={p.rejected} live={p.live} title={p.title} shot={p.shot} />
        </div>
      ) : (
        <>
      <p className="mt-3 mb-6 max-w-[65ch] text-xs text-pretty text-muted-foreground">
        Switch versions with the picker at the top of the prototype, number keys or ← →.
        R replays. Tune the numbers under Controls and copy them out.
      </p>

      <PrototypeStage
        slug={p.slug}
        data={{
          projects: projects.map((x) => ({ slug: x.slug, title: x.title, abstract: x.abstract, src: x.src, year: x.publishedOn.slice(0, 4), category: x.category, stack: x.stack })),
          entries,
          tweets,
        }}
        record={{ kept: p.kept, rejected: p.rejected }}
      />
        </>
      )}

      <div className="mt-12 border-t border-border pt-8">
        <Breakdown p={p} />
      </div>

      <Link
        href={`/prototypes/${next.slug}`}
        className="mt-10 flex min-h-11 items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        <span>
          Next: <span className="text-foreground">{next.title}</span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  );
}
