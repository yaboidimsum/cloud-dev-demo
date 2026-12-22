# Kumo's friends: decided from /proto/friends

Made-up visitors who wander the site as cursors, so it feels lived in. They're cats with names
(Mochi, Tofu, Boba…), not people, and the notch says they're made up. Everything runs in the
visitor's browser; nothing is sent anywhere.

## Cursors

- A cat-eared arrow in the friend's colour, with a name tag. Mid-tone, saturated colours with white
  text, so they hold up on a light page and a dark one.
- They live in a layer as tall as the page and clipped to it, under the notch and the dock. A tag
  near the right edge flips to the cursor's left, so the page never scrolls sideways.
- They fade and scale in when they arrive and out when they leave (0.3s). After you change page,
  friends already there are placed, not slid across from the last page.
- No two sit on the same spot, and none stand at the page's edge.
- Behaviour, from how people move in session replays: they flick between headings, cards and links
  (0.3–1.1s a move, Fitts-like), read by drifting along a line and down, sometimes go away for
  20–50s (dimmed, "away"), and leave a page by moving to a real link on it.
- Reduced motion: they still move, but jump instead of travel.

## How many, when (the visitor's local time)

| When | Around | A new one about every | They stay |
| --- | --- | --- | --- |
| Weekdays 09–17 | 2–5 | 60s | 1.5–5 min |
| In between | 3–6 | 40s | 1.5–5 min |
| 19–24 and weekends | 4–8 | 35s | 2–7 min |
| 00–07 | 1–3 | 2 min | 1–3 min |

Arrivals are random around that pace; below the floor, someone turns up within seconds. The clock
stops while the tab is hidden.

## Comings and goings: toasts

- Small cards in the bottom-left corner (above the dock on phones): "Mochi joined", "Tofu left",
  "Boba came to this page", "Miso went to Forest Patrol". At most three, 4s each.
- Only what touches your page: friends wandering between other pages aren't news.
- Hidden from screen readers: made-up activity is noise there.

## The switch

In the open notch: "Kumo's friends · Made-up visitors: 4, 1 on this page. Quiet, it's working
hours", with a switch. Off is remembered in this browser (`localStorage["kumo-friends"]`).

## Rejected

- Fake visitors shown as real people, with a real-looking count: it tells every visitor something
  untrue about the site.
- Round 1: Facepile (faces and a count in the notch, easy to miss) and Notes (margin notes on what
  a friend is reading, often empty).
- Round 2, where the log goes: in the notch itself (crowded the one thing that says "Open to work"),
  Bubbles at the cursor (misses everything off screen), a Ticker above the dock (one line, too
  easy to miss) and a Panel behind a corner chip (nobody opens it).
