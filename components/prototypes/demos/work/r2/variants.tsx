"use client";

import { motion } from "framer-motion";
import { getImageProps } from "next/image";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ART, WORK, type Slug } from "./art";
import { Reveal, TUNE, type Focus, type Kind } from "./engine";

export type Item = { slug: string };
type CardProps = { slug: Slug; scroll: boolean };
type Handlers = { show: (p: Focus, wide: boolean) => void; move?: (p: Focus) => void; hide: (p?: Focus) => void; near?: () => void };

/** Mouse, keyboard and (optionally) scroll, turned into show / move / hide. */
function useIntent(root: React.RefObject<HTMLDivElement | null>, scroll: boolean, make: () => Handlers & { stop?: () => void }) {
  const makeRef = useRef(make);
  useEffect(() => {
    const el = root.current!, li = el.closest("li")!;
    const h = makeRef.current();
    const at = (e: PointerEvent): Focus => {
      const r = el.getBoundingClientRect();
      const c = (v: number) => Math.min(1, Math.max(0, v));
      return { x: c((e.clientX - r.left) / r.width), y: c((e.clientY - r.top) / r.height) };
    };
    const ac = new AbortController();
    const on = <K extends keyof HTMLElementEventMap>(k: K, f: (e: HTMLElementEventMap[K]) => void) => li.addEventListener(k, f, { signal: ac.signal });
    on("pointerenter", (e) => e.pointerType === "mouse" && h.show(at(e), false));
    on("pointermove", (e) => e.pointerType === "mouse" && h.move?.(at(e)));
    on("pointerleave", (e) => e.pointerType === "mouse" && h.hide(at(e)));
    on("focusin", (e) => (e.target as HTMLElement).matches(":focus-visible") && h.show({ x: 0.5, y: 0.5 }, true));
    on("focusout", () => h.hide());
    // The screenshot is fetched when the card gets near the screen, so the first hover has it.
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { h.near?.(); near.disconnect(); } }, { rootMargin: "200px" });
    near.observe(el);
    const mid = scroll ? new IntersectionObserver(([e]) => (e.isIntersecting ? h.show({ x: 0.5, y: 0.5 }, true) : h.hide()), { rootMargin: "-42% 0px -42% 0px" }) : null;
    mid?.observe(el);
    return () => { ac.abort(); near.disconnect(); mid?.disconnect(); h.stop?.(); };
  }, [root, scroll]);
}

const Art = ({ slug }: { slug: Slug }) => (
  <div className="@container absolute inset-0 grid grid-rows-[minmax(0,1fr)] place-items-center">{ART[slug]}</div>
);

// 1–4 share the dither engine and differ in what drives it.
function Dithered({ kind, slug, scroll }: CardProps & { kind: Kind }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useIntent(root, scroll, () => {
    const w = WORK[slug];
    const { props } = getImageProps({ src: w.shot, alt: "", width: 1080, height: 608 });
    const r = new Reveal(canvas.current!, kind, props.src, w);
    const ro = new ResizeObserver(() => { r.size(); r.draw(); });
    ro.observe(canvas.current!);
    return { show: (p, wide) => r.show(p, wide), move: (p) => r.move(p), hide: (p) => r.hide(p), near: () => r.load(), stop: () => { ro.disconnect(); r.stop(); } };
  });
  return (
    <div ref={root} className="absolute inset-0">
      <Art slug={slug} />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
    </div>
  );
}

// 5. Tuck — no pixels. The cover is an object: it shrinks into the corner and stays there,
// so the logo is still on screen while the product shows.
function Tucked({ slug, scroll }: CardProps) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useIntent(root, scroll, () => ({ show: () => setOpen(true), hide: () => setOpen(false) }));
  const w = WORK[slug];
  return (
    <div ref={root} className="absolute inset-0">
      <Image src={w.shot} alt="" fill sizes="(min-width: 640px) 540px, 100vw" className="object-cover" style={{ objectPosition: `${w.x * 100}% ${w.y * 100}%`, scale: w.zoom, transformOrigin: `${w.x * 100}% ${w.y * 100}%` }} />
      <motion.div
        initial={false}
        animate={open ? { scale: 0.3, x: 12, y: -12, borderRadius: 32 } : { scale: 1, x: 0, y: 0, borderRadius: 0 }}
        transition={{ type: "spring", duration: (TUNE.duration * 1.2) / 1000 / TUNE.slow, bounce: 0.12 }}
        className={`absolute inset-0 origin-bottom-left overflow-hidden transition-shadow duration-200 ${open ? "shadow-[0_0_0_2px_rgb(255_255_255/0.9),0_24px_50px_rgb(0_0_0/0.35)]" : ""}`}
        style={{ background: w.bg }}
      >
        <Art slug={slug} />
      </motion.div>
    </div>
  );
}

function Grid({ items, card }: { items: Item[]; card: (slug: Slug) => ReactNode }) {
  return (
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
      {items.map(({ slug: s }) => {
        const slug = s as Slug;
        return (
          <li key={slug} className="group relative">
            <div className="relative isolate aspect-video overflow-hidden rounded-xl transition-[scale] duration-150 ease-out group-active:scale-[0.985]" style={{ background: WORK[slug].bg }}>
              {card(slug)}
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]" />
            </div>
            <h3 className="mt-3 text-[15px] font-medium text-foreground">
              <Link href={`/projects/${slug}`} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring">{WORK[slug].name}</Link>
            </h3>
            <p className="text-sm text-muted-foreground">{WORK[slug].line}</p>
          </li>
        );
      })}
    </ul>
  );
}
type V = { items: Item[]; scroll: boolean };
const dithered = (kind: Kind) => function Variant({ items, scroll }: V) {
  return <Grid items={items} card={(slug) => <Dithered kind={kind} slug={slug} scroll={scroll} />} />;
};
export const Sweep = dithered("sweep");
export const Bloom = dithered("bloom");
export const Lens = dithered("lens");
export const Resolve = dithered("resolve");
export const Tuck = ({ items, scroll }: V) => <Grid items={items} card={(slug) => <Tucked slug={slug} scroll={scroll} />} />;
