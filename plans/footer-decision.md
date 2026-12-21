# Footer, favicon and press pocket — decided from /proto/footer

## Footer: Folder, in blue
After the folder footer on devanujnath.com, redrawn with this site's own links, photos and type.
- Full-width folder at the end of every page: a back sheet with a curved tab at the left, four
  project photos standing in it, and a front sheet with the links.
- Hovering or focusing a photo, or that project's name in the list, lifts the photo 42% of its
  height and straightens it: spring, `duration 0.45, bounce 0.18`. The link itself holds still.
- Blue, hue 215–230, flipped by the theme (`components/folder/folder.module.css`).
- The dock floats over the folder's bottom edge. Pages without the footer (`/card`, `/card-dina`,
  the Bandung trip, `/proto`) keep their own dock padding.
- "Updated" is the build date, inlined by `next.config.ts`.
- Links live in `data/footer.ts`.

Rejected
- **Drawer** (four stacked folders with tabs): only one section shows at a time.
- **Pocket** (a small folder object) as the footer: too few links. Kept for the press section.
- Manila and paper-grey stock.

## Press section: Pocket
- Replaces the two "Breathe" cards on Home and /card (glowing brand-gradient rings).
- Two clippings in a small folder, with the outlets showing at rest. Mouse hover, keyboard focus
  or a tap opens it: the front tips back 32° and the clippings rise 50% and spread 51%.
- A tap on a tucked-in clipping opens the folder first; the next tap opens the article.

## Favicon: Cloud
- "Awan" is Indonesian for cloud. White cloud on #00B4D8, `app/icon.svg`, plus `favicon.ico` and
  `apple-icon.png`.
- `public/favicon_io/apple-touch-icon.png` (the cat) stays: it's the photo in the vCard.
- Rejected: the current cat (its face blurs at 16px), a bolder cat, a shark fin (its black tile
  disappears in dark tab bars) and a folder.
