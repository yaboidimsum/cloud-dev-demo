import type { Metadata } from "next";
import type React from "react";
import { Suspense } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import rehypeHighlight from "rehype-highlight";
import { getBlogPostList, loadBlogPost } from "@/app/helpers/file-helpers";
import BlogHeader from "@/components/blog-header";
import ClientContent from "@/components/client-content";
import CopyablePre from "@/components/copyable-pre";
import BlogDetailSkeleton from "@/components/skeleton/blog-detail-skeleton";
import ClientContentSkeleton from "@/components/skeleton/client-content-skeleton";
import ViewTracker from "@/components/view-tracker";
import { extractHeadings } from "@/lib/mdx-utils";

const route = "projects";

const components = {
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 className="mb-4 mt-6 text-2xl font-semibold text-balance" {...props} />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 className="mb-3 mt-5 text-xl font-semibold text-balance" {...props} />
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
  div: ({
    align,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & { align?: string }) => (
    <div className={align === "justify" ? "mb-4 text-start" : ""} {...props} />
  ),
  img: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img
      loading="lazy"
      decoding="async"
      className="rounded-lg -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
      {...props}
    />
  ),
  pre: CopyablePre,
  Image,
  Link,
};

const options = {
  mdxOptions: {
    remarkPlugins: [],
    rehypePlugins: [rehypeHighlight],
  },
};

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
    openGraph: {
      images: `${frontmatter.src}`,
    },
  };
}

async function ProjectContent({ id }: { id: string }) {
  const projectData = await loadBlogPost(id, route);

  if (!projectData) {
    return <div>Project not found</div>;
  }

  const { frontmatter, content } = projectData;
  const headings = extractHeadings(content);

  return (
    <Suspense fallback={<ClientContentSkeleton />}>
      <ClientContent headings={headings}>
        {frontmatter.src && (
          <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-lg">
            <Image
              src={frontmatter.src}
              alt={frontmatter.title}
              fill
              sizes="(min-width: 768px) 732px, 100vw"
              className="object-cover -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
              priority
            />
          </div>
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
            <MDXRemote
              source={content}
              components={components}
              options={options}
            />
          </div>
        ) : (
          <span className="mt-16 block">Content will be added soon!</span>
        )}
      </ClientContent>
    </Suspense>
  );
}

export default async function ProjectDetail({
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
        <ProjectContent id={id} />
      </Suspense>
    </div>
  );
}
