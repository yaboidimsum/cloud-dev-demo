# ui-sdk features: decided from /proto/ui-sdk

Six features were prototyped with ui-sdk (`@ui-sdk/react` 0.1.0-beta.24), three variants each, on real content. Picked 2026-12-09.

## ⌘K command palette: Spotlight
- Centred dialog, 36rem wide, 12dvh from the top, grouped Pages / Projects / Writing / Art / Actions.
- Opens from a Search button in the dock and from Cmd+K / Ctrl+K anywhere the dock is shown (not `/card`).
- `filter="contains"`: fuzzy matching marked scattered letters ("Ga**m**e You C**a**n **P**lay") and looked broken.
- Index built on the server in `lib/search-index.ts`, passed from the root layout.
- Rejected: **Preview** (two-pane with the highlighted project's cover). Good for skimming, but too wide, and the pane is hidden on phones. **Thumb** (bottom sheet, search field at the bottom). Good on phones, odd with a mouse.

## Project image lightbox: Theater
- Full-screen black, counter top-left, close top-right, side arrows on ≥640px, alt text as the caption, swipe and arrow keys.
- Every image in a project, blog or apple-dev write-up opens it (`components/image-lightbox.tsx`, wrapped by `ClientContent`). Images from `Figure` / `MdxImg` / `MdxImage` are real buttons; raw JSX `<img>` in MDX get button semantics when the lightbox mounts.
- Rejected: **Filmstrip** (card with thumbnail strip). Heaviest UI. **Sheet** (bottom drawer). Image area too short on desktop.

## Projects filter: Segmented
- ui-sdk SegmentedControl with a sliding indicator and a live count per type, search below, one flat list newest first.
- Rejected: **Facets** (combinable tool chips). Needs clean `stack` data first: "Unity 6 (URP)" vs "Unity", only 2 projects list SwiftUI. Revisit after normalising `stack`.

## 404: Suggest
- "That link is a little off", then the closest page as a card, plus up to two more. Ranked by edit distance on the last URL segment against slugs and titles, same-section bonus 0.08, cut-off 0.6.
- Falls back to the plain "Page not found" copy when nothing is close.
- Rejected: **Search** (search box pre-filled from the bad URL). More work for the visitor.

## Contact: Sheet
- The email under the press cards opens a bottom sheet: copy email (toast confirms), LinkedIn, GitHub, Résumé, "Write an email" (mailto), "Save contact" (vcf).
- Rejected: **Popover**. Cramped on phones. **Copy only**. Links less visible.

## Experience timeline: Parity
- Same look, rebuilt on ui-sdk Timeline: list semantics, `<time dateTime>`, arrow-key navigation between events.
- Rejected: **Ledger** (dense rows, expandable). Hides the description that carries the story.

## ui-sdk notes for later
- `web.css` styles bare `a`, `hr`, `code`, `kbd`; reset in `globals.css` `@layer components`.
- Theme variables (`--ui-*`) mapped to site tokens in `globals.css`.
- Defaults that needed overriding: carousel `max-width: 28rem` and `align-items: center`, collapsible trigger's own chevron, toast description colour, dialog-trigger button border/padding.
- `TimelineTitle` / `TimelineMarker` render `div`s: use `render={<span />}` inside a button.
