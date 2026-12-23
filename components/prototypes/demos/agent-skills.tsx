"use client";

import { useState } from "react";
import AgentSkillsList from "@/components/agent-skills/agent-skills-list";
import { InstallBox, ModeSwitch, SourceLink, TweetFrame } from "@/components/agent-skills/install";
import { AGENT_SKILLS, type AgentSkill, type InstallMode } from "@/lib/agent-skills";
import type { ProtoData } from "../data";
import type { Demo, DemoProps } from "../types";

// Directory is the page the site ships. Feed and Split are rebuilt from the decision record.

const month = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });

function Row({ s, mode }: { s: AgentSkill; mode: InstallMode }) {
  return (
    <div>
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <h3 className="text-sm font-semibold text-foreground">{s.name}</h3>
        <SourceLink source={s.source} />
      </div>
      <p className="mt-1 max-w-[65ch] text-sm text-pretty text-muted-foreground">{s.note}</p>
      <div className="mt-3">
        <InstallBox skill={s} mode={mode} />
      </div>
    </div>
  );
}

function Feed({ data }: { data: ProtoData }) {
  const [mode, setMode] = useState<InstallMode>("command");
  const sorted = [...AGENT_SKILLS].sort((a, b) => b.added.localeCompare(a.added));
  const months = [...new Set(sorted.map((s) => month(s.added)))];
  return (
    <>
      <div className="mb-8">
        <ModeSwitch mode={mode} onChange={setMode} />
      </div>
      <div className="space-y-10">
        {months.map((m) => (
          <section key={m} aria-label={m}>
            <h2 className="mb-2 text-sm font-semibold text-foreground">{m}</h2>
            <ol className="divide-y divide-border border-y border-border">
              {sorted.filter((s) => month(s.added) === m).map((s) => (
                <li key={s.name} className="space-y-3 py-5">
                  <Row s={s} mode={mode} />
                  {/* Every post shown in full, which is what made the feed slow to scan. */}
                  {s.via && <TweetFrame>{data.tweets[s.via.tweetId]}</TweetFrame>}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}

function Split({ data }: { data: ProtoData }) {
  const [mode, setMode] = useState<InstallMode>("command");
  const posts = AGENT_SKILLS.filter((s) => s.via);
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-label="Skills">
        <div className="mb-6">
          <ModeSwitch mode={mode} onChange={setMode} />
        </div>
        <ul className="divide-y divide-border border-y border-border">
          {AGENT_SKILLS.map((s) => (
            <li key={s.name} className="py-5">
              <Row s={s} mode={mode} />
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="Posts">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Posts</h2>
        <div className="grid gap-4">
          {posts.map((s) => (
            <TweetFrame key={s.name}>{data.tweets[s.via!.tweetId]}</TweetFrame>
          ))}
        </div>
      </section>
    </div>
  );
}

function View({ variant, data }: DemoProps<ProtoData>) {
  return (
    <div className="rounded-xl border border-border bg-background p-4 sm:p-6">
      {variant === "Directory" ? <AgentSkillsList tweets={data.tweets} /> : variant === "Feed" ? <Feed data={data} /> : <Split data={data} />}
    </div>
  );
}

export const agentSkills: Demo<ProtoData> = {
  variants: ["Directory", "Feed", "Split"],
  controls: [],
  View,
};
