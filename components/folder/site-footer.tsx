"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type PointerEvent, type ReactNode } from "react";
import { CONTACT, PAGES, PRINTS, WORK } from "@/data/footer";
import styles from "./folder.module.css";
import { paper, RISE, TabShoulder } from "./parts";

// Pages that stand alone: the contact cards, the trip plan, the hover demo and the prototypes.
const WITHOUT = /^\/(card|card-dina|bandung-itinery-2026|context-aware-hover|experimental|proto)(\/|$)/;

const TILT = [-3, 2.5, -1.5, 3];
const wrap = "mx-auto w-full max-w-5xl px-8 md:px-10 lg:px-8";

type Lift = {
  onPointerEnter: (e: PointerEvent) => void;
  onPointerLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
};

function FooterLink({ href, children, lift }: { href: string; children: ReactNode; lift?: Lift }) {
  const external = href.startsWith("http");
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...lift}
      className="inline-flex min-h-11 items-center rounded-sm text-[15px] font-medium text-(--f-ink) underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--f-ink) lg:min-h-9"
    >
      {children}
      {external && (
        <>
          <span aria-hidden="true" className="ml-1 text-(--f-ink-2)">
            ↗
          </span>
          <span className="sr-only"> (opens in new tab)</span>
        </>
      )}
    </Link>
  );
}

function Column({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h2 className="mb-1 text-[13px] text-(--f-ink-2)">{label}</h2>
      {children}
    </div>
  );
}

/**
 * The end of every page: a full-width folder with four project photos standing in it.
 * Pointing at a photo, or at that project's name in the list, lifts the photo.
 */
export default function SiteFooter() {
  const pathname = usePathname();
  const [lifted, setLifted] = useState<string | null>(null);
  if (WITHOUT.test(pathname)) return null;

  const updated = new Date(process.env.BUILD_DATE!);
  const lift = (href: string): Lift => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && setLifted(href),
    onPointerLeave: () => setLifted(null),
    onFocus: () => setLifted(href),
    onBlur: () => setLifted(null),
  });

  return (
    <footer className={`${styles.folder} relative shrink-0 pt-16`}>
      <div className="relative">
        {/* The back sheet and its tab. */}
        <div className="absolute inset-x-0 top-7 bottom-0 rounded-tr-xl bg-(--f-back)" />
        <div className="absolute top-0 left-0 flex h-7 text-(--f-back)">
          <span className="h-full w-[22vw] rounded-tl-xl bg-current" />
          <TabShoulder />
        </div>

        <div className={`${wrap} relative`}>
          <ul className="ml-auto grid grid-cols-4 gap-2 sm:gap-4 lg:w-[66%]">
            {PRINTS.map((p, i) => {
              const up = lifted === p.href;
              return (
                <li key={p.href} className="relative h-9 sm:h-14">
                  {/* The link holds still and only the photo moves, so a hover can't flicker. */}
                  <Link href={p.href} {...lift(p.href)} className="group absolute inset-0 focus-visible:outline-none">
                    <span className="sr-only">{p.title}</span>
                    <motion.span
                      aria-hidden="true"
                      initial={false}
                      animate={up ? { y: "-42%", rotate: 0 } : { y: i % 2 ? "-5%" : "0%", rotate: TILT[i] }}
                      transition={RISE}
                      className={`absolute inset-x-0 top-2 block origin-bottom rounded-[5px] p-1.5 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring ${paper}`}
                    >
                      <span className="relative block aspect-[3/2] overflow-hidden rounded-[2px] bg-zinc-200">
                        <Image
                          src={p.img}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 160px, 22vw"
                          className="object-cover"
                          draggable={false}
                        />
                      </span>
                    </motion.span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* The front sheet. */}
        <div className="relative rounded-t-lg bg-(--f-front) shadow-[inset_0_1px_0_var(--f-edge),0_-6px_16px_-8px_rgb(0_0_0/0.22)]">
          <div className={`${wrap} pt-14`}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[2.1fr_1.3fr_1.4fr_1fr_1fr]">
              <div className="col-span-2 lg:col-span-1">
                <p className="text-4xl font-semibold tracking-[-0.03em] text-(--f-ink)">Awan</p>
                <p className="mt-2 max-w-[26ch] text-[15px] leading-relaxed text-pretty text-(--f-ink)">
                  I build native apps in SwiftUI and interfaces in React.
                </p>
              </div>
              <Column label="Work" className="col-span-2">
                <ul className="grid grid-cols-2 gap-x-6">
                  {WORK.map((w) => (
                    <li key={w.href}>
                      <FooterLink href={w.href} lift={lift(w.href)}>
                        {w.title}
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              </Column>
              {[
                { label: "Pages", links: PAGES },
                { label: "Contact", links: CONTACT },
              ].map(({ label, links }) => (
                <Column key={label} label={label}>
                  <ul>
                    {links.map((l) => (
                      <li key={l.href}>
                        <FooterLink href={l.href}>{l.title}</FooterLink>
                      </li>
                    ))}
                  </ul>
                </Column>
              ))}
            </div>
            {/* The dock floats over the folder's bottom edge: below this line on small screens,
                between the two halves of it on large ones. Stacked on phones, clear of the
                floating Contents button on project pages. */}
            <div className="mt-14 flex justify-between gap-x-4 gap-y-0.5 max-sm:flex-col sm:items-center pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] text-[13px] text-(--f-ink-2) lg:h-21 lg:pb-8">
              <span>© {updated.getUTCFullYear()} Awan</span>
              <span>
                Updated {updated.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
