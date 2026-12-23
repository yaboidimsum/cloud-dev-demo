import Image from "next/image";
import { TESTIMONIALS } from "@/data/testimonials";

const softInk = "text-quote-soft";

/** Two-tone typographic quotes: muted lead-in receding so the key phrase carries the emphasis. */
export default function Testimonials() {
  return (
    <ul className="grid grid-cols-1 gap-9 border-t border-border pt-6 sm:grid-cols-2 sm:gap-10">
      {TESTIMONIALS.map(({ name, role, photo, quote, highlight }) => {
        const idx = quote.indexOf(highlight);
        const before = idx === -1 ? "" : quote.slice(0, idx);
        const after = idx === -1 ? "" : quote.slice(idx + highlight.length);
        return (
          <li key={name} className="flex flex-col">
            <figure className="flex h-full flex-col justify-between gap-5">
              <blockquote className="text-[20px] leading-[1.38] font-medium tracking-[-0.018em] text-pretty">
                {/* The opening quote hangs so the first letter aligns with the author and heading. */}
                <p className="-indent-[0.42em]">
                  {idx === -1 ? (
                    <span className="text-foreground">“{quote}”</span>
                  ) : (
                    <>
                      <span className={softInk}>“{before}</span>
                      <span className="text-foreground">{highlight}</span>
                      <span className={softInk}>{after}”</span>
                    </>
                  )}
                </p>
              </blockquote>
              <figcaption className="flex items-center gap-2.5">
                <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-muted">
                  <Image src={photo} alt="" fill sizes="32px" className="scale-[1.06] object-cover" />
                  <span className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm leading-snug font-medium text-foreground">{name}</span>
                  <span className="block text-[13px] leading-snug text-pretty text-muted-foreground">{role}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ul>
  );
}
