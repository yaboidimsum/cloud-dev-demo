import Image from "next/image";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";

// Images in MDX (projects, blogs, apple-dev) all show full frame: own aspect ratio, never
// cropped, hairline outline. Most are text-heavy slides, so a crop cuts the text.
// Decided in plans/project-images-decision.md.
const frame =
  "h-auto w-full rounded-lg -outline-offset-1 outline-1 outline-black/10 dark:outline-white/10";

const FULL_WIDTH = "(min-width: 768px) 656px, 100vw";
const HALF_WIDTH = "(min-width: 640px) 320px, 100vw";

const THIRD_WIDTH = "(min-width: 640px) 216px, 33vw";

// Every image opens full size in the article's ImageLightbox (components/image-lightbox.tsx),
// which reads these data attributes.
function Zoomable({
  src,
  alt,
  width,
  height,
  className = "",
  children,
}: {
  src: string;
  alt: string;
  width?: number | string;
  height?: number | string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      data-lightbox=""
      data-src={src}
      data-alt={alt}
      data-width={width}
      data-height={height}
      aria-label={alt ? `View full size: ${alt}` : "View image full size"}
      className={`block w-full cursor-zoom-in rounded-lg p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      {children}
    </button>
  );
}

/** Two columns (one on mobile), or three phone-sized columns at every width. */
export function Gallery({ children, columns = 2 }: { children: ReactNode; columns?: 2 | 3 }) {
  const grid = columns === 3 ? "grid-cols-3 gap-3" : "grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2";
  return (
    <div className={`my-6 grid items-start ${grid} [&>figure]:my-0`}>
      {Children.map(children, (child) =>
        isValidElement<{ sizes?: string; wide?: boolean }>(child)
          ? cloneElement(child, {
              sizes: child.props.wide ? FULL_WIDTH : columns === 3 ? THIRD_WIDTH : HALF_WIDTH,
            })
          : child,
      )}
    </div>
  );
}

export function Figure({
  src,
  alt,
  width,
  height,
  caption,
  sizes = FULL_WIDTH,
  wide,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** Set by Gallery for its columns. */
  sizes?: string;
  /** Spans both columns of a two-column Gallery. */
  wide?: boolean;
}) {
  return (
    <figure className={wide ? "my-6 sm:col-span-2" : "my-6"}>
      <Zoomable src={src} alt={alt} width={width} height={height}>
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          quality={90}
          sizes={sizes}
          className={frame}
        />
      </Zoomable>
      {caption && (
        <figcaption className="mt-2 text-sm leading-5 text-pretty text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// Markdown `![alt](src)` images: no known size, so a plain lazy <img> in the same frame.
export function MdxImg(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const src = typeof props.src === "string" ? props.src : "";
  return (
    <Zoomable src={src} alt={props.alt ?? ""} width={props.width} height={props.height} className="my-6">
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img loading="lazy" decoding="async" {...props} className={frame} />
    </Zoomable>
  );
}

// `<Image>` written directly in MDX: keep its size props, drop its own corners and borders so it
// gets the same frame as everything else.
export function MdxImage(props: React.ComponentProps<typeof Image> & { layout?: string }) {
  const { className, layout, alt, ...rest } = props;
  void className; // replaced by the shared frame
  void layout; // legacy next/image prop
  const src = typeof rest.src === "string" ? rest.src : "";
  return (
    <Zoomable src={src} alt={alt} width={rest.width} height={rest.height} className="my-6">
      <Image quality={90} alt={alt} {...rest} className={frame} />
    </Zoomable>
  );
}
