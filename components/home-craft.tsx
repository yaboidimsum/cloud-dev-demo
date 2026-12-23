"use client";

import { ArrowRight, ArrowUpRight, Trash } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArtFrame } from "@/components/art-stage";
import ArtViewportGate from "@/components/art-viewport-gate";

const DynamicIsland = dynamic(() => import("@/components/arts/WavelengthBar/dynamic-island"), {
  ssr: false,
});
const IsoTapCard = dynamic(() => import("@/components/arts/IsoTapCard/iso-tap-card"), {
  ssr: false,
});
const ClipPathButton = dynamic(() => import("@/components/arts/ClipPathButton/clip-path-button"), {
  ssr: false,
});

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const surface =
  "overflow-hidden rounded-[16px] bg-card shadow-[var(--elevation-raised)] transition-[box-shadow] duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--elevation-raised-hover)]";

type CraftTile = {
  id: string;
  title: string;
  tag: string;
  render: () => ReactNode;
};

const TILES: CraftTile[] = [
  {
    id: "iso-tap-card",
    title: "Isometric NFC Tap",
    tag: "SVG · rAF · Physics",
    render: () => <IsoTapCard />,
  },
  {
    id: "clip-path-delete",
    title: "Hold to Delete",
    tag: "CSS · Clip-path",
    render: () => (
      <ClipPathButton
        textBefore="Hold to Delete"
        textAfter="Deleting Stuffs!"
        logo={<Trash size={16} aria-hidden="true" />}
        variant="danger"
      />
    ),
  },
];

/**
 * Live design-engineering preview on Home: Dynamic Island hero stage above two playable tiles
 * (Isometric NFC Tap and Hold to Delete), plus a link to the prototype decision logs.
 */
export default function HomeCraft({ prototypeCount = 11 }: { prototypeCount?: number }) {
  return (
    <div>
      <div className="grid grid-cols-1 gap-4">
        <div className={surface}>
          <ArtFrame className="relative flex h-[280px] w-full items-center justify-center overflow-hidden bg-card px-4 select-none">
            <ArtViewportGate>
              <DynamicIsland />
            </ArtViewportGate>
          </ArtFrame>
          <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium text-foreground">Dynamic Island</p>
              <p className="truncate text-[13px] text-muted-foreground">
                Spring morphs across call, timer, music, and battery states
              </p>
            </div>
            <Link
              href="/art/dynamic-island"
              aria-label="Inspect Dynamic Island"
              className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 text-[13px] font-medium text-muted-foreground transition-[color,scale] duration-150 ease-out active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground ${focusRing}`}
            >
              Inspect
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {TILES.map((tile) => (
            <div key={tile.id} className={surface}>
              <ArtFrame className="relative flex h-[224px] w-full items-center justify-center overflow-hidden bg-card px-3 select-none">
                <ArtViewportGate>{tile.render()}</ArtViewportGate>
              </ArtFrame>
              <div className="flex items-center justify-between gap-2 border-t border-border/70 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-foreground">{tile.title}</p>
                  <p className="truncate text-[12px] text-muted-foreground">{tile.tag}</p>
                </div>
                <Link
                  href={`/art/${tile.id}`}
                  aria-label={`Inspect ${tile.title}`}
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,scale] duration-150 ease-out active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground ${focusRing}`}
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>
          Want the process behind the pixels? {prototypeCount} documented UI explorations.
        </span>
        <Link
          href="/prototypes"
          className={`inline-flex min-h-11 items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground ${focusRing}`}
        >
          Read decision logs
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
