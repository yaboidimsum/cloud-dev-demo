import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import { X, Trash } from "lucide-react";
import ArtCard from "@/components/art-card";
import ArtViewportGate from "@/components/art-viewport-gate";
import { FIRE_FIELD_PROMPT } from "@/data/art-prompts";
import { ART_ITEMS } from "@/data/art-items";

const FireField = dynamic(() => import("@/components/arts/FireField/fire-field"));
const IsoTapCard = dynamic(() => import("@/components/arts/IsoTapCard/iso-tap-card"));
const ClipPathButton = dynamic(
  () => import("@/components/arts/ClipPathButton/clip-path-button")
);
const DivClipPathButton = dynamic(
  () => import("@/components/arts/DivTransition/div-transition")
);
const TextReveal = dynamic(
  () => import("@/components/arts/TextReveal/text-reveal")
);
const CardPopHover = dynamic(
  () => import("@/components/arts/CardPopHover/card-pop-hover")
);
const SmoothButton = dynamic(
  () => import("@/components/arts/BasicFramerButton/basic-framer-button")
);
const Toaster = dynamic(() => import("@/components/arts/ToastPop/toast-pop"));
const DynamicDrawer = dynamic(
  () => import("@/components/arts/DynamicDrawer/dynamic-drawer")
);
const FeedbackPopOver = dynamic(
  () => import("@/components/arts/FeedbackPopOver/feedback-pop-over")
);
const MultiStepCard = dynamic(
  () => import("@/components/arts/MultiStepCard/multi-step-card")
);
const InteractiveGraphAlt = dynamic(
  () => import("@/components/arts/InteractiveGraph/interactive-graph-alt")
);
const TrashAnimation = dynamic(
  () => import("@/components/arts/TrashAnimation/trash-animation")
);
const VaulDrawer = dynamic(
  () => import("@/components/arts/VaulDrawer/vaul-drawer")
);
const DynamicIsland = dynamic(
  () => import("@/components/arts/WavelengthBar/dynamic-island")
);
const NavSearchBar = dynamic(
  () => import("@/components/arts/NavSearchBar/nav-search-bar")
);

export const metadata: Metadata = {
  title: "Craft",
  description: "Interactive UI experiments in React, CSS, and spring physics.",
};

