import type { Metadata } from "next";
import type React from "react";
import { Suspense } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import rehypeHighlight from "rehype-highlight";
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

const route = "blogs";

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
};

const options = {
  mdxOptions: {
    remarkPlugins: [],
    rehypePlugins: [rehypeHighlight],
  },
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
    openGraph: {
      title: `${frontmatter.title} · Awan`,
      description: `${frontmatter.abstract}`,
      type: "article",
      ...(frontmatter.src ? { images: [frontmatter.src] } : {}),
    },
  };
}

async function BlogContent({ id }: { id: string }) {
  const blogData = await loadBlogPost(id, route);

  if (!blogData) {
    notFound();
  }

  const { frontmatter, content } = blogData;
  const headings = extractHeadings(content);

  return (
    <>
      {frontmatter.src && (
        <CoverImage src={frontmatter.src} className="mb-8 rounded-lg" />
      )}

      <BlogHeader
        title={frontmatter.title}
        publishedOn={frontmatter.publishedOn}
        abstract={frontmatter.abstract}
        authorPict={frontmatter.authorPict}
        slug={id}
        type="blog"
      />

      <Suspense fallback={<ClientContentSkeleton />}>
        <ClientContent headings={headings}>
          {content ? (
            <MDXRemote source={content} components={components} options={options} />
          ) : (
            <span className="mt-16 block">Content will be added soon!</span>
          )}
        </ClientContent>
      </Suspense>
    </>
  );
}

export default async function BlogDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="mx-auto flex w-full max-w-4xl min-w-0 flex-col pl-2 pt-8">
      <ViewTracker slug={id} type="blog" />

      <Link
        href="/blogs"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-zinc-500 transition-colors duration-150 ease-out hover:text-zinc-900 dark:text-muted-foreground dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Blogs
      </Link>

      <Suspense fallback={<BlogDetailSkeleton />}>
        <BlogContent id={id} />
      </Suspense>
    </div>
  );
}
