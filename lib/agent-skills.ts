export type SkillTag = "Motion" | "Design" | "Engineering" | "Workflow";

export type AgentSkill = {
  name: string;
  /** GitHub owner/repo the skill installs from. The owner is its creator. */
  source: string;
  note: string;
  tag: SkillTag;
  /** When I picked it up (ISO date). */
  added: string;
  via?: { tweetId: string; handle: string };
};

export const SKILL_TAGS: SkillTag[] = ["Motion", "Design", "Engineering", "Workflow"];

export const AGENT_SKILLS: AgentSkill[] = [
  {
    name: "flat-isometric-motion",
    source: "julianromli/ai-skills",
    note: "Draws looping flat-isometric SVG scenes (blocks, wallets, terminals) that animate live in the page, with motion blur and reduced-motion support.",
    tag: "Motion",
    added: "2026-12-06",
    via: { tweetId: "2129489558941385204", handle: "faizintifada" },
  },
  {
    name: "extract-taste",
    source: "ibelick/skills",
    note: "Turns any visual reference into a canvas of its taste in real code: palette, fonts, type scale and key elements, for an agent to build from.",
    tag: "Design",
    added: "2026-12-04",
    via: { tweetId: "2128766346716500384", handle: "Ibelick" },
  },
  {
    name: "ui-sdk",
    source: "vercel-labs/ui",
    note: "Teaches an agent to compose ui-sdk's components, and build the ones it doesn't ship from @ui-sdk/core, instead of hand-rolling dialogs and comboboxes.",
    tag: "Design",
    added: "2026-12-02",
  },
  {
    name: "agent-browser",
    source: "vercel-labs/agent-browser",
    note: "A browser CLI an agent can drive: open a page, click, fill forms, screenshot, read the console.",
    tag: "Engineering",
    added: "2026-08-15",
  },
  {
    name: "vercel-react-best-practices",
    source: "vercel-labs/agent-skills",
    note: "Vercel's React and Next.js performance rules, applied while the code is being written rather than in review.",
    tag: "Engineering",
    added: "2026-08-15",
  },
  {
    name: "transitions-dev",
    source: "Jakubantalik/transitions.dev",
    note: "Production-ready CSS transitions for the everyday pieces: badges, dropdowns, modals, number pop-ins, icon swaps.",
    tag: "Motion",
    added: "2026-07-27",
  },
  {
    name: "transitions-polish",
    source: "Jakubantalik/transitions.dev",
    note: "Tunes motion you already have against one token scale for duration, distance, blur and easing.",
    tag: "Motion",
    added: "2026-07-27",
  },
  {
    name: "frontend-design",
    source: "anthropics/skills",
    note: "Pushes an agent off templated defaults toward a deliberate aesthetic direction and typography.",
    tag: "Design",
    added: "2026-07-13",
  },
  {
    name: "improve",
    source: "shadcn/improve",
    note: "A read-only senior review of a codebase that ends in prioritized plans another agent can execute.",
    tag: "Engineering",
    added: "2026-07-13",
  },
  {
    name: "grill-me",
    source: "mattpocock/skills",
    note: "Interrogates a plan or design one question at a time until the weak spots show.",
    tag: "Workflow",
    added: "2026-07-13",
  },
  {
    name: "caveman",
    source: "juliusbrussee/caveman",
    note: "Terse replies that keep every technical fact and drop the filler. Fewer tokens, same answer.",
    tag: "Workflow",
    added: "2026-07-13",
  },
];

export const creatorOf = (s: AgentSkill) => s.source.split("/")[0];

export type InstallMode = "command" | "prompt";

export function installText(s: AgentSkill, mode: InstallMode) {
  const cmd = `npx skills add ${s.source} --skill ${s.name}`;
  return mode === "command"
    ? cmd
    : `Install the "${s.name}" agent skill by running \`${cmd}\` in this project, then tell me in one line when you'll use it.`;
}
