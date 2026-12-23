"use client";

import type { ReactNode } from "react";
import { ArtFrame } from "@/components/art-stage";
import { ART_ITEMS } from "@/data/art-items";
import type { Control, Demo, DemoProps } from "../types";

// Both art prototypes are about phone widths. The "screen" is laid out at its real width and
// scaled to fit the stage, so a 390px phone reads the same on any monitor.
const SCREENS: Record<string, number> = { "390 phone": 390, "320 phone": 320, Desktop: 768 };
const isPhone = (s: string) => SCREENS[s] < 640;
// Page padding on a phone: main p-4 + layout px-4 + page px-6, both sides.
const column = (w: number) => (w < 640 ? w - 112 : 640);

const frameBox =
  "relative mx-auto flex items-center justify-center overflow-hidden rounded-[12px] border border-zinc-100 bg-zinc-50/50 dark:border-zinc-900 dark:bg-zinc-900/50";

function Screen({ width, children }: { width: number; children: ReactNode }) {
  return (
    <ArtFrame stageWidth={width} className="flex justify-center overflow-hidden rounded-xl border border-border bg-background py-6">
      <div style={{ width }} className="flex flex-col items-center">
        {children}
      </div>
    </ArtFrame>
  );
}

// A frame at an explicit size: ArtFrame fills it and scales pieces that declare a width.
function Frame({
  width,
  ratio,
  minHeight,
  stageWidth,
  children,
}: {
  width: number;
  ratio?: number;
  minHeight?: number;
  stageWidth?: number;
  children: ReactNode;
}) {
  return (
    <div style={{ width, aspectRatio: ratio, minHeight }} className="flex">
      <ArtFrame stageWidth={stageWidth} className={`${frameBox} w-full`}>
        {children}
      </ArtFrame>
    </div>
  );
}

const screenControl: Control = { key: "screen", label: "Screen", type: "select", options: Object.keys(SCREENS), value: "390 phone" };

// --- Art index cards -------------------------------------------------------------------------

const CARD_PIECES = ["nav-searchbar", "dynamic-drawer", "multi-step-card", "card-hover"];

function CardsView({ variant, values }: DemoProps) {
  const w = SCREENS[values.screen as string];
  const phone = isPhone(values.screen as string);
  const bleed = values.bleed === "On" && variant === "Tall" && phone;
  const card = column(w) + (bleed ? 48 : 0);
  return (
    <Screen width={w}>
      <div className="grid gap-6" style={{ width: card }}>
        {CARD_PIECES.map((id) => {
          const item = ART_ITEMS[id];
          const ratio =
            variant === "Tall" && phone ? 1 / +values.ratio : 16 / 9;
          const stageWidth =
            variant === "Thumbnail" ? +values.design : variant === "Tall" ? item.stageWidth : undefined;
          return (
            <article key={id} className="rounded-[20px] bg-white p-2 shadow-[var(--elevation-raised)] dark:bg-zinc-950">
              <Frame width={card - 16} ratio={ratio} stageWidth={stageWidth}>
                {item.component}
              </Frame>
              <div className="flex items-center justify-between gap-3 px-2 pt-2.5 pb-1">
                <span className="truncate text-sm font-medium text-foreground">{item.title}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{item.publishedOn.slice(0, 10)}</span>
              </div>
            </article>
          );
        })}
      </div>
    </Screen>
  );
}

export const artCard: Demo = {
  variants: ["Tall", "Thumbnail", "Current"],
  controls: [
    screenControl,
    { key: "ratio", label: "Tall (h/w)", type: "range", min: 1, max: 1.6, step: 0.05, value: 1.15, only: ["Tall"] },
    { key: "bleed", label: "Bleed into page padding", type: "select", options: ["On", "Off"], value: "On", only: ["Tall"] },
    { key: "design", label: "Thumbnail design width", type: "range", min: 400, max: 800, step: 8, value: 624, unit: "px", only: ["Thumbnail"] },
  ],
  View: CardsView,
};

// --- Art detail stage -------------------------------------------------------------------------

const STAGE_PIECES = ["nav-searchbar", "dynamic-island", "multi-step-card", "interactable-trash", "dynamic-drawer"];

function StageView({ variant, values }: DemoProps) {
  const w = SCREENS[values.screen as string];
  const phone = isPhone(values.screen as string);
  const item = ART_ITEMS[values.piece as string];
  // Below 640px the stage widens into the page's 24px side padding.
  const width = phone ? column(w) + 48 : 640;
  const ratio = !phone ? 1344 / 620 : variant === "Fit" ? undefined : 1 / +values.ratio;
  const stageWidth = variant === "Scaled" && phone ? 640 : variant === "Tall" ? item.stageWidth : undefined;
  return (
    <Screen width={w}>
      <div style={{ width: phone ? column(w) : 640 }} className="mb-4 text-left">
        <p className="text-base font-semibold text-foreground">{item.title}</p>
      </div>
      <Frame width={width} ratio={ratio} minHeight={variant === "Fit" && phone ? +values.minHeight : undefined} stageWidth={stageWidth}>
        {item.component}
      </Frame>
    </Screen>
  );
}

export const artStage: Demo = {
  variants: ["Tall", "Scaled", "Fit"],
  controls: [
    screenControl,
    { key: "piece", label: "Piece", type: "select", options: STAGE_PIECES, value: "nav-searchbar" },
    { key: "ratio", label: "Tall (h/w)", type: "range", min: 1, max: 1.6, step: 0.05, value: 1.15, only: ["Tall", "Scaled"] },
    { key: "minHeight", label: "Min height", type: "range", min: 240, max: 520, step: 10, value: 380, unit: "px", only: ["Fit"] },
  ],
  View: StageView,
};
