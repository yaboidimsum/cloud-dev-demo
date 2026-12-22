# Open to work — decided from /proto/open-to-work

Replaces the Status row on Home. The row said I was available but led nowhere.

## Kept: Notch, with Depth
- A black notch fixed to the top edge, on every page: "Open to work" and a green dot. It never
  changes with scroll. Opens into three tiles: Book a call, Résumé, Email.
- It lives in the root layout so it stays put between pages; main starts 56px down to clear it.
  Away from Home, Book a call goes to Home's booking section, and Kumo's answers add
  "Show me on Home" instead of scrolling a page that doesn't have the section.
- Shape: 36px tall (44px to touch), 10px shoulders curving into the edge, corners 18px closed and
  32px open (an 18px tile plus 14px of padding).
- One spring moves everything: 420ms, bounce 0.3. The content scales with the shape, so the edge
  never slices a button. It can be turned around halfway.
- **Depth**: the content sharpens from 10px of blur as the notch lands, and the page around it
  blurs by 12px while it's open. The page's blur fades in; its radius doesn't animate.
- Kumo lives in it too: see `kumo-decision.md`.
- Closes on a press outside, Escape, or 24px of scrolling. No motion or blur with reduced motion,
  no page blur with reduced transparency.
- Phones: the page starts 24px lower, so the notch doesn't cover the profile links.
- `available` is set in `app/(home)/layout.tsx`. When false it offers only the email.

## Rejected
- **Round 1, what it is:** Settings (an iOS list, three more rows), Headline (louder than the
  name and intro), Switch (role or project; one answer always hidden).
- **Round 2, how it stays on top:** Docks (starts in the page, then sticks), Shrinks (a circle
  while reading down), Live (shows the current section, so "Open to work" is gone after the top).
- **Round 3, its design:** Pill (a floating card), Call (one row, icon-only buttons), Split (a
  separate call bubble), Glass (translucent, with a menu).
- **Round 4, the blur:** Focus (content only), Melt (the notch's own edge softens too).

## Header: no raw email (decided from /proto/email)

- The underlined Gmail address under the press cards is gone. Right after the intro, before the press
  cards: "Say hello by email, or book a call." in the intro's own type. "by email" opens the Get in
  touch sheet (the address, copy, LinkedIn, GitHub, résumé, save contact); "book a call" goes to the
  booking section.
- Rejected: "Say hello" + "Copy email" buttons (two buttons competing with the press cards), and an
  iOS Contacts-style "Get in touch" row (a second card stacked under the press cards).
