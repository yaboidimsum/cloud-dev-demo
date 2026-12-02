import type { Metadata } from "next";
import type React from "react";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import Link from "next/link";
import rehypeHighlight from "rehype-highlight";
import { getBlogPostList, loadBlogPost } from "@/app/helpers/file-helpers";
import ClientContent from "@/components/client-content";
import CopyablePre from "@/components/copyable-pre";
import ProjectDetailSkeleton from "@/components/skeleton/project-detail-skeleton";
import ViewCount from "@/components/view-count";
import ViewTracker from "@/components/view-tracker";
import {
  extractHeadings,
  headingId,
  nodeText,
  readingMinutes,
} from "@/lib/mdx-utils";

const route = "projects";

const TYPE_LABEL: Record<string, string> = {
  "software-engineer": "Software",
  web: "Web",
  mobile: "Mobile",
  game: "Game",
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const bodyText = "text-base leading-7 text-foreground";

// The page title is the only h1, so MDX headings render one level down.
function heading(Tag: "h2" | "h3" | "h4", className: string) {
  return function Heading({
    children,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>) {
    return (
      <Tag
        id={headingId(nodeText(children))}
        className={`scroll-mt-24 font-semibold text-balance text-foreground ${className}`}
        {...props}
      >
        {children}
      </Tag>
    );
  };
}

const components = {
  h1: heading("h2", "mt-10 mb-2 text-2xl"),
  h2: heading("h3", "mt-8 mb-1.5 text-xl"),
  h3: heading("h4", "mt-6 mb-1 text-lg"),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className={`my-2 ${bodyText}`} {...props} />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      className={`text-foreground underline decoration-foreground/25 decoration-1 underline-offset-[3px] transition-[text-decoration-color] duration-150 hover:decoration-foreground ${focusRing}`}
      {...props}
    />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul
      className={`my-2 list-disc space-y-1 pl-6 marker:text-muted-foreground ${bodyText}`}
      {...props}
    />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol
      className={`my-2 list-decimal space-y-1 pl-6 marker:text-muted-foreground ${bodyText}`}
      {...props}
    />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="pl-1" {...props} />
  ),
  // Inline code only; code inside <pre> keeps the highlight.js styling.
  code: (props: React.HTMLAttributes<HTMLElement>) => (
    <code
      className="font-mono [:not(pre)>&]:rounded [:not(pre)>&]:bg-secondary [:not(pre)>&]:px-1.5 [:not(pre)>&]:py-0.5 [:not(pre)>&]:text-[0.85em] [:not(pre)>&]:text-foreground"
      {...props}
    />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="my-3 border-l-[3px] border-foreground pl-4 text-foreground"
      {...props}
    />
  ),
  hr: () => <hr className="my-6 border-border" />,
  div: ({
    align,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & { align?: string }) => (
    <div className={align === "justify" ? "text-start" : undefined} {...props} />
  ),
  img: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img
      loading="lazy"
      decoding="async"
      className="my-3 rounded-md -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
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
    openGraph: frontmatter.src ? { images: frontmatter.src } : undefined,
  };
}

async function ProjectContent({ id }: { id: string }) {
  const projectData = await loadBlogPost(id, route);
  if (!projectData) notFound();

  const { frontmatter, content } = projectData;
  const type = TYPE_LABEL[frontmatter.category] ?? "Project";
  const stack: string[] = frontmatter.stack ?? [];
  const properties: [string, React.ReactNode][] = [
    ...(stack.length ? [["Built with", stack.join(", ")] as [string, string]] : []),
    [
      "Published",
      <time key="published" dateTime={frontmatter.publishedOn}>
        {new Date(frontmatter.publishedOn).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}
      </time>,
    ],
    ["Reading time", `${readingMinutes(content)} min`],
    ["Views", <ViewCount key="views" slug={id} />],
  ];

  return (
    <>
      {frontmatter.src && (
        <div className="relative -mx-4 h-44 overflow-hidden sm:mx-0 sm:h-56 sm:rounded-lg">
          <Image
            src={frontmatter.src}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 732px, 100vw"
            className="object-cover -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
          />
        </div>
      )}

      <div className="max-w-[41rem]">
        <nav aria-label="Breadcrumb" className="mt-4 text-sm text-muted-foreground">
          <Link
            href="/projects"
            className={`inline-flex min-h-11 items-center rounded transition-colors duration-150 hover:text-foreground ${focusRing}`}
          >
            Projects
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span className="text-foreground">{type}</span>
        </nav>

        <h1 className="mt-2 text-[2.25rem] leading-[1.15] font-medium tracking-[-0.02em] text-balance text-foreground sm:text-[2.5rem]">
          {frontmatter.title}
        </h1>

        <dl className="mt-6 grid grid-cols-[7.5rem_1fr] gap-x-4 gap-y-2.5 text-sm">
          {properties.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 tabular-nums text-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        <p className={`mt-6 rounded-md bg-secondary px-4 py-3.5 text-pretty ${bodyText}`}>
          {frontmatter.abstract}
        </p>
      </div>

      <ClientContent
        headings={extractHeadings(content)}
        articleClassName="mt-6 w-full max-w-[41rem] min-w-0 border-t border-border pt-2"
      >
        {content ? (
          <MDXRemote source={content} components={components} options={options} />
        ) : (
          <p className="mt-8 text-muted-foreground">Write-up coming soon.</p>
        )}
      </ClientContent>
    </>
  );
}

export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="relative w-full min-w-0 pt-6">
      <ViewTracker slug={id} type="project" />
      <Suspense fallback={<ProjectDetailSkeleton />}>
        <ProjectContent id={id} />
      </Suspense>
    </div>
  );
}
