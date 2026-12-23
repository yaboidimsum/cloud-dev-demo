import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { getBlogPostList } from "@/app/helpers/file-helpers";
import { ArrowLeft } from "lucide-react";
import ProjectCard from "@/components/project-card";

export const metadata: Metadata = {
  title: "Writing",
  description: "Yearly reflections and engineering notes by Awan.",
};

export default async function Blogs() {
  const route = "blogs";
  const blogPosts = await getBlogPostList(route);

  return (
    <div className="mx-auto max-w-4xl pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-zinc-500 transition-colors duration-150 ease-out hover:text-zinc-900 dark:text-muted-foreground dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>

      <h1 className="mb-8 text-3xl font-medium text-balance">Blogs</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {blogPosts.map(({ slug, ...delegated }) => (
          <ProjectCard key={slug} slug={slug} route={route} {...delegated} />
        ))}
      </div>
    </div>
  );
}
