import { ArrowRight, Github, FileText, Linkedin, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import AvailabilityIndicator from "@/components/availability-indicator";
import ExperienceSection from "@/components/experience-section";
import HomeContributions from "@/components/home-contributions";
import ProjectCard from "@/components/project-card";
import { getBlogPostList } from "@/app/helpers/file-helpers";

const SECONDARY_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/yaboidimsum",
    icon: Github,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/dimas-prihady-setyawan-47a66821a/",
    icon: Linkedin,
  },
  {
    label: "Resume",
    href: "https://drive.google.com/file/d/13rLLhzWqK3bxZ6si2HfLw-zGffVKlMqn/view?usp=sharing",
    icon: FileText,
  },
] as const;

export default async function Home() {
  const projects = await getBlogPostList("projects");
  const featured = projects.filter((p) => p.featured).slice(0, 4);

  return (
    <div className="pt-8 pb-12">
      <header className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-[var(--elevation-raised)] select-none dark:bg-zinc-950">
            <Image
              src="/kumo.svg"
              alt=""
              width={48}
              height={48}
              priority
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-2xl font-medium text-foreground">Awan</h1>
            <p className="text-sm text-muted-foreground">
              Design Engineer · Surabaya, Indonesia
            </p>
          </div>
        </div>

        <div className="max-w-[65ch] space-y-4 text-pretty text-muted-foreground">
          <p>
            I design and build interfaces for the web and iOS, working across
            Figma, React and SwiftUI. Right now I&apos;m shipping native apps at
            the Apple Developer Academy.
          </p>
          <p>
            I care about the details people feel but rarely name: motion,
            type and states. Outside work I listen to dream pop and midwest
            emo, and make digital art.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href="mailto:dprihadisetiawan@gmail.com"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 ease-out hover:bg-[color-mix(in_oklch,var(--primary)_85%,var(--background))] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email me
          </a>
          {SECONDARY_LINKS.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </a>
          ))}
        </div>

        <div className="mt-4">
          <AvailabilityIndicator available={true} />
        </div>
      </header>

      {featured.length > 0 && (
        <section aria-labelledby="featured-heading" className="mb-12">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="featured-heading" className="text-xl font-medium">
              Selected work
            </h2>
            <Link
              href="/projects"
              className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              All projects
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {featured.map((p) => (
              <ProjectCard
                key={p.slug}
                slug={p.slug}
                title={p.title}
                publishedOn={p.publishedOn}
                abstract={p.abstract}
                src={p.src}
                tags={p.tags.slice(0, 3)}
                route="projects"
              />
            ))}
          </div>
        </section>
      )}

      <ExperienceSection />

      <p className="mt-6 text-sm text-muted-foreground">
        More:{" "}
        <Link
          href="/skills"
          className="text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
        >
          Skills
        </Link>
        {" · "}
        <Link
          href="/certificate"
          className="text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
        >
          Certificates
        </Link>
      </p>

      <section aria-labelledby="activity-heading" className="mt-12">
        <h2 id="activity-heading" className="mb-4 text-xl font-medium">
          GitHub activity
        </h2>
        <HomeContributions />
      </section>
    </div>
  );
}
