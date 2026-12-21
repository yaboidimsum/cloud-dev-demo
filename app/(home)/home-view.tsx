import { ArrowRight, FileText, Github, Linkedin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type React from "react";
import type { IconType } from "react-icons";
import { SiClaude, SiOpenai, SiReact, SiSwift } from "react-icons/si";
import AvailabilityIndicator from "@/components/availability-indicator";
import ContactSheet from "@/components/contact-sheet";
import ExperienceTimeline from "@/components/experience-timeline";
import PressCards from "@/components/press-cards";
import experienceData from "@/data/experience.json";

const PROFILES = [
  { label: "GitHub", href: "https://github.com/yaboidimsum", icon: Github },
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

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** A tool's name with its logo, kept on one line. */
function Tool({
  icon: Icon,
  color,
  tiled = false,
  children,
}: {
  icon: IconType;
  color: string;
  /** The logo is already a tile with the mark cut out of it, so it fills ours. */
  tiled?: boolean;
  children: string;
}) {
  return (
    <span className="font-medium whitespace-nowrap text-foreground">
      {/* 1.1em tile. Its bottom sits 0.2em under the baseline, which puts its middle on the
          middle of the capitals (SF's cap height is 0.7em). */}
      <Icon
        aria-hidden="true"
        className={`mr-[0.3em] inline-block size-[1.1em] overflow-hidden rounded-[0.25em] align-[-0.2em] shadow-[0_0_0_0.5px_rgb(255_255_255/0.2)] ${tiled ? "bg-[linear-gradient(#fff,#fff)] bg-size-[92%_92%] bg-center bg-no-repeat" : "p-[0.17em] text-white"}`}
        style={tiled ? { color } : { background: color }}
      />
      {children}
    </span>
  );
}

function publishedYear(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : String(date.getFullYear());
}

// "Aug 2021 - Aug 2025" → "2021–2025", "Feb 2026 - Present" → "2026–Now"
function yearRange(period: string) {
  const [from, to] = period.split(/\s+-\s+/);
  const start = from?.match(/\d{4}/)?.[0];
  const end = to && /present/i.test(to) ? "Now" : to?.match(/\d{4}/)?.[0];
  if (!end || start === end) return start ?? period;
  return `${start}–${end}`;
}

function SectionHeading({
  id,
  children,
  aside,
}: {
  id: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-sm font-semibold text-foreground">
        {children}
      </h2>
      {aside}
    </div>
  );
}

export type WorkItem = {
  slug: string;
  title: string;
  abstract: string;
  publishedOn: string;
  /** Left out by the loading skeleton, which dithers the empty thumbnail. */
  src?: string;
};

// The whole home page apart from its data. page.tsx fills it in and loading.tsx dithers it,
// so the skeleton always has the page's exact layout.
export default function HomeView({
  work,
  activity,
}: {
  work: WorkItem[];
  activity: React.ReactNode;
}) {
  return (
    <>
      <header className="mb-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full bg-white shadow-[var(--elevation-raised)] select-none dark:bg-zinc-950">
                <Image
                  src="/kumo.svg"
                  alt=""
                  width={28}
                  height={28}
                  priority
                  className="h-full w-full object-contain"
                />
              </div>
              <h1 className="text-xl font-medium text-foreground">Awan</h1>
            </div>
          </div>

          <nav aria-label="Profiles" className="-mt-2 -mr-2.5 flex">
            {PROFILES.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} (opens in new tab)`}
                title={label}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,scale] duration-150 ease-out hover:bg-secondary hover:text-foreground active:scale-[0.96] ${focusRing}`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.7] text-pretty text-muted-foreground">
          Jakarta-based design engineer, 3 years in. I use{" "}
          <Tool icon={SiClaude} color="#d97757">Claude</Tool>,{" "}
          <Tool icon={SiOpenai} color="#161615">Codex</Tool> and other AI tools to design systems and
          interfaces, and to ship them in <Tool icon={SiReact} color="#0b7ea4">React</Tool> and{" "}
          <Tool icon={SiSwift} color="#f05138" tiled>SwiftUI</Tool>.
        </p>

        <PressCards className="mt-6" />

        <ContactSheet />
      </header>

      <section aria-labelledby="now-heading" className="mb-12">
        <h2 id="now-heading" className="sr-only">
          Now
        </h2>
        <dl className="grid grid-cols-[5.5rem_1fr] gap-x-4 gap-y-2.5 border-y border-border py-4 text-sm">
          <dt className="text-muted-foreground">Status</dt>
          <dd>
            <AvailabilityIndicator available={true} />
          </dd>
        </dl>
      </section>

      {work.length > 0 && (
        <section aria-labelledby="work-heading" className="mb-12">
          <SectionHeading
            id="work-heading"
            aside={
              <Link
                href="/projects"
                className={`inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground ${focusRing}`}
              >
                All projects
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            Selected work
          </SectionHeading>
          <ul className="space-y-1">
            {work.map((p) => (
              <li
                key={p.slug}
                className="group relative -mx-2 flex items-center gap-4 rounded-lg px-2 py-2.5 transition-colors duration-150 hover:bg-secondary active:bg-secondary"
              >
                <div
                  className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-md bg-muted ${p.src ? "" : "dither-block"}`}
                >
                  {p.src && (
                    <Image
                      src={p.src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-medium text-foreground">
                    <Link
                      href={`/projects/${p.slug}`}
                      className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
                    >
                      {p.title}
                    </Link>
                  </h3>
                  <p className="truncate text-sm text-muted-foreground">
                    {p.abstract}
                  </p>
                </div>
                <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                  {publishedYear(p.publishedOn)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="experience-heading" className="mb-12">
        <SectionHeading id="experience-heading">Experience</SectionHeading>
        <ExperienceTimeline />
      </section>

      <section aria-labelledby="education-heading" className="mb-12">
        <SectionHeading id="education-heading">Education</SectionHeading>
        <ul className="border-t border-border">
          {experienceData.education.slice(0, 2).map((school) => (
            <li
              key={`${school.institution}-${school.period}`}
              className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-b border-border py-3 sm:grid-cols-[6rem_1fr]"
            >
              <span className="pt-px text-sm tabular-nums text-muted-foreground">
                {yearRange(school.period)}
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-medium text-foreground">{school.degree}</h3>
                <p className="text-sm text-muted-foreground">{school.institution}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">
          More:{" "}
          <Link
            href="/skills"
            className={`inline-flex min-h-11 items-center text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground ${focusRing}`}
          >
            Skills
          </Link>
          {" · "}
          <Link
            href="/certificate"
            className={`inline-flex min-h-11 items-center text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground ${focusRing}`}
          >
            Certificates
          </Link>
        </p>
      </section>

      <section aria-labelledby="activity-heading">
        <SectionHeading id="activity-heading">GitHub activity</SectionHeading>
        {activity}
      </section>
    </>
  );
}
