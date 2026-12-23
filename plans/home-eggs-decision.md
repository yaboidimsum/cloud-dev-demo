# React and Codex on Home: decided from the in-place picker

Pressing "React" or "Codex" in Home's intro, next to SwiftUI's swift and Claude's Claudes. Both were mixed from a first round of three each.

## React: Highlight+

- Base: Highlight, React DevTools' "highlight updates", turned into a toggle. Pressing React turns it on, and it stays on until React is pressed again. Pressed state on the button.
- Outlines always on: every component on the page keeps a thin outline (`oklch(0.74 0.12 200 / 0.4)`). The sections and the Claudes are labelled with their real component names and a render count, `<SelectedWork> ×1`. Items inside a section are outlined, not labelled. Mounting cascades in by depth, 40ms a level.
- A re-render flashes the box: count up, border and label to a heat colour, held 900ms plus 200ms to fade on `cubic-bezier(0.23, 1, 0.32, 1)`. The heat is how many renders in the last 3s: cyan, green, yellow, orange, red.
- What counts as a re-render:
  - A Claude starting or stopping walking, turning, being lent out, or changing its look. While it walks, it also re-renders on its own every 1.2–3.6s, like a parent passing it new props.
  - A part of the page whose classes, attributes, text or children change: the booking sentence, a folder opening, the notch, images loading. Style writes don't count; those are animations, not renders.
  - Pointing at a card, a folder, a pass or a testimonial. The covers draw on a canvas and change nothing in the DOM, so pointing is taken as the hover state's render.
  - Codex's screen changing face, when Codex is out.
- Adopted from Remount: on 70% of Claude re-renders, half blink out and back (338ms, 6px blur, 0.96 scale) and half get a new hat, sometimes with "Who changed my props?". Reduced motion: a blink is an opacity dip, no blur or scale.
- Adopted from Reconcile: at most every 14s, two Claudes standing in view re-render with each other's keys, hop to each other's spots ("Same props, new key."), and hop back 2.6s later. Off under reduced motion.
- A Claude that renders 4 or more times in 3s says "Okay, stop re-rendering us." No more than one line every 5s across them all.
- Left behind:
  - Highlight as a one-shot flash per press. "The highlight stays on."
  - Remount as a press effect (every section on screen unmounts and mounts again). Someone reading loses their place. Only its blink came along, on the Claudes.
  - Reconcile as a press effect (every list on screen trades places). Only the Claudes' swap came along.
- Known costs: the notch re-renders often (the visitors change it), so its count climbs fast. With it on, the page is busy by design.

## Codex: Desk+

- Codex: an original character, a little terminal window with legs on the Claudes' 3px grid. Grey title bar, dark case, and a screen that shows `>_` with a blinking cursor, `…`, a green ✓, an amber !, a red ✗, or lines of code while it types. Not OpenAI's mark.
- Pressing Codex lets it out of its logo; pressing again sends it back in, shrinking as it lands. If the Claudes aren't out, Codex lets them out too, since it pairs with them.
- Base: Desk. Codex walks or hops to a Claude it can see (110px/s walking), stands on its left so the two bubbles grow away from each other, and a pixel laptop appears between them. "Pairing. You drive, I review." The Claude says "Deal." and sits.
- Its bubble types its line, a letter every 26ms, and holds it 1500ms.
- Tests run: seven ticks rise over the laptop, 520ms apart, Codex's screen typing code.
- Adopted from Review: after the second tick, a review comment and the Claude's answer ("Found a bug. You're sitting on it." / "That's a heading."). After the tests, Codex approves ("Fair. Tests pass. Approved.").
- Flaky test: the fifth or sixth tick is a red ✗. "Flaky test." / "Re-running.", and it turns green.
- Arms-up LGTM jump (from Review): on the approval the Claude stands, jumps with its arms up and says "Ship it!", "Merged!" or "Shipping."
- High five: Codex raises its arms and steps in, a spark pops over the laptop, the laptop goes, and the Claude walks home. 2s later Codex goes to the next Claude.
- Left behind:
  - Review alone (threads with no laptop): Desk+ carries its thread.
  - Desk alone: no review talk.
  - Visit (Codex reviewing the page from the margin, a comment pinned on each section): it needs the desktop margin, and on phones its chips sat on the content.
- Known costs: a session takes about 20s, and it draws over whatever the Claude stands on (the press cards, a heading).
