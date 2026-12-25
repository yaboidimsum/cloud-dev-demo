# Sandevistan — decided from the in-place picker, triggered from the notch

Type "Sandevistan" into the notch, on its own, and everyone out overclocks for a few seconds. Kumo answers "Overclocking everyone for a few seconds. Try to keep up."

- Direction: **Overdrive+**. Overdrive (they speed up, the page doesn't) over Slow-mo's grey page, washed green.
- Summon: on Home, whoever isn't out yet comes out first (the Claudes, Codex, the swift), and the run starts 1.4s later. They stay out afterwards.
- Run: 6s. Each Claude in view dashes back and forth along its heading at 800px/s, 80–280px a dash, with a 210–630ms breath between dashes. Then they walk home at 320px/s.
- Codex and the swift blink: each steps aside and comes back somewhere else 110ms later, with a streak of 3–14 copies between. They blink again every ~1s (110ms + 420ms × 2.2).
- Trails: a copy every 12px moved, 8 at most, at 0.6 opacity, fading oldest first. They're silhouettes in rainbow order, starting at hue 190 and stepping 34° each: `oklch(0.72 0.19 h)`. A copy lingers 450ms once its sprite stops. At the start, two rings of copies grow off each sprite (scale 1 → 1.9, 460ms, 90ms apart).
- The page (adopted from Slow-mo): fully greyed with `backdrop-filter: grayscale(1)`. Over the grey, `oklch(0.7 0.2 148)` is multiplied in at 0.85 opacity. Light parts take the green, dark parts stay dark. Both fade in over 220ms on `cubic-bezier(0.23, 1, 0.32, 1)` and out over 320ms ease-out. The colour grade is the only thing borrowed from the reference. None of the show's UI is copied.
- Layering: the grey and the green sit at z-29, under the sprites, the notch, the dock and Kumo's friends' cursors. On Home they go in just before the swift's layer, inside Home's own z-10 layer, so the bird stays in colour.
- Reduced motion: one still copy off each sprite, fading over 600ms. Nothing dashes and the page isn't recoloured.
- Asked again while it plays, it starts over.
- The effect loads only when someone asks, while Kumo thinks.
- Left behind:
  - Afterimage (trails only, nothing else changes). Too quiet for the word.
  - Plain Overdrive's page, dimmed with a blue tint. The green grade is the point.
  - Slow-mo's global time slow (every rAF loop, timer and CSS animation at 0.2×). It works against Overdrive's speed-up.
  - Slow-mo's snap back to speed, and its Claude nudges. Both belong to the time slow.
  - The page clock shim that made the time slow possible.
- Known costs:
  - On Home, the ASCII ocean sharks and the snow go faint under the green rather than darker green. That's the side of the swift fix.
  - Off Home with nobody out, the run is just 6s of green page: there's no one there to summon.
