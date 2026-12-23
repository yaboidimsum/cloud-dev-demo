# Home section subheaders — decided from /proto/home-subheaders

Home's `SectionHeading` (`h2`) was `text-sm font-semibold` (14px) with `letter-spacing: -0.01em`
from `globals.css`, sitting above 15px card `h3` titles, 17px intro copy, 22–24px testimonials,
and the 25–30px booking sentence. The heading hierarchy was inverted and matched the 14px aside
links beside it.

## Kept: Stepped (config: size 16px, weight 600, tracking 0em, leading 1.35, gap 8px)
- `SectionHeading` in `app/(home)/home-view.tsx` uses `text-base leading-[1.35] font-semibold tracking-normal text-foreground` with `mb-2` (8px) below the heading row.
- Restores a clear size ladder: `h1` 20px, bio 17px muted, section `h2` 16px semibold, card `h3` 15px medium, subtitles and aside links 14px muted.
- Tighter 8px bottom gap keeps each heading closely coupled to its content without adding vertical height to the page.
- `tracking-normal` (`0em`) overrides the global `h2 { letter-spacing: -0.01em }` rule, which crowds SF Pro Text below 24px.

## Rejected
- **Current** (14px semibold, `-0.01em`, 12px gap): smaller than the 15px card `h3` titles inside it and the same size as aside links.
- **Editorial** (18px medium, `-0.015em`, 16px gap, top hairline divider): adds vertical height and extra horizontal borders between sections.
- **Eyebrow** (11px uppercase muted, `+0.08em`, 14px gap): recedes too far to act as strong scan anchors while scrolling.
