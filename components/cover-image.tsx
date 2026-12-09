import Image from "next/image";
import { DitherReveal } from "@/components/dither/dither-reveal";

// The cover at the top of a project, blog or apple-dev page: the whole image, never cropped,
// over a blurred copy of itself so any aspect ratio fills the band.
// Decided in plans/project-images-decision.md.
export function CoverImage({
  src,
  alt = "",
  className = "",
}: {
  src: string;
  alt?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative h-72 overflow-hidden bg-secondary -outline-offset-1 outline-1 outline-black/10 sm:h-96 dark:outline-white/10 ${className}`}
    >
      <Image
        src={src}
        alt=""
        aria-hidden
        fill
        sizes="64px"
        className="scale-125 object-cover opacity-70 blur-2xl"
      />
      <Image
        src={src}
        alt={alt}
        fill
        priority
        quality={90}
        sizes="(min-width: 768px) 732px, 100vw"
        className="object-contain py-4 drop-shadow-[0_8px_24px_rgba(0,0,0,0.25)] sm:py-6"
      />
      <DitherReveal />
    </div>
  );
}
