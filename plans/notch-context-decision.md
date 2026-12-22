# Kumo knows the page: decided from /proto/notch-context

Kumo, in the notch, now answers about the page you're on as well as about Awan, and shows where on
the page the answer is. Still scripted: no AI, and no question leaves the page.

## What it knows

- Facts from the ⌘K search index: title, abstract, category, stack, year, cover. Art pieces now
  carry their year there too.
- The page itself, read when a question is asked: headings, paragraphs and list items (with the
  heading they sit under), links out, the `<time>`, and labelled rows like "Built with".
- Questions about Awan (hiring, contact, résumé, a call, the time in Jakarta) still get Home's
  answers on every page, with "Show me on Home".
- Questions offered first depend on the page: "What is Hitch?", "What's it built with?", "Can I try
  it?" on a project; "Any iOS apps?" on /projects; "What happened in 2024?" on /kaleidoscope.

## How it looks: Peek

- Closed: after 2.4s on any page but Home, the pill's label turns from "Open to work" into
  "Ask about Hitch". The green dot stays.
- Open: a page card first (cover, title, date and category, stack, links to try it), then Book a
  call, Résumé and Email, the field ("Ask about Hitch") and the questions.
- Thinking says "Reading the page" away from Home.
- Answers can carry a list of projects or links.

## How it guides: Beacon, with focus

- The page doesn't scroll on its own. What answers stays at full opacity and the rest of the page
  dims to 0.18, the same as Home's sections.
- Out of view, an arrow at the screen's edge points at it: "↓ Hitch: Ride Proposal…", or
  "↓ 5 more below". Tapping it scrolls there, clear of the answer if it's open. The arrow nods twice
  (900ms), not under reduced motion.
- It outlives the open notch, since a touch to scroll closes it. It ends when every place has been
  seen and scrolled past, with a tap on the page, with the close button or Escape, with a new
  question, or on another page.

## Also

- The closed notch grows to 1.04 under a mouse (Tailwind's `hover:` is mouse only), 0.98 pressed.

## Rejected

- Round 1, how it shows what it knows:
  - Chips: only the suggestions changed. Too quiet; nothing says it knows the page until it's opened.
  - Quote: answers as the page's own words with a yellow highlighter sweep. Kept the idea of
    pointing into the page, dropped the yellow: it read as an edit to the page.
  - Point: select words, ask about them. Hard to discover, and a long-press on phones.
- Round 2, how it guides:
  - Spotlight: scroll to the first and mark them all. Took the page away from the visitor.
  - Trail: "2 of 7" stepping. One more control to learn.
  - Filter: switch the page's own category or search. Changes the page, and its categories don't
    match Kumo's (7 iOS apps, 6 filed under Mobile).

## Away from Home, simpler (decided from /proto/contact)

- Book a call, Résumé and Email are one row of 40px pills at the top of the open notch, Book a call
  still green. Home keeps its three 68px tiles.
- The page card is just text: "On this page", the title, and date · category. No cover, no stack
  pills, no link buttons; the page itself has those.
- Rejected: icons in the card's corner (a phone, a page and an envelope need guessing), one
  "Contact Awan" button that opens into the three (a tap more, and the notch grows), and a line of
  text links at the bottom (too easy to miss).
