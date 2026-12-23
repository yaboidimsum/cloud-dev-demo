import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/proto/", "/experimental", "/api/"],
    },
    sitemap: "https://cloudev.netlify.app/sitemap.xml",
  };
}
