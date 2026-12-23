# Home hero bio — decided from /proto/hero-bio

Home's hero bio previously led with `Claude` and `Codex` badges and omitted `iOS` from the role
description (`Jakarta-based design engineer, 3 years in...`), causing a quick scan to read as
AI-tools-first rather than iOS & Design Engineering.

## Kept: Two-Line Split (config: size 17px, leading 1.60, measure 60ch)
- Splits positioning from tools into two distinct visual roles (`mt-4 max-w-[60ch] space-y-1.5 text-[17px] leading-[1.6] text-pretty`):
  - Line 1 (`font-medium tracking-[-0.012em] text-foreground`): `iOS & design engineer in Jakarta, 3 years shipping native and web interfaces.`
  - Line 2 (`text-muted-foreground`): `I build in [SwiftUI] and [React], working alongside [Claude] and [Codex].`
- Preserves `<Summon>` around `Claude` so the Claude critters interaction continues working identically.
- Widens the measure from `52ch` to `60ch` (inside the 45–75ch reading sweet spot) so the top positioning line reads crisply on desktop without cramped wraps.

## Rejected
- **Current** (single paragraph, `Claude` + `Codex` first): buried `SwiftUI` and omitted `iOS`.
- **Craft First** (single paragraph, 4 badges reordered): kept all four colored tiles competing inside one flat muted block.
- **Two-Badge** (only `SwiftUI` + `React` tiled; `Claude` dotted-underlined): made the `Claude` summon trigger less discoverable without its orange mark.
