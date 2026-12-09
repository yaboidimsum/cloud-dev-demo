# Dithered loading — decided from /proto/dither-load

Skeletons are ordered dither (8×8 Bayer, 4px cells) instead of a grey pulse, and content is
revealed by a dithered edge driven by a spring.

## Kept
- **Images: Straight wipe.** One spring drives a dithered edge top to bottom over the image.
  `components/dither/dither-reveal.tsx`, dropped inside the image box after `<Image>`.
  Used by CoverImage, project rows, project cards, certificate cards.
- **Text: Decode.** Each word starts as a dithered block and wipes left to right on its own
  spring, a beat after the word before it, in reading order. `components/dither/dither-text.tsx`.
  Used on project titles, blog/apple-dev titles and abstracts, project rows.
- **Skeletons:** every `.dither-block` inside `<DitherSkeleton>` is painted by one canvas under a
  page-wide scan band (constant speed). Text lines are ink on the page; image-sized blocks
  (> 48px tall) get a tinted ground. All route `loading.tsx` files and `components/skeleton/*`.

## Values (`lib/dither.ts`)
- cell 4px · ink 0.35 · scan speed 1 (linear: constant motion)
- spring: duration 0.6s, bounce 0.15 (ω = 2π/duration, ζ = 1 − bounce)
- edge softness 0.3
- decode stagger 0.35 × duration × 0.3 per word (≈ 63ms), capped so a block's whole cascade
  fits in 0.6s (≈ 1.4s including the last word's settle) — long abstracts would otherwise
  take several seconds, and text is what the reader came for
- one shared requestAnimationFrame for every dither surface; drawing pauses off-screen

## Rules
- Images that are already loaded (cache, preload) are never covered. Nothing covers an image
  before hydration.
- Text only decodes when a dithered skeleton was on screen in the last 400ms (a route's loading
  UI was swapped for the page). Text that arrives with the HTML never animates.
- Reduced motion: skeleton holds still; images fade the cover out over 150ms; text doesn't decode.
- Before the skeleton canvas is ready, blocks keep the plain pulse, so a skeleton never renders empty.

## Rejected
- **Curtain** (per-column staggered springs): most liquid, but slowest and busy across a list.
- **Iris** (radial from centre): loses the scanner feel that ties skeleton to reveal.
- **Bars / Silhouette / Words** text skeletons: Bars' widths don't match the real text;
  Silhouette reads as solid blocks; Words was the busiest at rest. Decode reuses Words' shapes
  but earns them with motion.
- **Press** (whole page reveals at once when the last item arrives): fastest content waits for the
  slowest image.
