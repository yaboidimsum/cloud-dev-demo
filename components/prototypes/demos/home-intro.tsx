"use client";

import Image from "next/image";
import PressCards from "@/components/press-cards";
import type { Demo, DemoProps } from "../types";
import { Lede, Marks, Now, Plain, Proof } from "./intro/variants";

// Rebuilt from the original prototype (/proto/intro): Home's header with only the intro swapped.
const VIEWS = { Now, Plain, Lede, Marks, Proof };

function View({ variant }: DemoProps) {
  const V = VIEWS[variant as keyof typeof VIEWS];
  return (
    <div className="rounded-xl border border-border bg-background p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full shadow-[var(--elevation-raised)]">
          <Image src="/kumo.svg" alt="" width={28} height={28} />
        </div>
        <h3 className="text-xl font-medium text-foreground">Awan</h3>
      </div>
      <V />
      <PressCards className="mt-6" />
    </div>
  );
}

export const homeIntro: Demo = {
  notes: { Now: { status: "Rejected", text: "What Home said before: iOS apps in SwiftUI, with no word about the AI tools." } },
  variants: ["Now", "Plain", "Lede", "Marks", "Proof"],
  controls: [],
  View,
};
