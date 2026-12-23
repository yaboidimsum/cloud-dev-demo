# Book a call party with Codex and the swift — decided from the Book-gather prototype

When the Claudes gather and cheer on Book a call, Codex and the SwiftUI swift join in if they're out.
Lives in `components/claude-critters/join-in.tsx`, mounted on Home next to Cheer.

## Direction: Roles, with Stack's tower, no banner

- Codex runs over 300ms after the party starts, to the right end of the row (the left end if there's
  no room, in front of the row if neither).
- With room, it sets its laptop on the outer side, types `$ ship --party`, then a confetti burst of
  14 tick/plus/cross pips (9 on each later change of the sentence).
- Once every Claude has arrived it hops onto the middle Claude's head, arms up, and rides its hops.
  Its cheer line comes 2400ms into the party. A thrown Claude drops it; it hops down to its spot.
- The swift circles over the crowd until Codex is up, then sits on Codex's head (on the middle
  Claude's head when Codex isn't out). Each later change lifts it off for 700ms.
- When the party ends Codex climbs down, says a glum line ("Reverting the party.", "Rollback. Maybe
  next time.", "exit 1. Aw."), the laptop fades, and the swift heads off. The real Codex and swift
  then carry on from wherever their stand-ins ended up.
- Reduced motion: Codex fades between places instead of travelling; the swift stays on SwiftUI and
  doesn't join.

## Talking

- At most 3 bubbles at once during the party, Codex's included, and never two within 320px of each
  other. Lines that don't fit go unsaid; Codex waits up to 1.5–3s for room before letting its go.
- The party starts from silence (open bubbles close) and normal chatter comes back 4s after it ends.
- Cheer's first round is two speakers (the row's two ends), not three.
- On a phone the row is narrower than 320px, so it's one bubble at a time there.

## How it plugs in

- `cheer.tsx` announces `PARTY` (start with who's there and when they'll arrive, more, end) and asks
  the engine for quiet with `QUIET`.
- `engine.tsx` keeps the floor (`room(key, x, ms)`) that both the Claudes and Codex ask before talking.
- `hold.ts`: `HOLD` makes the real Codex and swift let go of their Claude, hide, and report where they
  were; let go, they resume from the point they're handed.

## Fixed on the way

Codex's bubble was placed with `transform: translate3d(...)`, so its `scale` enter/exit animations
scaled its page position too, and the bubble slid ~200px towards the page's top left as it faded.
It's placed with the `translate` property now.

## Rejected

- **Join** (Codex hops at the row end, the swift sits at the left end): read as two more in the crowd,
  the least distinct.
- **Roles' banner** (the swift towing "NEW CLIENT!" in laps): too busy on top of the confetti, and ran
  off the screen edges on phones.
- **Stack alone**: the tower is the picture, but without the laptop and confetti Codex had no part of
  its own.
- Uncapped talking: with ten Claudes, Codex and the reactions, five or six bubbles stacked on each other.
