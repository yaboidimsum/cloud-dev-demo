"use client";

import { Cat, CodeXml, PawPrint, Sparkles, Telescope } from "lucide-react";
import { CardFront } from "@/components/nfc-card/card-faces";
import { SwiftMark } from "@/components/nfc-card/swift-mark";
import { contact, type CardContact } from "@/data/contact";
import type { Demo, DemoProps } from "../types";

// A placeholder web developer: the real second card is kept out of search, so it isn't shown here.
const person: CardContact = {
  givenName: "Alex",
  familyName: "Rivera",
  nickname: "Alex",
  title: "Web Developer",
  email: "alex@example.com",
  links: [],
  qr: contact.qr,
};

const LUCIDE = { Cat, PawPrint, CodeXml, Sparkles, Telescope };

function Mark({ variant, icon, className }: { variant: string; icon: string; className: string }) {
  const svg = { viewBox: "0 0 32 32", "aria-hidden": true, className } as const;
  if (variant === "Swift") return <SwiftMark className={className} />;
  if (variant === "Cat")
    return (
      <svg {...svg}>
        <path fill="currentColor" d="M9 6l3 5h8l3-5 1 8c2 2 3 5 3 8 0 5-4 8-10 8S7 27 7 22c0-3 1-6 3-8zM25 26c3 0 5-2 5-5h-2c0 2-1 3-3 3z" />
      </svg>
    );
  if (variant === "Constellation") {
    const pts: [number, number][] = [[10, 8], [3, 16], [10, 24], [19, 6], [13, 26], [22, 8], [29, 16], [22, 24]];
    return (
      <svg {...svg} fill="none" stroke="currentColor" strokeWidth={0.8}>
        <polyline points="10,8 3,16 10,24" />
        <line x1={19} y1={6} x2={13} y2={26} />
        <polyline points="22,8 29,16 22,24" />
        {pts.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.4} fill="currentColor" stroke="none" />)}
      </svg>
    );
  }
  if (variant === "Brackets")
    return (
      <svg {...svg}>
        <path fill="currentColor" d="M11 7l3 3-6 6 6 6-3 3-9-9zM21 7l-3 3 6 6-6 6 3 3 9-9zM17.5 4h3.5L14.5 28H11z" />
      </svg>
    );
  if (variant === "Lucide") {
    const Icon = LUCIDE[icon as keyof typeof LUCIDE];
    return <Icon aria-hidden="true" strokeWidth={1.5} className={className} />;
  }
  return null;
}

function View({ variant, values }: DemoProps) {
  return (
    <div className="grid place-items-center rounded-xl border border-border bg-background px-4 py-10">
      <div className="w-full max-w-[23rem] [container-type:inline-size]">
        <div className="relative aspect-[85.6/54] w-full overflow-hidden rounded-[3.7cqw]">
          <CardFront
            contact={person}
            portrait={<div aria-hidden="true" className="grid size-full place-items-center bg-zinc-100 text-[8cqw] font-semibold text-zinc-400">AR</div>}
          />
          {/* Cropped off the top-left corner, clear of the name, where the Swift bird sits on mine. */}
          <div className="pointer-events-none absolute top-[-14cqw] left-[-12cqw] text-[#161616]" style={{ width: `${values.size}cqw`, opacity: +values.opacity }}>
            <Mark variant={variant} icon={String(values.icon)} className="block h-auto w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

const MARKS = ["Cat", "Constellation", "Brackets", "Lucide", "Swift"];

export const cardMark: Demo = {
  notes: {
    None: { status: "Kept", text: "a plain white front." },
    Cat: { status: "Rejected", text: "a drawn sitting cat." },
    Constellation: { status: "Rejected", text: "</> traced as a constellation." },
    Brackets: { status: "Rejected", text: "bold </> brackets." },
    Swift: { status: "Later", text: "the mark on my own card, where it fits an iOS track; on a web developer's card it would misstate the work." },
  },
  variants: ["None", ...MARKS],
  controls: [
    { key: "icon", label: "Lucide icon", type: "select", options: Object.keys(LUCIDE), value: "Cat", only: ["Lucide"] },
    { key: "size", label: "Size", type: "range", min: 30, max: 70, step: 2, value: 50, unit: "cqw", only: MARKS },
    { key: "opacity", label: "Opacity", type: "range", min: 0.04, max: 0.4, step: 0.01, value: 0.1, only: MARKS },
  ],
  View,
};
