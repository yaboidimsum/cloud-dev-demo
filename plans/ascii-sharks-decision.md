# ASCII sharks background: decision

Decided from `/proto/ascii-sharks` (deleted). Lives in `components/ascii-ocean/`, mounted in
`app/layout.tsx`. Library vendored from github.com/stackedlol/ascii-sharks (MIT) in
`lib/ascii-sharks/`.

- Direction: Ambient. Full viewport, fixed, behind the page content. No pointer reaction.
- Blend: multiply on paper, screen on black, so the renderer's stage colour drops out and only
  the glyphs tint the page.
- Values (tweak in `components/ascii-ocean/config.ts`): opacity 0.14, speed 1x (was 0.6x), blur 0,
  40 fish, 2 classic sharks, stage "full".
- Glyphs: shark skin, fins and ridges use symbols (`:;!^*()%&$#@`, `%;*^:(`, `@#$&`) instead of
  the library's letters.
- Motion: follows the site-wide iso pause toggle and prefers-reduced-motion (one still frame).
- Faster and smoother (decided from `/proto/shark-motion`, deleted): speed 1x, shark speed 1x,
  a sim step on every display frame (`smooth`), 6px cells. Rejected: Brisk (same fixed 60 Hz
  step, still stepped on 120 Hz screens).
- Off switch: the dock's fish button turns the sharks and the December snow off; stored in
  localStorage `background-effects`.
- Local patches to the library: `OceanEngine.timeScale`, `smooth` and `cellSize` options,
  `World.sharkSpeed`.
- Rejected:
  - Tide (bottom band with a fade): kept the reading area clean, but the sharks only showed at
    the bottom edge.
  - Reactive (fish flee the cursor, clicks splash): every click on a link splashed too.
