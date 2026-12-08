# Project page images: decision

Decided from `/proto/project-images` (deleted). Applies to every MDX page: projects, blogs and
apple-dev. Lives in `components/mdx-figure.tsx` (MDX `Gallery`, `Figure`, plus the `img` and
`Image` overrides) and `components/cover-image.tsx` (the cover at the top of each page).

- Problem: the gallery cropped every image to `h-56 object-cover` and the hero to a 176/224px
  band. Most sources are 4:5 slides full of text (some 9:16, 16:9, 1:1), so the crop cut the text.
- Gallery: Full frame. Two columns (one on mobile), every image at its own aspect ratio, nothing
  cropped. `rounded-lg` with the site's hairline outline (`outline-black/10`, `dark:outline-white/10`).
  Caption under the image in `text-sm text-muted-foreground`, as a real `<figcaption>`.
  `<Gallery columns={3}>` for phone screenshots; `<Figure wide>` spans both columns. A `Figure`
  outside a Gallery is full width.
- Markdown images and raw `<Image>` in MDX get the same frame; their own corners and borders are
  dropped.
- Hero: Backdrop. The whole cover, `object-contain`, centred over a blurred copy of itself on
  `bg-secondary`, so any aspect ratio fills the band without a crop. 288px tall, 384px from `sm`.
- Images go through `next/image` at quality 90 with explicit width and height (no layout shift).
- Captions keep the written text as it is, emoji included.
- Sources are only 800–1920px wide; sharper images need higher-resolution exports.
- Rejected:
  - Carousel (one swipe row with prev/next): matched the slides' origin, but showed about 1.5
    slides at once.
  - Lightbox (dense thumbnails, full screen on tap): compact, but slide text is unreadable until
    opened.
  - Hero crop (the old band) and no hero.
