import type { Metadata } from "next";
import type React from "react";
import { Suspense } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getBlogPostList, loadBlogPost } from "@/app/helpers/file-helpers";
import BlogHeader from "@/components/blog-header";
import ClientContent from "@/components/client-content";
import { CoverImage } from "@/components/cover-image";
import CopyablePre from "@/components/copyable-pre";
import { Figure, Gallery, MdxImage, MdxImg } from "@/components/mdx-figure";
import BlogDetailSkeleton from "@/components/skeleton/blog-detail-skeleton";
import ClientContentSkeleton from "@/components/skeleton/client-content-skeleton";
import ViewTracker from "@/components/view-tracker";
import { extractHeadings } from "@/lib/mdx-utils";

const route = "projects";

const components = {
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 className="mb-4 mt-6 text-2xl font-medium text-balance" {...props} />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 className="mb-3 mt-5 text-xl font-medium text-balance" {...props} />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className="mb-2 mt-4 text-lg font-semibold text-balance" {...props} />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mb-4 text-zinc-700 dark:text-zinc-300" {...props} />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      className="text-blue-600 underline decoration-from-font underline-offset-2 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
      {...props}
    />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mb-4 list-disc pl-5" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="mb-4 list-decimal pl-5" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="mb-1" {...props} />
  ),
  code: (props: React.HTMLAttributes<HTMLElement>) => (
    <code
      className="rounded bg-zinc-100 px-1 py-0.5 text-sm dark:bg-zinc-800"
      {...props}
    />
  ),
  img: MdxImg,
  pre: CopyablePre,
  Gallery,
  Figure,
  Image: MdxImage,
  Link,
};

// Only slugs generated at build time exist; anything else is a real 404 status,
// not a 200 streamed past the loading skeleton.
export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getBlogPostList(route);
  return posts.map((post) => ({ id: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata | null> {
  const { id } = await params;
  const blogpostData = await loadBlogPost(id, route);

  if (!blogpostData) return null;

  const { frontmatter } = blogpostData;

  return {
    metadataBase: new URL("https://cloudev.netlify.app/"),
    title: `${frontmatter.title}`,
    description: `${frontmatter.abstract}`,
    alternates: {
      canonical: `/projects/${id}`,
    },
    openGraph: {
      title: `${frontmatter.title} · Awan`,
      description: `${frontmatter.abstract}`,
      type: "article",
      ...(frontmatter.src ? { images: [frontmatter.src] } : {}),
    },
  };
}

async function AppleDevContent({ id }: { id: string }) {
  const projectData = await loadBlogPost(id, route);

  if (!projectData) {
    notFound();
  }

  const { frontmatter, content } = projectData;
  const headings = extractHeadings(content);

  return (
    <Suspense fallback={<ClientContentSkeleton />}>
      <ClientContent headings={headings}>
        {frontmatter.src && (
          <CoverImage src={frontmatter.src} className="mb-8 rounded-lg" />
        )}

        <BlogHeader
          title={frontmatter.title}
          publishedOn={frontmatter.publishedOn}
          abstract={frontmatter.abstract}
          authorPict={frontmatter.authorPict}
          slug={id}
          type="project"
        />

        {content ? (
          <div className="w-full min-w-0">
            <MDXRemote source={content} components={components} />
          </div>
        ) : (
          <span className="mt-16 block">Content will be added soon!</span>
        )}
      </ClientContent>
    </Suspense>
  );
}

export default async function AppleDevDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="relative mx-auto flex w-full max-w-3xl min-w-0 flex-col pl-2 pt-8">
      <ViewTracker slug={id} type="project" />

      <Link
        href="/projects"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-zinc-500 transition-colors duration-150 ease-out hover:text-zinc-900 dark:text-muted-foreground dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Projects
      </Link>

      <Suspense fallback={<BlogDetailSkeleton />}>
        <AppleDevContent id={id} />
      </Suspense>
    </div>
  );
}
