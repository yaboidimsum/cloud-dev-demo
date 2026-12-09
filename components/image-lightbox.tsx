"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/react/carousel";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type LightboxImage = { src: string; alt: string; width: number; height: number };
type Rect = { x: number; y: number; w: number; h: number };
// "in": the tapped thumbnail grows to full size. "out": the full image shrinks back onto it.
type Flight = { dir: "in" | "out"; src: string; from: Rect; to?: Rect; thumb: HTMLElement };

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

function rectOf(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

// The box object-contain gives an image of this ratio inside the stage; the slides use the same fit.
function fit(box: Rect, ratio: number): Rect {
  const w = Math.min(box.w, box.h * ratio);
  const h = w / ratio;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

const onScreen = (r: Rect) =>
  r.w > 0 && r.y + r.h > 0 && r.y < window.innerHeight && r.x + r.w > 0 && r.x < window.innerWidth;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const thumbOf = (el: HTMLElement) => (el.matches("img") ? el : (el.querySelector("img") ?? el));

const between = (a: Rect, b: Rect) =>
  `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(${b.w / a.w}, ${b.h / a.h})`;

const roundButton =
  "flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10 p-0 text-white transition-[background-color,scale,opacity] duration-150 ease-out hover:bg-white/20 active:scale-[0.96] disabled:opacity-30";

// Opens any [data-lightbox] button inside it (rendered by components/mdx-figure.tsx)
// full screen, with every other image in the article one swipe or arrow key away.
export default function ImageLightbox({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const [images, setImages] = useState<LightboxImage[]>([]);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [flight, setFlight] = useState<Flight | null>(null);
  const triggers = useRef<HTMLElement[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLImageElement>(null);

  const openFrom = (target: EventTarget) => {
    const button = (target as HTMLElement).closest<HTMLElement>("[data-lightbox]");
    if (!button || !container.current) return;
    const buttons = [...container.current.querySelectorAll<HTMLElement>("[data-lightbox]")];
    triggers.current = buttons;
    setImages(
      buttons.map((b) => ({
        src: b.dataset.src ?? "",
        alt: b.dataset.alt ?? "",
        width: Number(b.dataset.width) || 1600,
        height: Number(b.dataset.height) || 900,
      })),
    );
    setPage(buttons.indexOf(button) + 1);
    const thumb = thumbOf(button);
    const from = rectOf(thumb);
    if (!reducedMotion() && onScreen(from)) {
      const src = (thumb as HTMLImageElement).currentSrc || button.dataset.src || "";
      setFlight({ dir: "in", src, from, thumb });
    }
    setOpen(true);
  };

  const close = () => {
    const thumbButton = triggers.current[page - 1];
    const viewport = stage.current?.firstElementChild;
    const img = images[page - 1];
    if (thumbButton && viewport && img && !reducedMotion()) {
      const thumb = thumbOf(thumbButton);
      const to = rectOf(thumb);
      if (onScreen(to)) {
        const slide = viewport.querySelectorAll("img")[page - 1];
        const src = slide?.complete && slide.currentSrc ? slide.currentSrc : img.src;
        setFlight({ dir: "out", src, from: fit(rectOf(viewport), img.width / img.height), to, thumb });
      }
    }
    setOpen(false);
  };

  // Flights animate one <img> with a transform between two rects (FLIP). The element is laid
  // out at its large rect so it's rasterised sharp, and scaled down at the small end.
  useLayoutEffect(() => {
    const fly = flyer.current;
    if (!flight || !fly) return;
    let frame = 0;
    let done = false;
    let anim: Animation | undefined;
    const place = (r: Rect) =>
      Object.assign(fly.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });

    if (flight.dir === "out" && flight.to) {
      place(flight.from);
      fly.style.opacity = "1";
      flight.thumb.style.visibility = "hidden";
      anim = fly.animate([{ transform: "none" }, { transform: between(flight.from, flight.to) }], {
        duration: 250,
        easing: EASE,
        fill: "forwards",
      });
      anim.onfinish = () => {
        flight.thumb.style.visibility = "";
        setFlight(null);
      };
      return () => {
        anim?.cancel();
        flight.thumb.style.visibility = "";
      };
    }

    // The dialog may show its popover after this effect, so measure once the stage has a size.
    const start = () => {
      const viewport = stage.current?.firstElementChild;
      const img = images[page - 1];
      if (!viewport || !img || viewport.getBoundingClientRect().width === 0) {
        frame = requestAnimationFrame(start);
        return;
      }
      const to = fit(rectOf(viewport), img.width / img.height);
      place(to);
      fly.style.opacity = "1";
      anim = fly.animate([{ transform: between(to, flight.from) }, { transform: "none" }], {
        duration: 300,
        easing: EASE,
      });
      anim.onfinish = () => {
        // Hand over to the slide once its full-size file has loaded.
        const slide = viewport.querySelectorAll("img")[page - 1];
        const land = () => !done && ((done = true), setFlight(null));
        if (!slide || slide.complete) land();
        else {
          slide.addEventListener("load", land, { once: true });
          setTimeout(land, 1500);
        }
      };
    };
    start();
    return () => {
      cancelAnimationFrame(frame);
      anim?.cancel();
      done = true;
    };
  }, [flight, images, page]);

  // Raw <img> tags in MDX skip the components map, so they get button semantics here.
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    for (const img of root.querySelectorAll<HTMLImageElement>("img")) {
      if (img.closest("[data-lightbox], a, button")) continue;
      const alt = img.getAttribute("alt") ?? "";
      img.dataset.lightbox = "";
      img.dataset.src = img.getAttribute("src") ?? "";
      img.dataset.alt = alt;
      img.dataset.width = img.getAttribute("width") ?? "";
      img.dataset.height = img.getAttribute("height") ?? "";
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", alt ? `View full size: ${alt}` : "View image full size");
      img.classList.add("cursor-zoom-in");
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === "ArrowRight") setPage((p) => Math.min(images.length, p + 1));
      else if (e.key === "ArrowLeft") setPage((p) => Math.max(1, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, images.length]);

  const current = images[page - 1];

  return (
    <div
      ref={container}
      className="contents"
      onClick={(e) => openFrom(e.target)}
      onKeyDown={(e) => {
        const t = e.target as HTMLElement;
        if ((e.key === "Enter" || e.key === " ") && t.matches("img[data-lightbox]")) {
          e.preventDefault();
          openFrom(t);
        }
      }}
    >
      {children}
      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
        <DialogBackdrop className="ui-fade bg-black/90" />
        <DialogContent
          className={`ui-fade m-0 ${flight?.dir === "in" ? "data-[starting-style]:opacity-100" : ""} h-dvh max-h-none w-full max-w-none gap-0 rounded-none border-0 bg-transparent p-0 text-white shadow-none`}
        >
          {flight?.dir === "in" && (
            // eslint-disable-next-line @next/next/no-img-element -- the thumbnail's own loaded file
            <img
              ref={flyer}
              src={flight.src}
              alt=""
              aria-hidden="true"
              className="pointer-events-none fixed z-10 origin-top-left rounded-lg object-contain opacity-0"
            />
          )}
          <DialogTitle className="sr-only">Images in this article</DialogTitle>
          <Carousel
            aria-label="Images in this article"
            page={page}
            onPageChange={setPage}
            className="relative flex h-full max-w-none flex-col items-stretch"
          >
            <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] text-sm text-white/70 transition-opacity duration-200 starting:opacity-0">
              <span className="tabular-nums">
                {page} / {images.length}
              </span>
              <DialogClose aria-label="Close" className={roundButton}>
                <X className="size-5" aria-hidden="true" />
              </DialogClose>
            </div>
            <div
              ref={stage}
              className={`min-h-0 flex-1 px-4 sm:px-20 ${flight?.dir === "in" ? "opacity-0" : ""}`}
            >
              <CarouselViewport className="h-full overscroll-x-contain rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/50">
                <CarouselContent className="h-full">
                  {images.map((img, i) => (
                    <CarouselItem
                      key={`${img.src}-${i}`}
                      aria-label={`${i + 1} of ${images.length}`}
                      className="flex h-full items-center justify-center [container-type:size]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- original file at full size; next/image would re-crop to a fixed width */}
                      <img
                        src={img.src}
                        alt={img.alt}
                        width={img.width}
                        height={img.height}
                        draggable={false}
                        loading={Math.abs(i + 1 - page) <= 1 ? "eager" : "lazy"}
                        style={{
                          width: `min(100cqw, ${img.width / img.height} * 100cqh)`,
                          aspectRatio: `${img.width} / ${img.height}`,
                        }}
                        className="h-auto object-contain select-none"
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </CarouselViewport>
            </div>
            <p className="mx-auto min-h-[3lh] max-w-[60ch] px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-sm text-pretty text-white/80 transition-opacity duration-200 starting:opacity-0">
              {current?.alt}
            </p>
            <CarouselPrevious
              aria-label="Previous image"
              className={`${roundButton} absolute top-1/2 left-4 hidden -translate-y-1/2 starting:opacity-0 sm:flex`}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </CarouselPrevious>
            <CarouselNext
              aria-label="Next image"
              className={`${roundButton} absolute top-1/2 right-4 hidden -translate-y-1/2 starting:opacity-0 sm:flex`}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </CarouselNext>
          </Carousel>
        </DialogContent>
      </Dialog>
      {flight?.dir === "out" && (
        // eslint-disable-next-line @next/next/no-img-element -- the slide's own loaded file
        <img
          ref={flyer}
          src={flight.src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed z-[60] origin-top-left rounded-lg object-contain opacity-0"
        />
      )}
    </div>
  );
}