export default function Arts() {
  return (
    <div className="mx-auto max-w-2xl px-6 pb-24 pt-12 sm:px-4">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            Craft
          </h1>
          <p className="mt-1 text-sm text-pretty text-muted-foreground">
            Interactive UI experiments in React, CSS, and spring physics.
          </p>
        </div>
        <Link
          href="/"
          aria-label="Close"
          className="relative flex h-9 w-9 items-center justify-center rounded-md text-zinc-500 transition-[background-color,color,scale] duration-150 ease-out hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.96] before:absolute before:-inset-1 dark:text-muted-foreground dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>

      {/* Phones: cards widen into the page padding so demos get the room (art-card-decision). */}
      <div className="grid grid-cols-1 gap-y-6 max-sm:-mx-6">
        <ArtCard
          id="iso-tap-card"
          publishedOn="2026-12-08T12:00:00+0700"
          title="Isometric NFC Tap"
          src={
            <ArtViewportGate>
              <IsoTapCard />
            </ArtViewportGate>
          }
          tags={["svg", "isometric", "motion-blur"]}
        />
        <ArtCard
          id="minecraft-fire"
          publishedOn="2026-08-01T12:00:00-0400"
          title="Minecraft Fire Canvas"
          src={
            <ArtViewportGate eager>
              <FireField />
            </ArtViewportGate>
          }
          promptText={FIRE_FIELD_PROMPT}
        />
        <ArtCard
          id="clip-path-delete"
          publishedOn="2025-09-18T12:00:00-0400"
          title="Clip-path Animation"
          src={
            <ArtViewportGate eager>
              <ClipPathButton
                textBefore="Hold to Delete"
                textAfter="Deleting Stuffs!"
                logo={<Trash size={16} />}
                variant="danger"
              />
            </ArtViewportGate>
          }
          tags={["css", "clip-path"]}
        />
        <ArtCard
          id="text-reveal"
          publishedOn="2025-09-23T12:00:00-0400"
          title="Text Reveal"
          src={
            <ArtViewportGate>
              <TextReveal text="tvcarchase94" placeholder="Animation" />
            </ArtViewportGate>
          }
          tags={["css", "keyframes"]}
        />
        <ArtCard
          id="clip-path-transform"
          publishedOn="2025-09-23T12:00:00-0400"
          title="Clip-path with Transform"
          src={
            <ArtViewportGate>
              <DivClipPathButton text="Peek a Boo! 👻" variant="primary" />
            </ArtViewportGate>
          }
          tags={["css", "clip-path"]}
        />
        <ArtCard
          id="card-hover"
          stageWidth={ART_ITEMS["card-hover"].stageWidth}
          publishedOn="2025-09-24T12:00:00-0400"
          title="Card Hover"
          src={
            <ArtViewportGate>
              <CardPopHover />
            </ArtViewportGate>
          }
          tags={["css", "transitions"]}
        />
        <ArtCard
          id="smooth-toast"
          publishedOn="2025-09-25T12:00:00-0400"
          title="Smooth Toast"
          src={
            <ArtViewportGate>
              <Toaster />
            </ArtViewportGate>
          }
          tags={["css", "transitions"]}
        />
        <ArtCard
          id="smooth-button"
          publishedOn="2025-09-26T12:00:00-0400"
          title="Smooth Motion Button"
          src={
            <ArtViewportGate>
              <SmoothButton />
            </ArtViewportGate>
          }
          tags={["spring-animation", "framer-motion"]}
        />
        <ArtCard
          id="dynamic-drawer"
          stageWidth={ART_ITEMS["dynamic-drawer"].stageWidth}
          publishedOn="2025-09-27T12:00:00-0400"
          title="Dynamic Drawer"
          src={
            <ArtViewportGate>
              <DynamicDrawer />
            </ArtViewportGate>
          }
          tags={["spring-animation", "framer-motion"]}
        />
        <ArtCard
          id="feedback-popover"
          publishedOn="2025-09-29T12:00:00-0400"
          title="Feedback Pop Over"
          src={
            <ArtViewportGate>
              <FeedbackPopOver />
            </ArtViewportGate>
          }
          tags={["spring-animation", "framer-motion", "animate-presence"]}
        />
        <ArtCard
          id="multi-step-card"
          publishedOn="2025-09-30T12:00:00-0400"
          title="Dynamic Multi-Step"
          src={
            <ArtViewportGate>
              <MultiStepCard />
            </ArtViewportGate>
          }
          tags={["spring-animation", "framer-motion"]}
        />
        <ArtCard
          id="interactive-graph"
          publishedOn="2025-10-01T12:00:00-0400"
          title="Interactive Graph"
          src={
            <ArtViewportGate>
              <InteractiveGraphAlt />
            </ArtViewportGate>
          }
          tags={["clip-path", "framer-motion"]}
        />
        <ArtCard
          id="interactable-trash"
          publishedOn="2025-10-07T12:00:00-0400"
          title="Interactable Trash"
          src={
            <ArtViewportGate>
              <TrashAnimation />
            </ArtViewportGate>
          }
          tags={["spring-animation", "framer-motion"]}
        />
        <ArtCard
          id="vaul-drawer"
          publishedOn="2025-10-08T12:00:00-0400"
          title="Vaul Drawer"
          src={
            <ArtViewportGate>
              <VaulDrawer />
            </ArtViewportGate>
          }
          tags={["spring-animation", "framer-motion"]}
        />
        <ArtCard
          id="dynamic-island"
          publishedOn="2025-10-29T12:00:00-0400"
          title="Dynamic Island"
          src={
            <ArtViewportGate>
              <DynamicIsland />
            </ArtViewportGate>
          }
          tags={["spring-animation", "framer-motion"]}
        />
        <ArtCard
          id="nav-searchbar"
          stageWidth={ART_ITEMS["nav-searchbar"].stageWidth}
          publishedOn="2025-10-29T12:00:00-0400"
          title="NavSearchBar"
          src={
            <ArtViewportGate>
              <NavSearchBar />
            </ArtViewportGate>
          }
          tags={["spring-animation", "framer-motion"]}
        />
      </div>
    </div>
  );
}
