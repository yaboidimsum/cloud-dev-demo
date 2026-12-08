import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import styles from "./press-cards.module.css";

const PRESS = [
  {
    outlet: "detikINET",
    key: "detik",
    href: "https://inet.detik.com/cyberlife/d-8786465/keren-anak-muda-ri-bikin-game-yang-bisa-dimainkan-pakai-lidah",
    date: "Dec 7, 2026",
    // Translated from: "Keren! Anak Muda RI Bikin Game yang Bisa Dimainkan Pakai Lidah"
    headline: "Young Indonesians build a game you can play with your tongue",
    logo: { src: "/press/detikinet.png", width: 530, height: 110, className: "h-[14px]" },
  },
  {
    outlet: "Tempo",
    key: "tempo",
    href: "https://www.tempo.co/digital/deretan-aplikasi-unik-ini-lahir-dari-apple-academy-2026-2307803",
    // Translated from the article's URL: "Deretan Aplikasi Unik Ini Lahir dari Apple Academy 2026"
    headline: "The unusual apps born at Apple Academy 2026",
    logo: { src: "/press/tempo.svg", width: 171, height: 41, className: "h-[13px]" },
  },
] as const;

type Press = (typeof PRESS)[number];

// The headline is the link; its ::after stretches over the card so the whole card is the
// hit area without wrapping block content in an <a>.
function PressCard({ item }: { item: Press }) {
  // The arrow rides with the last word so it never wraps onto a line by itself.
  const words = item.headline.split(" ");
  const last = words.pop();
  return (
    <article
      className={`${styles.card} group h-full transition-[scale] duration-150 ease-out active:scale-[0.98]`}
      data-outlet={item.key}
    >
      <div className={styles.glow} aria-hidden="true">
        <span className={styles.paint} />
      </div>
      <div className={styles.ring} aria-hidden="true">
        <span className={styles.paint} />
      </div>
      <div className={`${styles.body} flex flex-col gap-3 p-4`}>
        {/* alt="": the headline link already names the outlet. */}
        <Image
          src={item.logo.src}
          alt=""
          width={item.logo.width}
          height={item.logo.height}
          unoptimized
          className={`${item.logo.className} w-auto self-start opacity-70 brightness-0 select-none dark:invert`}
        />
        <h3
          className={`${styles.headline} text-[15px] leading-snug font-medium text-balance text-foreground`}
        >
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 ease-out group-hover:decoration-foreground/30 after:absolute after:inset-0 after:rounded-[calc(14px-var(--ring))] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
          >
            “{words.join(" ")}{" "}
            <span className="whitespace-nowrap">
              {last}”
              <ArrowUpRight
                className="ml-1 inline h-3.5 w-3.5 align-[-1px] text-muted-foreground transition-[color,translate] duration-150 ease-out group-hover:text-foreground motion-safe:group-hover:translate-x-px motion-safe:group-hover:-translate-y-px"
                aria-hidden="true"
              />
            </span>
            <span className="sr-only">, {item.outlet} (opens in new tab)</span>
          </a>
        </h3>
        <p className="mt-auto text-xs tabular-nums text-muted-foreground">
          {"date" in item ? `${item.date} · ` : ""}Translated from Indonesian
        </p>
      </div>
    </article>
  );
}

export default function PressCards({ className = "" }: { className?: string }) {
  return (
    <section aria-labelledby="press-heading" className={`@container ${className}`}>
      <h2 id="press-heading" className="mb-3 text-sm text-muted-foreground">
        Awan&apos;s Spotlight with Apple Team and Indonesian Media for{" "}
        <Link
          href="/projects/spacesheep"
          className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          SpaceSheep!
        </Link>
      </h2>
      {/* Two across only when the column fits them: /card's link column is narrower than the viewport suggests. */}
      <div className="grid gap-4 @md:grid-cols-2">
        {PRESS.map((item) => (
          <PressCard key={item.key} item={item} />
        ))}
      </div>
    </section>
  );
}
