"use client";

import { useState } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import {
  SiThreedotjs,
  SiFramer,
  SiCss3,
  SiApple,
  SiTailwindcss,
  SiFigma,
  SiLinear,
} from "react-icons/si";
import type { IconType } from "react-icons";

type ResourceCategory = "all" | "learn" | "use" | "ui" | "interesting-design";

const CATEGORIES: readonly ResourceCategory[] = [
  "all",
  "learn",
  "use",
  "ui",
  "interesting-design",
];

const getCategoryLabel = (cat: ResourceCategory) => {
  switch (cat) {
    case "all":
      return "📚 All";
    case "learn":
      return "📖 Learn";
    case "use":
      return "📝 Docs";
    case "ui":
      return "💻 Library";
    case "interesting-design":
      return "💡 Design Company";
  }
};

interface Resource {
  title: string;
  description: string;
  url: string;
  category: Exclude<ResourceCategory, "all">;
  tags: string[];
  icon: IconType;
  color: string;
}

const RESOURCES: Resource[] = [
  {
    title: "Three.js Journey",
    description:
      "Bruno Simon's ultimate interactive course to learn WebGL, shaders, and 3D graphics using Three.js.",
    url: "https://threejs-journey.com/",
    category: "learn",
    tags: ["WebGL", "3D", "Three.js"],
    icon: SiThreedotjs,
    color: "#6366F1",
  },
  {
    title: "animations.dev",
    description:
      "Emil Kowalski's interactive course on crafting purposeful, performant web animations.",
    url: "https://animations.dev/",
    category: "learn",
    tags: ["Animations", "React", "Design-Engineer"],
    icon: SiFramer,
    color: "#FF00C5",
  },
  {
    title: "aiforui.dev",
    description:
      "Emil Kowalski's interactive course on using AI as a design partner to build high-quality user interfaces.",
    url: "https://aiforui.dev/",
    category: "learn",
    tags: ["AI-UI", "Aesthetics", "Design-Engineer"],
    icon: SiFramer,
    color: "#0082FB",
  },
  {
    title: "Apple Human Interface Guidelines",
    description:
      "Apple's official design system guidelines covering layouts, typography stacks, and accessibility rules.",
    url: "https://developer.apple.com/design/human-interface-guidelines/",
    category: "learn",
    tags: ["Design-System", "A11y", "Apple"],
    icon: SiApple,
    color: "#0066cc",
  },
  {
    title: "Refactoring UI",
    description:
      "Curated design rules and visual tactics to make developer interfaces look considered.",
    url: "https://www.refactoringui.com/",
    category: "learn",
    tags: ["UI-Design", "Aesthetics", "Colors"],
    icon: SiFigma,
    color: "#F6AD55",
  },
  {
    title: "The Linear Method",
    description:
      "Linear's playbook for building product pipelines, structuring issues, and managing developer execution.",
    url: "https://linear.app/method",
    category: "learn",
    tags: ["Productivity", "DX", "Execution"],
    icon: SiLinear,
    color: "#5E6AD2",
  },
  {
    title: "Devanuj Nath",
    description:
      "Devanuj Nath's portfolio showcase of sharp logos, brand identity, and clean visual design systems.",
    url: "https://www.devanujnath.com/",
    category: "learn",
    tags: ["Brand-Design", "Aesthetics", "Inspiration"],
    icon: SiFigma,
    color: "#FF4B2B",
  },
  {
    title: "Interface Craft",
    description:
      "Crafted UI interactions, micro-animations, and interactive components built with Framer Motion and Tailwind CSS.",
    url: "https://interfacecraft.dev",
    category: "learn",
    tags: ["Interactions", "Motion", "Components"],
    icon: SiFramer,
    color: "#6366F1",
  },
  {
    title: "Devouring Details",
    description:
      "A collection of subtle UI micro-interactions, design details, and polished web animation patterns.",
    url: "https://devouringdetails.com",
    category: "learn",
    tags: ["Microinteractions", "UI-Details", "Aesthetics"],
    icon: SiCss3,
    color: "#F59E0B",
  },
  {
    title: "Framer Motion Docs",
    description:
      "Official API reference and spring physics guides for declarative React animations.",
    url: "https://framer.com/motion/",
    category: "use",
    tags: ["React", "Spring-Physics", "Library"],
    icon: SiFramer,
    color: "#0055FF",
  },
  {
    title: "Tailwind CSS Reference",
    description:
      "Rapidly search utility classes, colors, spacing ratios, and custom configuration variables.",
    url: "https://tailwindcss.com/",
    category: "use",
    tags: ["CSS", "Framework", "Utility"],
    icon: SiTailwindcss,
    color: "#06B6D4",
  },
  {
    title: "SF Pro Typography Spec",
    description:
      "Apple's system font documentation, detailing size-tracking tables and layout behaviors.",
    url: "https://developer.apple.com/fonts/",
    category: "use",
    tags: ["Fonts", "Typography", "SF-Pro"],
    icon: SiApple,
    color: "#8E8E93",
  },
  {
    title: "transitions.dev",
    description:
      "Production-ready transition timings, easing curves, and duration scales matching human intent.",
    url: "https://transitions.dev/",
    category: "ui",
    tags: ["CSS", "Motion-Tokens", "Easing"],
    icon: SiCss3,
    color: "#10B981",
  },
  {
    title: "Arlan's Vault",
    description:
      "Arlan Marat's curated collection of creative front-end components, squircle corners, and interactive UI experiments.",
    url: "https://www.arlan.me/vault",
    category: "ui",
    tags: ["UI-Design", "Interaction", "Creative-Coding"],
    icon: SiFramer,
    color: "#FF3366",
  },
  {
    title: "Canvas UI",
    description:
      "Interactive WebGL effects and shader transitions layered over live, standard HTML elements.",
    url: "https://canvasui.dev",
    category: "ui",
    tags: ["WebGL", "Shaders", "HTML"],
    icon: SiThreedotjs,
    color: "#0EA5E9",
  },
  {
    title: "Border Beam",
    description:
      "Jakub Antalík's animated border beam and glowing line outline effects for modern cards and containers.",
    url: "https://beam.jakubantalik.com",
    category: "ui",
    tags: ["Border-Beam", "Glow-Effect", "Card"],
    icon: SiCss3,
    color: "#FF0077",
  },
  {
    title: "Origin UI",
    description:
      "Free, ready-to-copy animated Tailwind CSS and React components built on top of Radix Primitives.",
    url: "https://originkit.dev",
    category: "ui",
    tags: ["React", "TailwindCSS", "Components"],
    icon: SiTailwindcss,
    color: "#38BDF8",
  },
  {
    title: "AI CSS",
    description:
      "Polished, responsive UI components designed specifically for LLM chat interfaces and AI agent applications.",
    url: "https://aicss.dev",
    category: "ui",
    tags: ["AI-UI", "Chat-UX", "TailwindCSS"],
    icon: SiCss3,
    color: "#A855F7",
  },
  {
    title: "Liquid Metal",
    description:
      "Jakub Antalík's liquid metal effect and fluid chrome shaders for buttons and microinteractions.",
    url: "https://metal.jakubantalik.com",
    category: "ui",
    tags: ["WebGL", "Button-FX", "Shaders"],
    icon: SiThreedotjs,
    color: "#94A3B8",
  },
  {
    title: "AI Agent UI (Beautiful UI)",
    description:
      "Crafted primitive components and layout elements tailored for AI interfaces and agents.",
    url: "https://beautiful-ui-five.vercel.app/",
    category: "ui",
    tags: ["AI-Agent-UI", "Primitives", "TailwindCSS"],
    icon: SiFigma,
    color: "#E11D48",
  },
  {
    title: "Agentation",
    description:
      "Annotate interface design elements and compile prompts to brief coding agents.",
    url: "https://agentation.com",
    category: "ui",
    tags: ["Coding-Agent", "Annotate", "Design-Ops"],
    icon: SiLinear,
    color: "#0EA5E9",
  },
  {
    title: "Thinking Orbs",
    description:
      "Jakub Antalík's animated thinking orb graphics and states for conversational AI interfaces.",
    url: "https://orbs.jakubantalik.com",
    category: "ui",
    tags: ["AI-Indicator", "Animation", "Orbs"],
    icon: SiFramer,
    color: "#8B5CF6",
  },
  {
    title: "Gooey",
    description:
      "Jakub Antalík's fluid gooey blob filter effects and organic SVG liquid animation primitives.",
    url: "https://gooey.jakubantalik.com/",
    category: "ui",
    tags: ["SVG-Filter", "Gooey-Effect", "Liquid-FX"],
    icon: SiCss3,
    color: "#10B981",
  },
  {
    title: "Motion Primitives",
    description:
      "UI components and animated primitives crafted with Framer Motion and Tailwind CSS.",
    url: "https://motion-primitives.com",
    category: "ui",
    tags: ["Primitives", "Motion", "React"],
    icon: SiFramer,
    color: "#EC4899",
  },
  {
    title: "React Bits",
    description:
      "An open-source library of customizable, lightweight React animations, background shaders, and interactive components.",
    url: "https://reactbits.dev",
    category: "ui",
    tags: ["React", "Animations", "Shaders"],
    icon: SiFramer,
    color: "#10B981",
  },
  {
    title: "Motion",
    description:
      "The production-ready animation library for JavaScript, React, and Vue (formerly Framer Motion).",
    url: "https://motion.dev",
    category: "ui",
    tags: ["Animations", "JavaScript", "React"],
    icon: SiFramer,
    color: "#FF0055",
  },
  {
    title: "Backgrounds Supply",
    description:
      "Curated collection of SVG, canvas, and CSS ambient background patterns, gradients, and subtle textures.",
    url: "https://backgrounds.supply",
    category: "ui",
    tags: ["Backgrounds", "SVG", "Textures"],
    icon: SiCss3,
    color: "#3B82F6",
  },
  {
    title: "Konvert",
    description:
      "Creative design studio building B2B SaaS and AI product identities, websites, and layout design systems.",
    url: "https://konvert.design/",
    category: "interesting-design",
    tags: ["Studio", "Aesthetics", "Inspiration"],
    icon: SiFigma,
    color: "#8B5CF6",
  },
  {
    title: "Blissful Studio",
    description:
      "An outcome-focused design and development studio building SaaS identities, branding, and interactive digital products.",
    url: "https://blissful-studio.com/",
    category: "interesting-design",
    tags: ["Studio", "Branding", "SaaS"],
    icon: SiFigma,
    color: "#64748B",
  },
  {
    title: "Kargul Studio",
    description:
      "A full-stack design and development studio specializing in custom web design, branding, illustration, and frontend.",
    url: "https://kargul.studio/",
    category: "interesting-design",
    tags: ["Studio", "UI/UX", "Illustration"],
    icon: SiFigma,
    color: "#71717A",
  },
];

function formatHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function ResourceCard({ res }: { res: Resource }) {
  const IconComp = res.icon;
  const host = formatHost(res.url);

  return (
    <article className="group relative h-full transition-[translate,scale] duration-200 ease-[var(--ease-smooth-out)] motion-safe:hover:-translate-y-1.5 active:scale-[0.98]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-lg opacity-0 shadow-[var(--elevation-raised-hover)] transition-opacity duration-200 ease-[var(--ease-smooth-out)] group-hover:opacity-100"
      />
      <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-lg bg-card text-card-foreground shadow-[var(--elevation-raised)]">
        <div
          className="relative flex aspect-video items-center justify-center overflow-hidden border-b border-border bg-zinc-50 dark:bg-zinc-900/80"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 40%, ${res.color}1f 0%, transparent 70%)`,
          }}
        >
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/90 shadow-[var(--elevation-raised)] transition-transform duration-200 ease-out group-hover:scale-105 dark:bg-zinc-950/90">
              <IconComp
                className="h-6 w-6"
                style={{ color: res.color }}
                aria-hidden="true"
              />
            </div>
            <span className="rounded-full bg-background/80 px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
              {host}
            </span>
          </div>
        </div>

        <div className="flex flex-grow flex-col justify-between p-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {getCategoryLabel(res.category)}
              </span>
            </div>

            <h2 className="mb-1 text-base font-semibold text-zinc-900 dark:text-zinc-50">
              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors duration-150 after:absolute after:inset-0 group-hover:text-blue-600 focus-visible:outline-none focus-visible:underline dark:group-hover:text-white"
              >
                {res.title}
                <ExternalLink
                  className="h-3.5 w-3.5 opacity-60 transition-opacity duration-150 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </a>
            </h2>
            <p className="mb-4 text-xs leading-relaxed text-pretty text-muted-foreground">
              {res.description}
            </p>
          </div>

          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {res.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-zinc-100/70 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800/70 dark:text-zinc-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Resources() {
  const [filter, setFilter] = useState<ResourceCategory>("all");

  const filteredResources =
    filter === "all"
      ? RESOURCES
      : RESOURCES.filter((r) => r.category === filter);

  return (
    <div className="pt-8">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 w-fit items-center text-zinc-500 transition-colors duration-150 ease-out hover:text-zinc-900 dark:text-muted-foreground dark:hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back to Home
      </Link>

      <div className="mb-12">
        <h1 className="mb-2 text-3xl font-medium text-zinc-900 dark:text-zinc-50">
          Resources
        </h1>
        <p className="mb-8 max-w-[41rem] text-sm text-pretty text-muted-foreground">
          A curated collection of design guidelines, courses, and utilities that
          I learn from and use in daily engineering work.
        </p>

        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              aria-pressed={filter === cat}
              className={`min-h-10 cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] ${
                filter === cat
                  ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100/80 text-zinc-700 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              {getCategoryLabel(cat)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {filteredResources.map((res) => (
            <ResourceCard res={res} key={res.title} />
          ))}
        </div>
      </div>
    </div>
  );
}
