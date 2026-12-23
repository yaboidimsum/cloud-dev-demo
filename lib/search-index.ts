// Everything the ⌘K palette and the 404 page search over, built on the server.
import { getBlogPostList } from "@/app/helpers/file-helpers";
import { ART_ITEMS } from "@/data/art-items";

export type IndexEntry = {
  value: string;
  href: string;
  title: string;
  group: "Pages" | "Projects" | "Writing" | "Art";
  detail?: string;
  abstract?: string;
  src?: string;
  category?: string;
  stack?: string[];
  keywords?: string[];
  year?: string;
};

const PAGES: IndexEntry[] = [
  { value: "page:/", href: "/", title: "Home", group: "Pages", keywords: ["about", "awan"] },
  { value: "page:/projects", href: "/projects", title: "Projects", group: "Pages", keywords: ["work", "portfolio"] },
  { value: "page:/art", href: "/art", title: "Craft", group: "Pages", keywords: ["art", "craft", "lab", "animation", "experiments"] },
  { value: "page:/blogs", href: "/blogs", title: "Writing", group: "Pages", keywords: ["blog", "posts"] },
  { value: "page:/resources", href: "/resources", title: "Resources", group: "Pages", keywords: ["links", "bookmarks"] },
  { value: "page:/agent-skills", href: "/agent-skills", title: "Agent skills", group: "Pages", keywords: ["skills", "ai", "claude", "npx", "install", "prompts"] },
  { value: "page:/kaleidoscope", href: "/kaleidoscope", title: "Kaleidoscope", group: "Pages", keywords: ["memories", "memory lane", "photos", "years", "timeline"] },
  { value: "page:/prototypes", href: "/prototypes", title: "Prototypes", group: "Pages", keywords: ["decisions", "variants", "design", "process", "linkedin"] },
  { value: "page:/card", href: "/card", title: "Contact card", group: "Pages", keywords: ["vcard", "contact", "qr"] },
];

export async function getSearchIndex(): Promise<IndexEntry[]> {
  const [projects, blogs] = await Promise.all([
    getBlogPostList("projects"),
    getBlogPostList("blogs"),
  ]);
  return [
    ...PAGES,
    ...projects.map((p) => ({
      value: `project:${p.slug}`,
      href: `/projects/${p.slug}`,
      title: p.title,
      group: "Projects" as const,
      detail: p.category,
      abstract: p.abstract,
      src: p.src,
      category: p.category,
      stack: p.stack,
      keywords: [...(p.stack ?? []), ...(p.tags ?? [])],
      year: p.publishedOn?.slice(0, 4),
    })),
    ...blogs.map((b) => ({
      value: `blog:${b.slug}`,
      href: `/blogs/${b.slug}`,
      title: b.title,
      group: "Writing" as const,
      abstract: b.abstract,
      year: b.publishedOn?.slice(0, 4),
    })),
    ...Object.entries(ART_ITEMS).map(([id, a]) => ({
      value: `art:${id}`,
      href: `/art/${id}`,
      title: a.title,
      group: "Art" as const,
      keywords: a.tags,
      year: a.publishedOn.slice(0, 4),
    })),
  ];
}
