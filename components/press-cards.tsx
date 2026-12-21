"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type FocusEvent, type MouseEvent, type PointerEvent } from "react";
import styles from "./folder/folder.module.css";
import { paper, RISE, TabShoulder } from "./folder/parts";

const PRESS = [
  {
    outlet: "detikINET",
    href: "https://inet.detik.com/cyberlife/d-8786465/keren-anak-muda-ri-bikin-game-yang-bisa-dimainkan-pakai-lidah",
    date: "Dec 7, 2026",
    // Translated from: "Keren! Anak Muda RI Bikin Game yang Bisa Dimainkan Pakai Lidah"
    headline: "Young Indonesians build a game you can play with your tongue",
    logo: { src: "/press/detikinet.png", width: 530, height: 110, className: "h-[14px]" },
    // Offsets are shares of the clipping's own size, so they hold at any width.
    rest: { x: "-24%", y: "0%", rotate: -4 },
    open: { x: "-51%", y: "-50%", rotate: -5 },
  },
  {
    outlet: "Tempo",
    href: "https://www.tempo.co/digital/deretan-aplikasi-unik-ini-lahir-dari-apple-academy-2026-2307803",
    date: null,
    // Translated from the article's URL: "Deretan Aplikasi Unik Ini Lahir dari Apple Academy 2026"
    headline: "The unusual apps born at Apple Academy 2026",
    logo: { src: "/press/tempo.svg", width: 171, height: 41, className: "h-[13px]" },
    rest: { x: "24%", y: "3%", rotate: 3 },
    open: { x: "51%", y: "-50%", rotate: 5 },
  },
] as const;

/**
 * Press clippings in a folder. Hover, keyboard focus or a tap tips the front open and the
 * clippings rise and spread until they can be read. Closed, the outlet names still show.
 */
export default function PressCards({ className = "" }: { className?: string }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || focused || pinned;

  const hover = (next: boolean) => (e: PointerEvent) => e.pointerType === "mouse" && setHovered(next);

  return (
    <section aria-labelledby="press-heading" className={className}>
      <h2 id="press-heading" className="text-sm text-balance text-muted-foreground">
        Awan&apos;s Spotlight with Apple Team and Indonesian Media for{" "}
        <Link
          href="/projects/spacesheep"
          className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          SpaceSheep!
        </Link>
      </h2>

      {/* The room above the folder is where the clippings rise to. */}
      <div className={`${styles.folder} @container pt-24 pb-6`}>
        <div
          onPointerEnter={hover(true)}
          onPointerLeave={hover(false)}
          className="relative mx-auto h-48 w-full max-w-72 [perspective:900px]"
        >
          <div className="absolute top-0 left-0 flex h-5 text-(--f-back)">
            <span className="h-full w-20 rounded-tl-xl bg-current" />
            <TabShoulder />
          </div>
          <div className="absolute inset-x-0 top-5 bottom-0 rounded-xl rounded-tl-none bg-(--f-back) shadow-[0_24px_40px_-20px_rgb(0_0_0/0.35)]" />

          <ul
            onFocus={(e: FocusEvent) => setFocused(e.target.matches(":focus-visible"))}
            onBlur={() => setFocused(false)}
            // A tap on a clipping that's still tucked in opens the folder instead of the article.
            onClickCapture={(e: MouseEvent) => {
              if (open) return;
              e.preventDefault();
              setPinned(true);
            }}
          >
            {PRESS.map((item) => (
              <motion.li
                key={item.outlet}
                initial={false}
                animate={open ? item.open : item.rest}
                transition={RISE}
                className={`absolute top-1 left-1/2 -ml-[min(23cqw,6.25rem)] flex h-41 w-[min(46cqw,12.5rem)] flex-col rounded-md p-3 @sm:p-4 ${paper}`}
              >
                {/* alt="": the headline link already names the outlet. */}
                <Image
                  src={item.logo.src}
                  alt=""
                  width={item.logo.width}
                  height={item.logo.height}
                  unoptimized
                  draggable={false}
                  className={`${item.logo.className} w-auto self-start select-none`}
                />
                <h3 className="mt-2.5 text-[13px] leading-snug font-semibold text-pretty text-zinc-900 @sm:text-sm">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    draggable={false}
                    className="underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 ease-out after:absolute after:inset-0 after:rounded-md hover:decoration-zinc-900/40 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
                  >
                    {item.headline.slice(0, item.headline.lastIndexOf(" ") + 1)}
                    {/* The arrow stays with the last word, so it never wraps alone. */}
                    <span className="whitespace-nowrap">
                      {item.headline.slice(item.headline.lastIndexOf(" ") + 1)}
                      <ArrowUpRight className="ml-0.5 inline size-3.5 align-[-2px] text-zinc-500" aria-hidden="true" />
                    </span>
                    <span className="sr-only">, {item.outlet} (opens in new tab)</span>
                  </a>
                </h3>
                <p className="mt-auto text-[11px] leading-tight text-zinc-500 tabular-nums">
                  {item.date && <span className="block">{item.date}</span>}
                  Translated from Indonesian
                </p>
              </motion.li>
            ))}
          </ul>

          <motion.button
            type="button"
            aria-expanded={open}
            onClick={() => setPinned((p) => !p)}
            initial={false}
            animate={{ rotateX: open ? -32 : 0 }}
            transition={RISE}
            className="absolute inset-x-0 bottom-0 flex h-28 origin-bottom cursor-pointer touch-manipulation flex-col items-start justify-end rounded-xl bg-(--f-front) p-4 text-left shadow-[inset_0_1px_0_var(--f-edge),0_-4px_12px_-6px_rgb(0_0_0/0.25)] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="text-lg font-semibold tracking-[-0.015em] text-(--f-ink)">In the press</span>
            <span className="text-[13px] text-(--f-ink-2) tabular-nums">{PRESS.length} stories</span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
