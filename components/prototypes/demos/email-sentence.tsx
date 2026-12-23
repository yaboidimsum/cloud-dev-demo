"use client";

import { useState } from "react";
import PressCards from "@/components/press-cards";
import type { Demo, DemoProps } from "../types";
import Sheet from "./email/sheet";
import { Buttons, Card, Now, Sentence } from "./email/variants";

// Rebuilt from the original prototype (/proto/email): the ways Home's header ends, under the real
// intro and press cards. Every version opens the same sheet.
const VIEWS = { Now, Buttons, "Contact card": Card, Sentence };

function View({ variant }: DemoProps) {
  const [open, setOpen] = useState(false);
  const V = VIEWS[variant as keyof typeof VIEWS];
  return (
    <div className="rounded-xl border border-border bg-background p-5 sm:p-6">
      <h3 className="text-xl font-medium text-foreground">Awan</h3>
      <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.7] text-pretty text-muted-foreground">
        Jakarta-based design engineer, 3&nbsp;years in. I use Claude, Codex and other AI tools to design systems and interfaces, and to ship them in React and SwiftUI.
      </p>
      <PressCards className="mt-6" />
      <V openSheet={() => setOpen(true)} />
      <Sheet open={open} onOpenChange={setOpen} />
    </div>
  );
}

export const emailSentence: Demo = {
  notes: {
    Now: { status: "Rejected", text: "The bare Gmail address under the press cards, underlined, looking like a form field." },
    "Contact card": { status: "Rejected", text: "An iOS-style “Get in touch” row: a second card under the press cards." },
    Sentence: { status: "Kept", text: "“Say hello by email, or book a call.” It shipped one step earlier, before the press cards." },
  },
  variants: ["Now", "Buttons", "Contact card", "Sentence"],
  controls: [],
  View,
};
