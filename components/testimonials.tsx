import Image from "next/image";
import { TESTIMONIALS } from "@/data/testimonials";
import folder from "./folder/folder.module.css";

/** One sentence from each person, set large, with the part worth remembering in folder blue. */
export default function Testimonials() {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {TESTIMONIALS.map(({ name, role, photo, quote, highlight }) => {
        const [before, after] = quote.split(highlight);
        return (
          <li key={name} className="py-7">
            <figure>
              <blockquote className="max-w-[34ch] text-[22px] leading-[1.4] font-medium tracking-[-0.018em] text-pretty text-foreground sm:text-2xl sm:leading-[1.4]">
                {/* The opening quote hangs, so the words line up with the photo and the heading. */}
                <p className="-indent-[0.42em]">
                  “{before}
                  <mark
                    className={`${folder.folder} rounded-[0.2em] bg-(--f-front) box-decoration-clone in-data-ghost:bg-transparent px-[0.16em] py-[0.04em] text-(--f-ink)`}
                  >
                    {highlight}
                  </mark>
                  {after}”
                </p>
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5 text-sm">
                <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-muted">
                  <Image src={photo} alt="" fill sizes="32px" className="scale-[1.06] object-cover" />
                  <span className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]" />
                </span>
                <span>
                  <span className="block font-medium text-foreground">{name}</span>
                  <span className="block text-muted-foreground">{role}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ul>
  );
}
