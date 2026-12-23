# Art demo stage on phones — decided from /proto/art-stage

The stage on /art/[id] was `aspect-[1344/620]` at every width: about 128–158px tall on a
phone, so most pieces were clipped (Dynamic Island lost its controls, the multi-step card its
button, the trash bin its rows).

## Kept: Tall, with a scale-down for wide pieces
- Below `sm` the stage is portrait: `aspect-[1/1.15]` (height = 1.15 × width).
- Below `sm` it also widens into the page's 24px side padding (`-mx-6`), like project cover
  images do, so pieces get 326px instead of 278px on a 390px phone.
- Desktop is unchanged: `aspect-[1344/620]`.
- A piece wider than a phone declares `stageWidth` in `data/art-items.tsx`. It is laid out at
  that width and scaled down to fit, with 8px each side. Nothing scales on desktop.
  - nav-searchbar: 440px (the visible row is 432px) → 0.70 at 390px, 0.54 at 320px
  - dynamic-drawer: 320px → 0.96 at 390px, 0.74 at 320px
- `components/art-stage.tsx`.

## Rejected
- **Scaled for everything** (shrink the desktop composition to fit): every piece at ~0.5×, so
  text and tap targets are half size. Kept only for the two pieces that can't fit otherwise.
- **Fit** (stage grows with its content, min-height 380px): never grew on any of the 16
  pieces, so it was the same as Tall.

## Piece fixes made alongside
- Trash bin: images were hotlinked from a dead preview deployment; now local portfolio images.
- Card hover: hover-only; a tap now toggles it on touch (`pointerType !== "mouse"`), and the
  `href="#"` no longer jumps to the top.
- Interactive graph: `touch-action: pan-y` so a horizontal drag scrubs instead of scrolling, and
  a touch landing sets the position.
- Feedback popover: textarea is 16px below `md` (the CSS module's 14px was beating Tailwind's
  layered `text-base`), so iOS no longer zooms into it.
