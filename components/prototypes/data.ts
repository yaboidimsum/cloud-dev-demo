import type { ReactNode } from "react";
import type { IndexEntry } from "@/lib/search-index";

// What the server hands every prototype demo: real content, so variants are judged on it.
export type ProtoProject = { slug: string; title: string; abstract: string; src: string; year?: string; category?: string; stack?: string[] };
export type ProtoData = {
  projects: ProtoProject[];
  entries: IndexEntry[];
  /** Embedded posts for the agent skills page, rendered on the server. */
  tweets: Record<string, ReactNode>;
};
