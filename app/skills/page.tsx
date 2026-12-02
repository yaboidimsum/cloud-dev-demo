import type { Metadata } from "next";
import type React from "react";
import { Terminal, Sparkles } from "lucide-react";
import {
  SiTypescript,
  SiPytorch,
  SiPython,
  SiReact,
  SiNextdotjs,
  SiTailwindcss,
  SiFramer,
  SiGithub,
  SiNetlify,
  SiVercel,
  SiPostman,
  SiFigma,
  SiSwr,
  SiSwift,
  SiSketch,
} from "react-icons/si";

function SkillBadge({ icon, name }: { icon: React.ReactNode; name: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-[var(--elevation-raised)] transition-transform duration-150 ease-out motion-safe:hover:-translate-y-0.5 dark:bg-zinc-900 dark:text-zinc-200">
      <span className="text-lg" aria-hidden="true">
        {icon}
      </span>
      <span>{name}</span>
    </div>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <h2 className="mb-3 mt-6 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      &lt; {title} /&gt;
    </h2>
  );
}

export const metadata: Metadata = { title: "Skills" };

export default function Skills() {
  return (
    <div className="mx-auto max-w-4xl pt-8">
      <div className="mb-12">
        <h1 className="mb-2 text-center text-3xl font-medium">Skills</h1>
        <p className="mb-12 text-center text-sm text-muted-foreground">
          which I use day-to-day
        </p>

        <div className="mb-8 max-w-[41rem] space-y-4">
          <p className="text-zinc-700 dark:text-zinc-300">
            My main tech stack is{" "}
            <span className="mx-1 inline-flex items-center rounded-md bg-zinc-100 px-2 py-0.5 text-sm dark:bg-zinc-900">
              <SiNextdotjs
                className="mr-1 text-black dark:text-white"
                aria-hidden="true"
              />{" "}
              Next.js
            </span>{" "}
            framework with{" "}
            <span className="mx-1 inline-flex items-center rounded-md bg-zinc-100 px-2 py-0.5 text-sm dark:bg-zinc-900">
              <SiTailwindcss
                className="mr-1 text-[#06B6D4]"
                aria-hidden="true"
              />{" "}
              Tailwind CSS
            </span>{" "}
            for frontend work.
          </p>

          <p className="text-zinc-700 dark:text-zinc-300">
            I&apos;m also into Deep Learning, using{" "}
            <span className="mx-1 inline-flex items-center rounded-md bg-zinc-100 px-2 py-0.5 text-sm dark:bg-zinc-900">
              <SiPytorch className="mr-1 text-[#EE4C2C]" aria-hidden="true" />{" "}
              PyTorch
            </span>{" "}
            for research. ❤️
          </p>
        </div>

        <div>
          <SectionTitle title="Languages" />
          <div className="flex flex-wrap gap-2">
            <SkillBadge
              icon={<SiTypescript className="text-[#3178C6]" />}
              name="TypeScript"
            />
            <SkillBadge
              icon={<SiPython className="text-[#3776AB]" />}
              name="Python"
            />
            <SkillBadge
              icon={<SiSwift className="text-[#F05138]" />}
              name="SwiftUI"
            />
          </div>

          <SectionTitle title="AI Harness TUI" />
          <div className="flex flex-wrap gap-2">
            <SkillBadge
              icon={<Terminal className="h-4 w-4 text-[#00C853]" />}
              name="OpenCode"
            />
            <SkillBadge
              icon={<Sparkles className="h-4 w-4 text-[#FF00C5]" />}
              name="Antigravity"
            />
          </div>

          <SectionTitle title="Frameworks" />
          <div className="flex flex-wrap gap-2">
            <SkillBadge
              icon={<SiNextdotjs className="text-black dark:text-white" />}
              name="Next.js"
            />
            <SkillBadge
              icon={<SiTailwindcss className="text-[#06B6D4]" />}
              name="Tailwind CSS"
            />
            <SkillBadge
              icon={<SiPytorch className="text-[#EE4C2C]" />}
              name="PyTorch"
            />
          </div>

          <SectionTitle title="Libraries" />
          <div className="flex flex-wrap gap-2">
            <SkillBadge
              icon={
                <SiReact className="text-[#61DAFB] motion-safe:animate-[spin_20s_linear_infinite]" />
              }
              name="React"
            />
            <SkillBadge
              icon={<SiSwr className="text-[#0070F3]" />}
              name="SWR"
            />
          </div>

          <SectionTitle title="Tools" />
          <div className="flex flex-wrap gap-2">
            <SkillBadge
              icon={<SiPostman className="text-[#FF6C37]" />}
              name="Postman"
            />
            <SkillBadge
              icon={<SiFramer className="text-[#0055FF] dark:text-[#FF00C5]" />}
              name="Framer Motion"
            />
            <SkillBadge
              icon={<SiFigma className="text-[#F24E1E]" />}
              name="Figma"
            />
            <SkillBadge
              icon={<SiSketch className="text-[#FDD231]" />}
              name="Sketch"
            />
          </div>

          <SectionTitle title="Platforms" />
          <div className="flex flex-wrap gap-2">
            <SkillBadge
              icon={<SiGithub className="text-[#181717] dark:text-white" />}
              name="GitHub"
            />
            <SkillBadge
              icon={<SiNetlify className="text-[#00C896]" />}
              name="Netlify"
            />
            <SkillBadge
              icon={<SiVercel className="text-black dark:text-white" />}
              name="Vercel"
            />
          </div>

          <p className="mt-8 text-sm text-muted-foreground">
            Few more… but secret hehehe :3
          </p>
        </div>
      </div>
    </div>
  );
}
