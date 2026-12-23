# Home testimonials — decided from /proto/testimonials

Home's testimonials stacked two full-width 24px quotes vertically with multi-line blue `<mark>`
highlighter pills (`box-decoration-clone`) and `border-y divide-y` rules. The highlighter boxes
fought the typography and the stacked layout took significant vertical space.

## Kept: Tonal (config: quote 20px, leading 1.38, muted-ink 41%, avatar 32px, name 14px, role 13px, col-gap 40px)
- Replaces the blue `<mark>` pills with Apple-style two-tone typographic subtraction: the lead-in
  and trailing copy sit at `color-mix(in oklch, var(--foreground) 41%, var(--background))`, and
  the key phrase sits at full `text-foreground`.
- Two-column desktop grid (`grid-cols-1 gap-9 border-t border-border pt-6 sm:grid-cols-2 sm:gap-10`)
  with `flex-col justify-between` so both author rows align along a shared baseline, cutting
  vertical footprint roughly in half.
- Quote type: `20px` (`text-[20px]`), `leading-[1.38]`, `font-medium`, `tracking-[-0.018em]`,
  `text-pretty`, with `-indent-[0.42em]` hanging opening quote.
- Author block: `32px` circular avatar with 1px pure black/white inset ring, `14px` medium name,
  and `13px` muted role with natural wrapping (no ellipsis truncation).

## Rejected
- **Current** (stacked 24px list with blue `<mark>` pill): highlighter blocks dominated the prose
  and consumed too much vertical space.
- **Plaque** (frosted translucent cards with layered elevation): clean separation from the ASCII
  ocean, but added card chrome beside the folder and pass sections.
- **Spotlight** (single 26px stage with spring author pills and swipe): strong interactive focus,
  but hid the second quote behind a click or swipe.
