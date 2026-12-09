import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EmbeddedTweet, TweetNotFound } from "react-tweet";
import { getTweet } from "react-tweet/api";
import AgentSkillsList from "@/components/agent-skills/agent-skills-list";
import { AGENT_SKILLS } from "@/lib/agent-skills";

export const metadata: Metadata = {
  title: "Agent skills",
  description: "Public agent skills I keep installed, with the command or an AI prompt to install each one.",
};

// Tweets are fetched at build time and refreshed daily; a deleted tweet falls back to a notice.
export const revalidate = 86400;

export default async function AgentSkillsPage() {
  const tweets: Record<string, ReactNode> = {};
  await Promise.all(
    AGENT_SKILLS.flatMap((s) => (s.via ? [s.via.tweetId] : [])).map(async (id) => {
      const t = await getTweet(id).catch(() => undefined);
      tweets[id] = t ? <EmbeddedTweet tweet={t} /> : <TweetNotFound />;
    }),
  );

  return (
    <div className="pt-8">
      <Link
        href="/resources"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Resources
      </Link>
      <h1 className="mb-2 text-3xl font-medium text-foreground">Agent skills</h1>
      <p className="mb-8 max-w-[41rem] text-sm text-pretty text-muted-foreground">
        Public skills I keep installed, and the posts that led me to them. Copy the command, or
        copy a prompt and let your agent install it.
      </p>
      <AgentSkillsList tweets={tweets} />
    </div>
  );
}
