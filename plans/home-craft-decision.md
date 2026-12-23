# Craft / UI Lab preview on Home — decided from /proto/home-craft

Home previously had no preview of the 16 live UI/motion demos in `/art` or the 11 documented UI
explorations in `/prototypes`. A recruiter scrolling `/` for Design Engineering proof never saw
interactive craft unless they clicked the Palette icon in the bottom dock.

## Kept: Bento Trio (config: stage-height 280px)
- Placed right after `Selected work` and before `Games` in `app/(home)/home-view.tsx`, under a
  `Craft` heading with an `All 16 demos` link to `/art`.
- One full-width `280px` hero stage (`Dynamic Island`) above two side-by-side `224px` live tiles
  (`Isometric NFC Tap` and `Hold to Delete`), each playable inline without navigating away.
- All three demos are lazily loaded (`next/dynamic` with `ssr: false`) and gated by
  `ArtViewportGate` + `ArtFrame` inside `--elevation-raised` cards, keeping off-screen cost near
  zero and preventing layout shift.
- Includes a quiet footnote row linking `/prototypes` (`Read decision logs`).

## Rejected
- **Live Switcher** (single `300px` stage with spring pill tabs): lowest vertical footprint, but
  hid 3 of the 4 demos behind tab clicks on first scan.
- **Lab Strip** (horizontally snapped rail with prev/next buttons): compact height, but added a
  horizontal scroll axis inside a vertical portfolio page.
