# Kumo in the notch — decided from /proto/siri

A Siri-like assistant in Home's notch. Every answer is written by hand in
`components/notch/answers.ts`: no AI, no microphone, and no question leaves the page.

## Kept: Guide
- The notch listens, thinks, and says one line. The page does the rest: it scrolls to the section
  that answers and dims the others to 18%, until the visitor scrolls on or closes the notch.
- Light around the edge of the screen while Kumo is busy, in his own four blues.
- Only what the page can't show gets a card in the notch: the time, contact links, the résumé, and
  "Email this question" when there's no answer.
- A tapped question is heard word by word (170ms each). A typed one goes straight to thinking.
- Thinking takes a random 1 to 2 seconds.

## Kept: Kumo, the logo
- The cat from my avatar, lit from inside. Sky palette, seed 7, 6px of glow, 1.5x pace.
- He's also the activity indicator: he swells while listening and looks around while thinking. When
  idle he only blinks.

## Rejected
- **How it answers:** Orb (a drop leaves the notch, as in iOS 27), Notch (answers in place with
  cards), Thread (a scrolling chat).
- **The logo:** Orb (looks like Siri's own), Swirl (overlapping blades), Cloud (the favicon's),
  Pixels (dots, like the sharks).
