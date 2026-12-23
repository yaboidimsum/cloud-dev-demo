"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { SiClaude, SiOpenai, SiReact, SiSwift } from "react-icons/si";

const body = "max-w-[60ch] text-pretty text-muted-foreground";
const Sub = ({ children }: { children: ReactNode }) => <p className="mt-1 text-sm text-muted-foreground">{children}</p>;

// 1. Now — what's live.
export const Now = () => (
  <>
    <Sub>iOS &amp; Design Engineer · Jakarta</Sub>
    <p className={`mt-4 ${body}`}>
      I design and build native iOS apps in SwiftUI, from Figma prototype to TestFlight. Right now I&apos;m shipping apps
      at the Apple Developer Academy. Before that I built design systems and web products in React at Avalon AI.
    </p>
  </>
);

// 2. Plain — one paragraph, closest to the words as given.
export const Plain = () => (
  <p className={`mt-4 ${body}`}>
    Jakarta-based design engineer, 3 years in. I use Claude, Codex and other AI tools to design systems and interfaces,
    and to ship them in React and SwiftUI. Right now that&apos;s iOS apps at the Apple Developer Academy. Before that, it
    was web products at Avalon AI.
  </p>
);

// 3. Lede — two levels: who first and large, how second and quiet.
export const Lede = () => (
  <>
    <p className="mt-5 max-w-[34ch] text-2xl leading-[1.25] font-medium tracking-[-0.02em] text-balance text-foreground">
      Jakarta-based design engineer. 3&nbsp;years of design systems and interfaces, shipped in React and SwiftUI.
    </p>
    <p className={`mt-3 ${body}`}>
      I design, build and ship with Claude, Codex and other AI tools. Now at the Apple Developer Academy, previously at
      Avalon AI.
    </p>
  </>
);

// 4. Marks — the tools as small logos in the sentence, so they're found without reading.
const Mark = ({ icon, bg, children }: { icon: ReactNode; bg: string; children: string }) => (
  <span className="font-medium whitespace-nowrap text-foreground">
    <span
      aria-hidden="true"
      className="mr-1 inline-grid size-[1.2em] place-items-center rounded-[0.32em] align-[-0.16em] text-[0.95em] text-white shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.18)] [&>svg]:size-[0.78em]"
      style={{ background: bg }}
    >
      {icon}
    </span>
    {children}
  </span>
);
export const Marks = () => (
  <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.7] text-pretty text-muted-foreground">
    Jakarta-based design engineer, 3 years in. I use <Mark bg="#d97757" icon={<SiClaude />}>Claude</Mark>,{" "}
    <Mark bg="#161615" icon={<SiOpenai />}>Codex</Mark> and other AI tools to design systems and interfaces, and to ship
    them in <Mark bg="#0b7ea4" icon={<SiReact />}>React</Mark> and <Mark bg="#f05138" icon={<SiSwift />}>SwiftUI</Mark>.
  </p>
);

// 5. Proof — every claim links to the page that backs it up; a mouse also gets a photo of it.
const PEEK = {
  tools: { href: "/agent-skills", img: null },
  systems: { href: "/projects/aura-intelligence", img: "/portfolio/aura/image-1.png" },
  interfaces: { href: "/art", img: null },
  react: { href: "/projects/axen-software", img: "/portfolio/projects/axen-software/header.png" },
  swift: { href: "/projects/hitch-ride-proposal", img: "/portfolio/projects/hitch/image-1.jpg" },
} as const;
function Claim({ to, children }: { to: keyof typeof PEEK; children: string }) {
  const { href, img } = PEEK[to];
  const [on, setOn] = useState(false);
  return (
    <span className="relative inline-block" onPointerEnter={(e) => e.pointerType === "mouse" && setOn(true)} onPointerLeave={() => setOn(false)}>
      <Link
        href={href}
        className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {children}
      </Link>
      {img && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 block w-44 origin-bottom -translate-x-1/2 -rotate-2 rounded-[5px] bg-white p-1.5 shadow-[0_0_0_0.5px_rgb(0_0_0/0.1),0_12px_24px_-8px_rgb(0_0_0/0.3)] transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-opacity dark:bg-zinc-100 ${on ? "opacity-100" : "scale-95 opacity-0"}`}
        >
          <span className="relative block aspect-[3/2] overflow-hidden rounded-[2px] bg-zinc-200">
            <Image src={img} alt="" fill sizes="176px" className="object-cover" />
          </span>
        </span>
      )}
    </span>
  );
}
export const Proof = () => (
  <p className={`mt-4 ${body}`}>
    Jakarta-based design engineer, 3 years in. I use Claude, Codex and <Claim to="tools">other AI tools</Claim> to build{" "}
    <Claim to="systems">design systems</Claim> and <Claim to="interfaces">interfaces</Claim>, and to ship them in{" "}
    <Claim to="react">React</Claim> and <Claim to="swift">SwiftUI</Claim>. Now at the Apple Developer Academy, previously
    at Avalon AI.
  </p>
);
