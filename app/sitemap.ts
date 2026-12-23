import type { MetadataRoute } from "next";
import { getBlogPostList } from "@/app/helpers/file-helpers";
import { ART_ITEMS } from "@/data/art-items";
import { PROTOTYPES } from "@/lib/prototypes";

const BASE = "https://cloudev.netlify.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, blogs] = await Promise.all([
    getBlogPostList("projects"),
    getBlogPostList("blogs"),
  ]);

  const staticRoutes = [
    "",
    "/projects",
    "/art",
    "/apple-dev",
    "/prototypes",
    "/blogs",
    "/certificate",
    "/skills",
    "/resources",
    "/agent-skills",
    "/kaleidoscope",
    "/card",
  ].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const projectRoutes = projects.map((p) => ({
    url: `${BASE}/projects/${p.slug}`,
    lastModified: p.publishedOn ? new Date(p.publishedOn) : undefined,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const artRoutes = Object.entries(ART_ITEMS).map(([id, item]) => ({
    url: `${BASE}/art/${id}`,
    lastModified: item.publishedOn ? new Date(item.publishedOn) : undefined,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const prototypeRoutes = PROTOTYPES.map((p) => ({
    url: `${BASE}/prototypes/${p.slug}`,
    lastModified: p.date ? new Date(p.date) : undefined,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const blogRoutes = blogs.map((b) => ({
    url: `${BASE}/blogs/${b.slug}`,
    lastModified: b.publishedOn ? new Date(b.publishedOn) : undefined,
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  return [
    ...staticRoutes,
    ...projectRoutes,
    ...artRoutes,
    ...prototypeRoutes,
    ...blogRoutes,
  ];
}
