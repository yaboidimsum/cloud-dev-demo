# Kaleidoscope — decided from /proto/kaleidoscope

A memory lane at `/kaleidoscope`: every year from 2026 back to 2021, each with a big year,
a title and its photos. Three rounds: the layout, then the card, then an Apple take on it.

## Kept: Scrapbook layout + Glass card
- Each year: a huge faint numeral behind the section (`text-foreground/[0.06]`,
  `clamp(9rem,40vw,24rem)`), then the year at `text-5xl` and the year's title under it.
- Photos in a 2-column grid (3 from `sm`), every other print nudged down from a fixed list,
  each tilted by a fixed amount (×0.3 of `-6…6°`), so the page looks scattered but never
  reshuffles.
- Card: 4:3 cover with `rounded-[18px]` (squircle via `corner-shape` where supported).
  Caption on a frosted plate inside the photo: `bg-white/55`, `backdrop-blur-xl`,
  `backdrop-saturate-[1.8]`, radius 12px (18 − 6px inset). Title clamped to 2 lines; month,
  year and "N photos".
- Up to three more photos from the same project sit behind the cover. On mouse hover or
  keyboard focus they fan out like a hand of cards: ±12° and ±16% sideways, the third rises
  14%. Touch never opens the fan.
- Motion: framer-motion springs. Fan `duration 0.5, bounce 0.22`; cover lifts 3px with
  `duration 0.45, bounce 0`. Springs so moving in and out quickly reverses from where the
  cards are. Reduced motion is handled by the site's `MotionConfig reducedMotion="user"`.
- Shadow: hairline + tight contact + wide soft layer on the cover, a lighter stack behind.
  Dark mode: a white ring plus the deep layer.
- The whole card is the link (an overlay `Link` with the title as its name); the opened
  print rises above its neighbours (`hover:z-50 focus-within:z-50`).
- Year titles are drafts, apart from 2024's ("Bluest year I've ever been", from the blog).

## Rejected
- **Layouts (round 1)**
  - Kaleidoscope: a canvas of 12 mirrored wedges turning with scroll. Striking once, but the
    photos are unreadable inside it and it costs a canvas for the whole page.
  - Editorial: one big photo per memory with a sticky year bar. Clean, but very long, and the
    sticky bar needs a layout change below `lg` (`main` is `overflow-auto` there).
  - Filmstrip: a sticky sideways strip per year. Fun on desktop, awkward to scroll on phones.
- **Cards (round 2)**
  - Polaroid: white frame, square crop. Classic, but the square crop cuts wide screenshots.
  - Taped: real aspect ratio with masking tape. Handmade, but uneven heights made it loose.
  - Datestamp: dark film frame with an orange date. Heavy on a light page.
  - Stack (the winner of round 2) was kept as the base for round 3.
- **Apple takes (round 3)**
  - Stack as it was: CSS easing and flat shadows; the least Apple.
  - Memories: tall Photos-style card, title over the photo. Titles cover a lot of the photo.
  - Focus: Apple TV tilt and glare, no fan. Calm, but mouse-only and nothing to discover.
