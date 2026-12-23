# Work & game card platform tags — decided from /proto/work-card-tags

Home's `Selected work` and `Games` cards showed only a title and one-line blurb, hiding that
`Hitch`, `Stella`, `Oats & Nads`, and `SpaceSheep!` are native iOS / SwiftUI / Core ML / ARKit
builds until a visitor clicked through.

## Kept: Inline Meta (config: tag-size 12px)
- Adds an optional `tag` field to `COVERS` in `components/selected-work/covers.tsx`:
  - `Hitch`: `iOS · SwiftUI`
  - `Stella`: `iOS · Core ML`
  - `Oats & Nads`: `iOS · UX`
  - `Axen`: `Web · Next.js`
  - `SpaceSheep!`: `iOS · ARKit`
  - `Once Upon a Trench`: `Game Jam`
  - `All Points South`: `Game Jam`
  - `Forest Patrol`: `Game Jam · 1st`
- Renders in `components/selected-work/selected-work.tsx` on the `<h3>` baseline
  (`mt-3 flex items-baseline justify-between gap-2`) as `text-xs shrink-0 whitespace-nowrap text-muted-foreground tabular-nums`.
- Adds zero vertical height and keeps cover artwork completely unobstructed.

## Rejected
- **Current** (no tag): platform and iOS/CoreML/ARKit stack stayed invisible on first scan.
- **Glass Pill** (`11px` frosted pill top-left on cover): competed visually with cover artwork.
- **Under Blurb** (`11px` uppercase row beneath blurb): added ~18px vertical height per row.
