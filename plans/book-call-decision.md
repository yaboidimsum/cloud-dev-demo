# Book a call — decided from /proto/book

The last section on Home, after GitHub activity.

## Kept: Sentence, with a wheel for touch and a menu for a mouse
- "Let's talk about [an iOS app] for [30 minutes] [tomorrow] at [10:00]." The blue words are the
  controls; `(pointer: coarse)` picks which kind.
- **Menu** (mouse): a list under the word, scaling from where it was clicked (0.95, 260ms spring).
  The highlight appears under the pointer and follows it (220ms). Full keyboard support.
- **Wheel** (touch): the word becomes a five-row drum in place while the rest of the sentence
  fades to 35%. Native scroll snapping, 44px rows. Tap the middle row or outside to choose.
- Hover fills a word from where the cursor came in and empties toward where it left (320ms).
- A changed word rolls the way it moved: later or longer from below, earlier or shorter from
  above. Keyboard changes don't animate.
- **Glide** (from /proto/book-flow): when a word changes, the new line breaks are laid out at once
  and every word slides from where it was to where it now belongs. The blue, the word and the
  section's height share one spring: 420ms, no bounce. Before, the word's real width animated, so
  the line broke halfway through and the rest jumped up to 518px in one frame.
- "today" and "tomorrow" replace the date and drop the "on". Changing the day keeps the hour, or
  the nearest open one. Visitors outside Jakarta also see the time there.
- No backend: the button opens a Google Calendar invite with Awan as a guest, the link an email.
  Hours, days ahead and days off are at the top of `components/book-call/booking.ts`.

## Rejected
- **Round 1**
  - Calendar: a month and that day's times. About 1,100px tall on phones.
  - Week: five days, three times each. Few choices and one length.
  - Letter: just the email address. No call gets scheduled.
- **Round 2**
  - Scrub: drag the word sideways. Can't see the options, and the drag isn't obvious.
  - Tray: one tray under the sentence that moves on by itself. Pushes the buttons down.
- **Round 3** (how the sentence re-wraps)
  - Wrap: words fade out at the end of one line and in at the start of the next. Gone for 0.1s.
  - Fixed lines: each part on its own line, so nothing re-wraps. Four lines on phones, not three.
