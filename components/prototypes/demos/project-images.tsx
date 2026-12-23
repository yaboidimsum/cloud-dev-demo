"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Demo, DemoProps } from "../types";

// A real gallery: the Bisindo project mixes 16:9, 9:16, 1:1 and 3:4, which is what broke the crop.
const IMAGES = [
  { src: "/portfolio/projects/bisindo-coreml/image-1.jpg", w: 1920, h: 1080, caption: "🤟 Bisindo Sign Language app interface & gesture recognition" },
  { src: "/portfolio/projects/bisindo-coreml/image-2.jpg", w: 1080, h: 1920, caption: "🧠 CoreML & CreateML dataset training & pipeline optimization" },
  { src: "/portfolio/projects/bisindo-coreml/image-3.jpg", w: 1920, h: 1080, caption: "💬 Foundation Models system prompt design for contextual translation" },
  { src: "/portfolio/projects/bisindo-coreml/image-4.jpg", w: 1206, h: 1206, caption: "📷 AVFoundation real-time camera video stream processing" },
  { src: "/portfolio/projects/bisindo-coreml/image-5.jpg", w: 1280, h: 1707, caption: "✨ Live prototype demonstration for showcase visitors & industry experts" },
  { src: "/portfolio/projects/bisindo-coreml/image-6.jpg", w: 1280, h: 1707, caption: "🎉 Team celebration after successful macro challenge showcase" },
];
const COVER = IMAGES[1];
const frame = "rounded-lg outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10";
const btn =
  "grid size-11 cursor-pointer place-items-center rounded-full bg-background/90 text-foreground shadow-[var(--elevation-raised)] transition-transform duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function FullFrame({ columns }: { columns: number }) {
  return (
    <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {IMAGES.map((img) => (
        <figure key={img.src}>
          <Image src={img.src} alt="" width={img.w} height={img.h} sizes="(min-width: 640px) 320px, 100vw" className={`h-auto w-full ${frame}`} />
          <figcaption className="mt-2 text-sm text-pretty text-muted-foreground">{img.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function Carousel({ height }: { height: number }) {
  const track = useRef<HTMLDivElement>(null);
  const step = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={track} className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none]">
        {IMAGES.map((img) => (
          <figure key={img.src} className="shrink-0 snap-start" style={{ width: (height * img.w) / img.h }}>
            <Image src={img.src} alt="" width={img.w} height={img.h} sizes="400px" className={`w-full object-cover ${frame}`} style={{ height }} />
            <figcaption className="mt-2 line-clamp-2 text-sm text-pretty text-muted-foreground">{img.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-2 flex justify-end gap-2">
        <button type="button" aria-label="Previous image" className={btn} onClick={() => step(-1)}>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next image" className={btn} onClick={() => step(1)}>
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Lightbox({ columns }: { columns: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  };
  const img = open === null ? null : IMAGES[open];
  return (
    <>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${columns + 1}, minmax(0, 1fr))` }}>
        {IMAGES.map((im, i) => (
          <button
            key={im.src}
            type="button"
            onClick={() => show(i)}
            aria-label={`Open image ${i + 1}: ${im.caption}`}
            className="cursor-pointer overflow-hidden rounded-md transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Image src={im.src} alt="" width={im.w} height={im.h} sizes="200px" className="aspect-square w-full object-cover" />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto max-h-[90dvh] max-w-[min(92vw,900px)] bg-transparent p-0 backdrop:bg-black/85"
      >
        {img && (
          <figure className="relative">
            <Image src={img.src} alt="" width={img.w} height={img.h} sizes="900px" className="max-h-[80dvh] w-auto rounded-md object-contain" />
            <figcaption className="mt-2 text-sm text-white/80">{img.caption}</figcaption>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className={`absolute top-2 right-2 ${btn}`}>
              <X className="size-4" aria-hidden="true" />
            </button>
          </figure>
        )}
      </dialog>
    </>
  );
}

function Cover({ variant, height, blur }: { variant: string; height: number; blur: number }) {
  if (variant === "None") return null;
  return (
    <div className="relative overflow-hidden rounded-xl bg-secondary" style={{ height }}>
      {variant === "Backdrop" && (
        <Image src={COVER.src} alt="" aria-hidden="true" fill sizes="700px" className="scale-125 object-cover opacity-70" style={{ filter: `blur(${blur}px)` }} />
      )}
      <Image
        src={COVER.src}
        alt="CoreML & CreateML model training pipeline"
        fill
        sizes="700px"
        priority
        className={variant === "Backdrop" ? "object-contain" : "object-cover"}
      />
    </div>
  );
}

function View({ variant, values }: DemoProps) {
  const cover = values.part === "Cover";
  return (
    <div className="rounded-xl border border-border bg-background p-4 sm:p-6">
      {cover && <Cover variant={variant} height={+values.coverHeight} blur={+values.blur} />}
      <h1 className="mt-6 text-2xl font-medium text-foreground">Bisindo Sign Language</h1>
      <p className="mt-1 mb-6 max-w-[65ch] text-sm text-pretty text-muted-foreground">
        A CoreML app that reads Indonesian sign language from the camera. Its images are slides full of
        text in four different shapes.
      </p>
      {cover ? (
        <FullFrame columns={2} />
      ) : variant === "Carousel" ? (
        <Carousel height={+values.slideHeight} />
      ) : variant === "Lightbox" ? (
        <Lightbox columns={+values.columns} />
      ) : (
        <FullFrame columns={+values.columns} />
      )}
    </div>
  );
}

export const projectImages: Demo = {
  notes: { None: { status: "Rejected", text: "dropping the cover was tried too." } },
  variants: (v) => (v.part === "Cover" ? ["Backdrop", "Crop", "None"] : ["Full frame", "Carousel", "Lightbox"]),
  controls: [
    { key: "part", label: "Part", type: "select", options: ["Gallery", "Cover"], value: "Gallery" },
    { key: "columns", label: "Columns", type: "range", min: 1, max: 3, step: 1, value: 2, only: ["Full frame", "Lightbox"] },
    { key: "slideHeight", label: "Slide height", type: "range", min: 200, max: 480, step: 8, value: 320, unit: "px", only: ["Carousel"] },
    { key: "coverHeight", label: "Cover height", type: "range", min: 176, max: 480, step: 8, value: 288, unit: "px", only: ["Backdrop", "Crop"] },
    { key: "blur", label: "Backdrop blur", type: "range", min: 0, max: 48, step: 2, value: 40, unit: "px", only: ["Backdrop"] },
  ],
  View,
};
