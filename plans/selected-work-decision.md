# Selected work — decided from /proto/work

## Kept: Covers, with the Bloom reveal
- Two columns from `sm`, one on phones. A 16:9 cover per project, then the product's short name
  and one plain line. Replaces the list of 80px thumbnails with long titles.
- Each cover is the project's real logo, traced from its own artwork, on its own ground: a
  dithered route map (Hitch), tracked hands on a dot grid (Stella), cream paper (Oats & Nads),
  near-black (Axen). Covers live in `components/selected-work/covers.tsx`, by project slug.
  A featured project without one shows its header image, title and abstract.
- Pointing at a card dissolves the cover into a screenshot: an ordered-dither disc grows from
  where the pointer came in and closes toward where it left.
  - 400ms open, 300ms close, 2px cells, dithered edge 35% of the final radius, smoothstep.
  - Turning back mid-way runs from the current frame.
- Keyboard focus opens from the middle.
- Touch screens have no hover, so the card crossing the middle of the screen opens while
  scrolling. Not on desktop.
- Reduced motion: hover and focus switch instantly; the scroll reveal is off.

## Rejected
- **Round 1, layouts**
  - The list: tiny images, and titles cut off on phones.
  - Tiles: four app icons in a row. Compact, but read as an app list.
  - Flat one-ink covers: simple, but less character than Covers. Their hover was kept.
- **Round 2, reveals**
  - Sweep: always from the bottom left, whatever the pointer does.
  - Lens: a spotlight on the pointer. Never showed the whole screenshot.
  - Resolve: big blocks that sharpen. The busiest, and unreadable at first.
  - Tuck: the cover shrinks into the corner. Hid part of the screenshot.
- Small movements in the logos on hover: one motion per card is enough.

## Games
- A second grid under Selected work, with the same cards and the same reveal. The cover is the
  game's own title screen; it dissolves into the game being played. Forest Patrol has no title
  screen on file, so its cover is the radio scene.
- Every project with `category: "game"` shows up, newest first.
