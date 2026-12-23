"use client";

import { useDeferredValue, useState } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import FilterBar from "@/components/filter-bar";

type ResourceCategory =
  | "all"
  | "learn"
  | "use"
  | "ui"
  | "interesting-design"
  | "portfolio";

const CATEGORIES: readonly ResourceCategory[] = [
  "all",
  "learn",
  "use",
  "ui",
  "interesting-design",
  "portfolio",
];

const getCategoryLabel = (cat: ResourceCategory) => {
  switch (cat) {
    case "all":
      return "All";
    case "learn":
      return "Learn";
    case "use":
      return "Docs";
    case "ui":
      return "Libraries";
    case "interesting-design":
      return "Studios";
    case "portfolio":
      return "Portfolios";
  }
};

interface Resource {
  title: string;
  description: string;
  url: string;
  category: Exclude<ResourceCategory, "all">;
  tags: string[];
  // Site has no favicon; render a monogram instead.
  noFavicon?: boolean;
}

const RESOURCES: Resource[] = [
  {
    title: "Three.js Journey",
    description:
      "Bruno Simon's ultimate interactive course to learn WebGL, shaders, and 3D graphics using Three.js.",
    url: "https://threejs-journey.com/",
    category: "learn",
    tags: ["WebGL", "3D", "Three.js"],
  },
  {
    title: "animations.dev",
    description:
      "Emil Kowalski's interactive course on crafting purposeful, performant web animations.",
    url: "https://animations.dev/",
    category: "learn",
    tags: ["Animations", "React", "Design-Engineer"],
  },
  {
    title: "aiforui.dev",
    description:
      "Emil Kowalski's interactive course on using AI as a design partner to build high-quality user interfaces.",
    url: "https://aiforui.dev/",
    category: "learn",
    tags: ["AI-UI", "Aesthetics", "Design-Engineer"],
  },
  {
    title: "Apple Human Interface Guidelines",
    description:
      "Apple's official design system guidelines covering layouts, typography stacks, and accessibility rules.",
    url: "https://developer.apple.com/design/human-interface-guidelines/",
    category: "learn",
    tags: ["Design-System", "A11y", "Apple"],
  },
  {
    title: "Refactoring UI",
    description:
      "Curated design rules and visual tactics to make developer interfaces look considered.",
    url: "https://www.refactoringui.com/",
    category: "learn",
    tags: ["UI-Design", "Aesthetics", "Colors"],
  },
  {
    title: "The Linear Method",
    description:
      "Linear's playbook for building product pipelines, structuring issues, and managing developer execution.",
    url: "https://linear.app/method",
    category: "learn",
    tags: ["Productivity", "DX", "Execution"],
  },
  {
    title: "Devanuj Nath",
    description:
      "Devanuj Nath's portfolio showcase of sharp logos, brand identity, and clean visual design systems.",
    url: "https://www.devanujnath.com/",
    category: "portfolio",
    tags: ["Brand-Design", "Aesthetics", "Inspiration"],
  },
  {
    title: "Interface Craft",
    description:
      "Crafted UI interactions, micro-animations, and interactive components built with Framer Motion and Tailwind CSS.",
    url: "https://interfacecraft.dev",
    category: "learn",
    tags: ["Interactions", "Motion", "Components"],
  },
  {
    title: "Devouring Details",
    description:
      "A collection of subtle UI micro-interactions, design details, and polished web animation patterns.",
    url: "https://devouringdetails.com",
    category: "learn",
    tags: ["Microinteractions", "UI-Details", "Aesthetics"],
  },
  {
    title: "Framer Motion Docs",
    description:
      "Official API reference and spring physics guides for declarative React animations.",
    url: "https://framer.com/motion/",
    category: "use",
    tags: ["React", "Spring-Physics", "Library"],
  },
  {
    title: "Tailwind CSS Reference",
    description:
      "Rapidly search utility classes, colors, spacing ratios, and custom configuration variables.",
    url: "https://tailwindcss.com/",
    category: "use",
    tags: ["CSS", "Framework", "Utility"],
  },
  {
    title: "SF Pro Typography Spec",
    description:
      "Apple's system font documentation, detailing size-tracking tables and layout behaviors.",
    url: "https://developer.apple.com/fonts/",
    category: "use",
    tags: ["Fonts", "Typography", "SF-Pro"],
  },
  {
    title: "transitions.dev",
    description:
      "Production-ready transition timings, easing curves, and duration scales matching human intent.",
    url: "https://transitions.dev/",
    category: "ui",
    tags: ["CSS", "Motion-Tokens", "Easing"],
  },
  {
    title: "Arlan's Vault",
    description:
      "Arlan Marat's curated collection of creative front-end components, squircle corners, and interactive UI experiments.",
    url: "https://www.arlan.me/vault",
    category: "ui",
    tags: ["UI-Design", "Interaction", "Creative-Coding"],
  },
  {
    title: "Canvas UI",
    description:
      "Interactive WebGL effects and shader transitions layered over live, standard HTML elements.",
    url: "https://canvasui.dev",
    category: "ui",
    tags: ["WebGL", "Shaders", "HTML"],
  },
  {
    title: "Border Beam",
    description:
      "Jakub Antalík's animated border beam and glowing line outline effects for modern cards and containers.",
    url: "https://beam.jakubantalik.com",
    category: "ui",
    tags: ["Border-Beam", "Glow-Effect", "Card"],
  },
  {
    title: "Origin UI",
    description:
      "Free, ready-to-copy animated Tailwind CSS and React components built on top of Radix Primitives.",
    url: "https://originkit.dev",
    category: "ui",
    tags: ["React", "TailwindCSS", "Components"],
  },
  {
    title: "AI CSS",
    description:
      "Polished, responsive UI components designed specifically for LLM chat interfaces and AI agent applications.",
    url: "https://aicss.dev",
    category: "ui",
    tags: ["AI-UI", "Chat-UX", "TailwindCSS"],
  },
  {
    title: "Liquid Metal",
    description:
      "Jakub Antalík's liquid metal effect and fluid chrome shaders for buttons and microinteractions.",
    url: "https://metal.jakubantalik.com",
    category: "ui",
    tags: ["WebGL", "Button-FX", "Shaders"],
  },
  {
    title: "AI Agent UI (Beautiful UI)",
    description:
      "Crafted primitive components and layout elements tailored for AI interfaces and agents.",
    url: "https://beautiful-ui-five.vercel.app/",
    category: "ui",
    tags: ["AI-Agent-UI", "Primitives", "TailwindCSS"],
  },
  {
    title: "Agentation",
    description:
      "Annotate interface design elements and compile prompts to brief coding agents.",
    url: "https://agentation.com",
    category: "ui",
    tags: ["Coding-Agent", "Annotate", "Design-Ops"],
  },
  {
    title: "Thinking Orbs",
    description:
      "Jakub Antalík's animated thinking orb graphics and states for conversational AI interfaces.",
    url: "https://orbs.jakubantalik.com",
    category: "ui",
    tags: ["AI-Indicator", "Animation", "Orbs"],
  },
  {
    title: "Gooey",
    description:
      "Jakub Antalík's fluid gooey blob filter effects and organic SVG liquid animation primitives.",
    url: "https://gooey.jakubantalik.com/",
    category: "ui",
    tags: ["SVG-Filter", "Gooey-Effect", "Liquid-FX"],
    noFavicon: true,
  },
  {
    title: "Motion Primitives",
    description:
      "UI components and animated primitives crafted with Framer Motion and Tailwind CSS.",
    url: "https://motion-primitives.com",
    category: "ui",
    tags: ["Primitives", "Motion", "React"],
  },
  {
    title: "React Bits",
    description:
      "An open-source library of customizable, lightweight React animations, background shaders, and interactive components.",
    url: "https://reactbits.dev",
    category: "ui",
    tags: ["React", "Animations", "Shaders"],
  },
  {
    title: "Motion",
    description:
      "The production-ready animation library for JavaScript, React, and Vue (formerly Framer Motion).",
    url: "https://motion.dev",
    category: "ui",
    tags: ["Animations", "JavaScript", "React"],
  },
  {
    title: "Backgrounds Supply",
    description:
      "Curated collection of SVG, canvas, and CSS ambient background patterns, gradients, and subtle textures.",
    url: "https://backgrounds.supply",
    category: "ui",
    tags: ["Backgrounds", "SVG", "Textures"],
  },
  {
    title: "Inspora",
    description:
      "A curated archive of recent visual design inspiration across web, branding, product, motion, and 3D work.",
    url: "https://www.inspora.design/",
    category: "ui",
    tags: ["Gallery", "Inspiration", "Branding"],
  },
  {
    title: "Konvert",
    description:
      "Creative design studio building B2B SaaS and AI product identities, websites, and layout design systems.",
    url: "https://konvert.design/",
    category: "interesting-design",
    tags: ["Studio", "Aesthetics", "Inspiration"],
  },
  {
    title: "Blissful Studio",
    description:
      "An outcome-focused design and development studio building SaaS identities, branding, and interactive digital products.",
    url: "https://blissful-studio.com/",
    category: "interesting-design",
    tags: ["Studio", "Branding", "SaaS"],
  },
  {
    title: "Kargul Studio",
    description:
      "A full-stack design and development studio specializing in custom web design, branding, illustration, and frontend.",
    url: "https://kargul.studio/",
    category: "interesting-design",
    tags: ["Studio", "UI/UX", "Illustration"],
  },
  {
    title: "Greg Skriloff",
    description:
      "A plain, personal homepage from a developer who likes baking bread and building software.",
    url: "https://gregskril.com",
    category: "portfolio",
    tags: ["Developer", "Personal", "Minimal"],
  },
  {
    title: "Long Wang",
    description:
      "An AI-native product designer's CV site, with shipped work from Alibaba and SeedeAI.",
    url: "https://cv.rocorgi.wang",
    category: "portfolio",
    tags: ["Product-Design", "AI", "CV"],
  },
  {
    title: "Sofiia Matsiutsia",
    description:
      "A London-based product designer's case studies, creative experiments, talks, and events.",
    url: "https://www.matsiutsia.com",
    category: "portfolio",
    tags: ["Product-Design", "Case-Studies", "Experiments"],
  },
  {
    title: "Rinat Seif",
    description:
      "A brand art director's type, illustration systems, and campaigns, laid out as a marking sheet.",
    url: "https://seifrinat.com",
    category: "portfolio",
    tags: ["Art-Direction", "Type", "Illustration"],
  },
  {
    title: "Nithin Aruswamy",
    description:
      "A short, typographic personal page from a builder working on dynamic pricing and AI agents.",
    url: "https://nithinaruswamy.com",
    category: "portfolio",
    tags: ["Developer", "Personal", "Typography"],
  },
];

function formatHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const GROUP_ORDER: Exclude<ResourceCategory, "all">[] = [
  "learn",
  "use",
  "ui",
  "interesting-design",
  "portfolio",
];

function Favicon({ res }: { res: Resource }) {
  const host = formatHost(res.url);
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-card shadow-[var(--elevation-raised)]">
      {res.noFavicon ? (
        <span
          aria-hidden="true"
          className="text-sm font-semibold text-muted-foreground"
        >
          {res.title.charAt(0)}
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- 16px static favicon, no optimisation needed
        <img
          src={`/resources/favicons/${host}.png`}
          alt=""
          width={16}
          height={16}
          loading="lazy"
          decoding="async"
          className="h-4 w-4 rounded-[3px]"
        />
      )}
    </div>
  );
}

function ResourceRow({ res }: { res: Resource }) {
  return (
    <li className="group relative flex min-h-14 items-center gap-3 border-b border-border py-3">
      <Favicon res={res} />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-foreground">
          <a
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="decoration-zinc-300 underline-offset-4 transition-colors duration-150 after:absolute after:inset-0 group-hover:underline focus-visible:underline focus-visible:outline-none dark:decoration-zinc-600"
          >
            {res.title}
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </h3>
        <p className="truncate text-sm text-muted-foreground" title={res.description}>
          {res.description}
        </p>
      </div>
      <span className="hidden shrink-0 font-mono text-xs text-muted-foreground sm:inline">
        {formatHost(res.url)}
      </span>
      <ExternalLink
        className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors duration-150 group-hover:text-foreground"
        aria-hidden="true"
      />
    </li>
  );
}

