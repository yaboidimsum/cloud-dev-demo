import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { getBlogPostList } from "@/app/helpers/file-helpers";
import { ArrowLeft } from "lucide-react";
import ProjectsList from "@/components/projects-list";

export const metadata: Metadata = { title: "Projects" };

export default async function Projects() {
  const route = "projects";
  const projectPost = await getBlogPostList(route);

  return (
    <div className="pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-zinc-500 transition-colors duration-150 ease-out hover:text-zinc-900 dark:text-muted-foreground dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>

      <div className="mb-12">
        <h1 className="mb-2 text-3xl font-medium text-balance text-zinc-900 dark:text-zinc-50">
          Projects
        </h1>
        <p className="mb-8 max-w-[41rem] text-sm text-pretty text-muted-foreground">
          A curated collection of web applications, mobile software, and
          engineering projects I&apos;ve built.
        </p>

        <ProjectsList projects={projectPost} route={route} />
      </div>
    </div>
  );
}
