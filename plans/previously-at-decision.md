# Previously at — decided from /proto/previously

Replaces Home's Experience timeline.

## Kept: Peel, in each company's own pastel
- Logo cards with a folded corner, after the reference: 88px tall, four across from `sm`, two on
  phones. Seven places, then "+N more", which adds the rest in place.
- The corner is real. Mouse hover, a tap or Enter peels the card diagonally off the role and its
  dates. Spring, 0.55s open and 0.4s back, no bounce. Reduced motion opens at once.
- Underneath: one pastel recipe, `oklch(0.9 0.052 hue)` with dark ink (`0.31 0.055` in dark mode),
  turned to a hue measured from the logo. COMPFEST's logo file has no colour, so it stays grey.
  Folder blue for every card was the first version.
- Logos are one-colour traces of the 64px originals, in `public/experience/marks`. Engramind and
  the two ITS labs are names only.
- Places live in `data/places.ts`; titles and dates come from `data/experience.json`. The Apple
  Developer Academy comes first; it ended in Nov 2026, as under Education.

## Rejected
- **The timeline**: every detail visible, but about three times as tall on desktop.
- **Cards**: the reference as it is. Said where, never what.
- **Index**: logo tiles beside one open role. The most detail, but logos without names.
- **Line**: the names in a sentence. No roles or dates.