const OPTIONS = CATEGORIES.map((key) => ({ key, label: getCategoryLabel(key) }));

function matchesQuery(r: Resource, query: string) {
  if (!query) return true;
  return [r.title, r.description, r.url, ...r.tags].some((text) =>
    text.toLowerCase().includes(query),
  );
}

export default function Resources() {
  const [filter, setFilter] = useState<ResourceCategory>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const searched = RESOURCES.filter((r) => matchesQuery(r, deferredQuery));
  const countFor = (key: string) =>
    key === "all" ? searched.length : searched.filter((r) => r.category === key).length;
  const groups = GROUP_ORDER.filter((cat) => filter === "all" || filter === cat)
    .map((cat) => ({
      cat,
      rows: searched.filter((r) => r.category === cat),
    }))
    .filter((g) => g.rows.length > 0);
  const shown = groups.reduce((n, g) => n + g.rows.length, 0);

  return (
    <div className="pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>

      <div className="mb-12">
        <h1 className="mb-2 text-3xl font-medium text-foreground">Resources</h1>
        <p className="mb-8 max-w-[41rem] text-sm text-pretty text-muted-foreground">
          A curated collection of design guidelines, courses, and utilities that
          I learn from and use in daily engineering work. The agent skills I keep installed
          live on <Link href="/agent-skills" className="text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground">their own page</Link>,
          and the UI I prototyped before building it is on <Link href="/prototypes" className="text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground">Prototypes</Link>.
        </p>

        <FilterBar
          label="Resource type"
          noun={["resource", "resources"]}
          options={OPTIONS}
          value={filter}
          onValueChange={(value) => setFilter(value as ResourceCategory)}
          countFor={countFor}
          shown={shown}
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search…"
          segmentedFrom="md"
        />

        {shown === 0 && (
          <div className="flex flex-col items-center gap-3 border-y border-border py-12 text-center">
            <p className="text-sm text-muted-foreground">
              No resources match{deferredQuery ? <> &ldquo;{query.trim()}&rdquo;</> : " this filter"}.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-secondary px-4 text-sm font-medium text-foreground transition-transform duration-150 ease-[var(--ease-smooth-out)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="space-y-10">
          {groups.map(({ cat, rows }) => (
            <section key={cat} aria-labelledby={`resources-${cat}`}>
              <h2
                id={`resources-${cat}`}
                className="mb-2 flex items-baseline gap-2 text-sm font-semibold text-foreground"
              >
                {getCategoryLabel(cat)}
                <span className="text-xs font-normal tabular-nums text-muted-foreground">
                  {rows.length}
                </span>
              </h2>
              <ul className="border-t border-border">
                {rows.map((res) => (
                  <ResourceRow key={res.title} res={res} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
