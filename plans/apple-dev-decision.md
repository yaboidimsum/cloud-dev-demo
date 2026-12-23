# Apple Developer Academy showcase — decided from /proto/apple-dev

`/apple-dev` previously rendered an animated construction truck and "next year / stay tuned"
placeholder text, hiding seven shipped Apple Developer Academy builds (`Challenge 0` through
`SpaceSheep!`).

## Kept: Cohort Timeline
- Replaces the placeholder in `app/apple-dev/page.tsx` with a chronological timeline (`00` through
  `06`) along a hairline vertical rail, loaded directly from `getBlogPostList("projects")`.
- Each entry displays its tabular step index, challenge label, Apple framework stack (`SwiftUI`,
  `MapKit`, `Core ML`, `CloudKit`, `ARKit`), product name/blurb (reusing `COVERS` where present),
  and a 16:9 thumbnail with a 1px pure black/white inset ring.
- Shows the full arc from Challenge 0 UX wayfinding to shipping `SpaceSheep!` on the App Store.

## Rejected
- **Current** (construction truck placeholder): hid real shipped work and read as unfinished.
- **Reuse Grid** (`SelectedWork` 2-col grid + earlier list): matched Home cleanly, but showed less
  framework detail per build and broke chronological order.
- **App Shelf** (App Store squircle rows): strong framework visibility, but lost the cohort
  progression narrative.
