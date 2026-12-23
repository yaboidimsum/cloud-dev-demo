# Art index cards on phones — decided from /proto/art-card

The live-demo frame in each /art card was `aspect-video` at every width. On a 390px phone the
card is 278px wide (main `p-4` + layout `px-4` + page `px-6`), so the frame was 262×147 and 8 of
16 demos were clipped (9 of 16 at 320px).

## Kept: Tall (config: tall 1.15 h/w, bleed on)
- Below `sm` the card list widens into the page's 24px side padding (`max-sm:-mx-6` on the grid).
- Below `sm` the frame is portrait: `aspect-[1/1.15]` → 310×357 at 390px, 240×276 at 320px.
- Desktop is unchanged: `aspect-video`, 624×351.
- Same frame rule as the detail page: a piece that declares `stageWidth` in
  `data/art-items.tsx` is laid out at that width and scaled to fit.
  - nav-searchbar 440, dynamic-drawer 320, card-hover 360 (new: a fixed 340px card)
- Shared code: `ArtFrame` in `components/art-stage.tsx`, used by `ArtCard` and `ArtStage`.
- Every demo fits at 390 and 320 except Smooth Toast, whose spare toasts sit below the frame
  on purpose.

## Rejected
- **Thumbnail**: each demo at its desktop size (624px), scaled to fit a 16:9 frame (~0.5×),
  and the preview links to the demo's page on phones. Compact list, but preview text is
  6–7px, so the demos read as pictures, not something to play with.
- **Current**: clips half the demos.

## Piece fixes made alongside
- Dynamic drawer: the expanded card was squeezed by its fixed-height (212px) flex column and
  hid the last line, on every screen size. The card is now `shrink-0` in a 240px column.
- Dynamic drawer, multi-step card, Vaul drawer: `useMeasure({ offsetSize: true })`, so the
  measured height ignores the frame's scale-down (`getBoundingClientRect` returns the scaled
  size, which would set the card too short).
- Nav search bar: `type="search"` drew the browser's own clear button beside the custom ✕;
  hidden with `::-webkit-search-cancel-button { appearance: none }`.
