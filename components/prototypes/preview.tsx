"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProtoData } from "./data";
import { DEMOS, keptVariant } from "./stage";

const WIDTH = 560; // laid out at this width, then scaled to the card

/**
 * The kept version of a prototype, running, shrunk into its card. Inert: the card is the link. It mounts
 * only near the screen and unmounts once well past it, so a page of them costs what two or three do.
 */
export function Preview({ slug, kept, data, shot }: { slug: string; kept: string; data: ProtoData; shot?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = box.current!;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "300px 0px" });
    io.observe(el);
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / WIDTH));
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);
  const demo = DEMOS[slug];
  // Not rebuilt here: what shipped, as it looks on the site.
  if (!demo)
    return (
      <div ref={box} aria-hidden="true" className="pointer-events-none relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-background select-none">
        {shot && <Image src={shot} alt="" fill sizes="(min-width: 640px) 340px, 100vw" className="object-cover object-top" />}
      </div>
    );
  const { values, variant } = keptVariant(demo, kept);
  const View = demo.View;
  return (
    <div ref={box} aria-hidden="true" inert className="pointer-events-none relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-background select-none">
      {near && scale > 0 && (
        <div className="absolute top-0 left-0 origin-top-left p-4" style={{ width: WIDTH, transform: `scale(${scale})` }}>
          <View variant={variant} values={values} run={0} data={data} />
        </div>
      )}
      {/* Fades out where the preview runs past the window. */}
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}
