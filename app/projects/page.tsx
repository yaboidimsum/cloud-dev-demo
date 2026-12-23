import type { Metadata } from "next";
import Link from "next/link";
import { getBlogPostList } from "@/app/helpers/file-helpers";
import { ArrowLeft } from "lucide-react";
import ProjectsList from "@/components/projects-list";

export const metadata: Metadata = {
  title: "Projects",
  description: "iOS apps, web interfaces, ML research, and game-jam entries by Awan.",
};

export default async function Projects() {
  const projects = await getBlogPostList("projects");

  return (
    <div className="pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>

      <div className="mb-12">
        <h1 className="mb-2 text-3xl font-medium text-balance text-foreground">
          Projects
        </h1>
        <p className="mb-8 max-w-[41rem] text-sm text-pretty text-muted-foreground">
          iOS apps, web interfaces, ML research and game-jam entries, newest first.
        </p>

        <ProjectsList projects={projects} />
      </div>
    </div>
  );
}
