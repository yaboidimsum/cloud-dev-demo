# Claude critters: decided from /proto/claude

An easter egg on Home. The Claude icon in the intro is a button: click it and a Claude Code critter
(the 16×10 pixel shape Awan gave, in #d97757) appears on every section's heading. Each says true
things about how that section was built together (components/claude-critters/lines.ts).

- One per section: the intro (it hops out of the icon), the press pocket, selected work, games, what
  they say, previously at, education, GitHub activity, book a call, the footer.
- Each paces its heading: walks at 45px/s to a random spot up to 240px along, legs stepping (two
  frames, 300ms) and the body rising a pixel per step, then stands 1.5–5s. Blinks every 2–6s, 140ms.
- Talking: see "Who talks, and when" below (it replaced one bubble that followed your reading, with
  × or Escape to send them home).
- Under the notch and the dock, clipped to the page. Reduced motion: they stand still, no blinking.
- Rejected: a Tour (one critter, Next/Done, scrolling the page for you), one Wanderer that walks to
  the section being read, and a Peek from the corner. And a drawn critter of our own: Awan gave the
  Claude Code shape.

## Who talks, and when — decided from /proto/claude-talk

Awan: bubbles shouldn't be closed by clicking; tuned to stays at least 4s · plus, a word 220ms · quiet
between 8s; they come up on their own for a couple of seconds, and
clicking "Claude" again hides everything. Kept Chatter's timing with Stream's look.

- Chatter: every 2.4–5.6s (30–70% of 8s) one Claude standing in sight (more than 150px below the top
  of the screen and 110px above the bottom) says its next line. Two bubbles at most; a Claude that's
  talking stands still. The intro's Claude says hello 450ms after it's let out.
- Lines: each section's own lines in order; once they're used up, the site-wide asides in between.
- A bubble stays for the longer of 4s and 220ms a word, after a 700ms "✻ Recalling…" spinner and
  the words streaming in 45ms apart. Then it fades (150ms, ease-in) — nothing to click.
- Stream's look: Claude Code's voice. Dark (zinc-950) bubble, mono 12.5px, the orange ✻ cycling
  · ✢ ✳ ✶ ✻ ✽ while it thinks. The line is laid out from the start, so the bubble never grows as the
  words stream. Pops from its Claude: scale 0.9 → 1, 200ms ease-out; opacity only under reduced
  motion.
- Near the top of the screen a bubble hangs below its Claude, so it isn't hidden by the notch.
- Letting them out again doesn't reset them: each comes back where it stood (kept as its distance
  along its heading, so a different window width still fits) facing the same way, and carries on
  from the line it got to. Kept in sessionStorage, so a reload in the same tab keeps it too.
- "Claude" is a toggle (aria-pressed): click again and they all shrink away together (180ms) and
  their bubbles fade. Tapping a Claude still makes it say something else, and that line is read out
  to screen readers; the ambient ones aren't, so they don't talk over the page.
- The layer lives in the page's root layer, like Kumo's friends' cursors. Inside Home's own wrapper
  (relative, z-10) it took that wrapper's corner and the column's width: on desktop every Claude
  stood ~290px right of its heading and bubbles were cut at the column's edge.
- Rejected: Relay (only the section you stop on speaks; quiet if you don't scroll) and its plain
  white bubble; Stream's timing (one voice, tied to scrolling). Kept from Stream only the look.

## Outfits

Awan: vary the Claudes, like getclawd.dev's scenes. That's a closed-source fan app whose terms grant
no reuse of its sprites, so these are drawn here, on the same 16×10 grid, one per section and about
it (components/claude-critters/outfits.ts):

- intro: none, the classic one · press: flat cap, a newspaper under its arm · selected work: beret,
  paintbrush · games: a light-grey pad with a d-pad · what they say: reading glasses, a heart above
  · previously at: collar, tie, briefcase · education: mortarboard, tassel · GitHub activity: straw
  hat, watering can · book a call: headset · footer: nightcap, a "Z", eyes shut.
- 13 colours, one letter each. Near-black is a variable that lifts to #6a6578 in dark mode, so a
  mortarboard doesn't disappear against the page.
- Drawn past the 16×10 box (the SVG overflows) so nothing about placement or the tap target changes;
  outfits turn with the Claude. A bubble rises by the outfit's height above the head (3px a pixel).
- Each Claude's label names what it's wearing: "Claude in a beret, with a brush, at selected work".
- Rejected: copying getclawd.dev's sprites; dressing them at random (each would stop belonging to its
  section).

## 22 looks — Wardrobe, decided from /proto/clawds

Awan asked for getclawd.dev's 22 scene characters. They're a closed-source fan app's sprites with no
reuse rights, so there are 22 looks of our own instead: Home's 10, plus 12 new ones drawn on the same
grid (camera, party hat and balloon, Santa hat and present, crown, hard hat and wrench, kopi susu,
pirate, cat ears, detective, viking, flower crown, umbrella), each with one line about the site.

- Home keeps one Claude per section. Tapping one changes it into a look you haven't met yet; the new
  look pops on (scale 0.7 → 1, 300ms, cubic-bezier(0.34, 1.5, 0.64, 1)) and says its line.
- Each time they go home, two of them change for next time.
- While they're out, a chip top-left says "Met N of 22". Looks met are kept in localStorage, who's
  wearing what in sessionStorage. Meeting the last one: "That's all 22 of us."
- Rejected: Crowd (all 22 out at once, 1–3 to a heading: crowded and overlapping), Yard (a section of
  all 22 above the footer: makes Home longer for an easter egg).
- Fixed alongside: the intro's Claude walked over the name, because the name's box is only as wide as
  the word. It now walks from just past the name to the profile links, and never back over words.

## Pick up and throw — Perch, decided from /proto/clawds

- Drag a Claude: it tracks the pointer 1:1 from where it was grabbed, hangs from that point and leans
  against the swing (up to ±35°). Arms go up; wide eyes and an "o" mouth while held.
- Let go: it leaves at the pointer's speed over the last 100ms (capped at 4500px/s). Gravity 2600px/s²,
  bounce keeps 0.45 of the speed, air drag 0.3/s, spin 0.35°/px. Walls and ceiling are the screen's.
- It lands on whatever it falls onto: the name, the intro, any heading, the top of a section, the footer,
  else the bottom of the screen. A landing over 1100px/s leaves it dizzy (x eyes, a wobble) for 1.4s.
- On a ledge it sits 6s, happy, and says where it is; it can still be tapped there. Then a one-hop arc
  back to its heading. A tap is under 5px of movement; a drag never changes the look.
- Reduced motion: no flight, it goes straight home.
- Rejected: Bounce (the screen as a box, always comes back: no reason to throw), Toss (a hard flick sends
  it off screen and it walks back cross: the gag wears off, and a Claude is gone for seconds).
- Drawn as one path per colour: a rect per pixel left hairline seams once rotated (Chrome, GPU raster).

## The sharks

The Claudes see the ASCII sharks behind the page (components/ascii-ocean, through ascii-ocean/live.ts).
- A shark's body within 120px of a Claude standing in view: it turns to look, eyes wide, and says so.
- A shark eats a fish within 240px of one: it says that instead. Meals are read from a 0.16 drop in a
  shark's hunger, because the renderer clears the library's eat events every frame.
- At most one shark line every 15s, and 45s between two from the same Claude. Now and then (15% of
  chatter turns) a line about the sharks themselves. None while the dock has the effects off.

## The door

- While the Claudes are out, a pixel door (9×14 cells at 2px, Claude orange, warm light behind it)
  stands beside "Awan". It leads to /agent-playground, a secret page: noindex, linked from nowhere else.
- It is always in the row, invisible and inert while they're away, so appearing never moves the name.
  In: opacity and scale 0.9 → 1, 300ms on a slight overshoot, 150ms after they come out. Out: 150ms ease-in.
- Hover or focus swings it 40° on its hinge; a press, 70°. Reduced motion: no swing, no pop.
- The intro's Claude paces past the door rather than in front of it, and its first line each visit
  points the door out.

## Cheering at Book a call — Rush, decided in place on Home

Awan: when a visitor changes the Book a call sentence, every Claude that's out gathers and cheers that
a customer is coming ("we won't be jobless", "finally!"); when the visitor leaves the section they go
back, disappointed ("maybe next time", "aw man"). Kept Rush (components/claude-critters/cheer.tsx).

- A change counts when the sentence reads differently within 4s of a press or a key in the section, or
  in a menu it opened. The sentence rolls through a word or two on the way, so another change cheers
  again only once everyone has arrived, and not within 1.2s of the last.
- Rush: every Claude out runs over (700px/s, 0.3–2.6s) to a row standing on the sentence's first line,
  two rows if one won't fit, the nearest Claude taking the nearest spot so nobody runs through the
  crowd. Faces turn inward, arms up, then a 10px hop each every 0.9s in a wave along the row.
- What they say depends on what they wear (cheer-lines.ts): all 22 looks have their own lines for
  coming over, for another change, and for going home ("I won't be gaming again all night!"), with a
  third as many shared ones mixed in. The two ends and the middle speak first, 0.5s apart, and two
  bubbles closer than 320px wait for each other.
- Leaving (the pointer leaves the section, it scrolls out of view, or a tap elsewhere on a touch
  screen): 3s later they stop, two of them say something glum, and they trudge home at 140px/s.
- Thrown out of the crowd, a Claude hops back to its spot in the row, not home, and joins in again.
  The engine calls this a post: lent out with one, a throw lands it back there and it skips sitting
  on a ledge. Sending it home takes the post away, even mid-flight.
- Reduced motion: nobody runs; the Claudes in view cheer where they stand.
- Borrowed through the engine's DIRECT and WHO window events, so the engine's own pacing, chatter and
  throwing stay as they were.
- Rejected: Leap (each hops over in an arc and lands along the sentence and the buttons: busier, and
  a dozen arcs at once reads as chaos) and Huddle (a tight crowd round the word that changed, two rows:
  covers the very word the visitor just picked).

## The hint on the intro's Claude: Peek+, decided in place on Home

The Claude tile in the intro is the only door to the Claudes, and nothing said it could be pressed. Decided from /proto/claude-hint, mixed from Peek and Knock.

- Base: Peek. A Claude climbs out over the tile's top edge, 9px of it showing (eyes up), blinks twice, and ducks back. 18px wide, rising on `cubic-bezier(0.34, 1.45, 0.64, 1)` in 340ms, dropping on `cubic-bezier(0.55, 0, 1, 0.45)` in 220ms. Up for 1500ms.
- Adopted from Knock: the tile knocks first, two hops (3px up, tilted 8° then 4.8° the other way, 720ms), then 200ms later the Claude looks out. Someone inside knocks, then checks who's there.
- Adopted from Knock: it comes back every 6s while the intro is in view, 3 times per page view, then gives up. Time off screen or in a hidden tab doesn't count, and the first visit waits until the intro has been on screen for 3s.
- Hovering with a mouse, or focusing with the keyboard, peeks without the knock.
- It stops for good once someone has let the Claudes out: it reads the critters' own `claude-critters-met` memory, so visitors who found them before this shipped never see it.
- Reduced motion: the knock is two opacity dips of the tile, and the Claude fades in and out in place.
- Lives in `components/claude-critters/peek.tsx`, wrapped around the button inside `Summon`.
- Left behind: Whisper (a dotted underline and a hover tip). The underline reads as a definition or a link, and touch never hears the tip.
- Left behind: Psst (a Claude Code bubble saying "psst… we're in here. Click me?"). The words give the egg away, and on a phone the bubble covers the profile links.
- Left behind: Peek alone. One peek after 3s is easy to miss. Knock alone, a tile that wiggles with nobody inside, reads as a notification badge.

## Everywhere: Troupe, decided in place across the site

Once a visitor lets the Claudes out on Home, they stay out on every page, for that tab. Decided from an in-place prototype that ran on the real pages and the real notch.

- Direction: Troupe. Up to four Claudes on each page: one on the title, the rest spread down its headings and cards, pacing their stretch and saying something about the page every few seconds, one bubble at a time.
- Each page dresses them, three looks per page, taken in turn: /projects a hard hat, a kopi susu, a headset. A project page leads with its kind (a controller for games, a phone for mobile, a laptop for web, a headset for software). /art a beret and brush. /blogs reading glasses. /resources a deerstalker. /apple-dev a mortarboard. /kaleidoscope a camera. /agent-skills a new wizard hat. The phone, laptop and wizard hat are drawn for this, on the same 16×10 grid.
- Following the notch: when Kumo's answer lights places up, the nearest Claude on screen hops onto the first one the visitor can see (on screen, above the dock, not under the open answer), puts its arms up, and says "Here! Forest Patrol." or "Kumo means this one: …", adding how many more were lit. On Home, the lit section's own Claude speaks up instead ("That's mine, games. …"), through the engine's DIRECT.
- Back home after the guide only when it won't jump at the visitor: if neither the Claude nor its heading is on screen, it's simply there; otherwise it waits until the page has been still for 700ms and it's done talking, then hops.
- Motion: the engine's hop, a ballistic arc that starts from wherever the Claude is that frame, 0.5–1.2s by distance. A bubble picks above or below when its line starts, and scrolling doesn't flip it (Home's too).
- Out or home is the tab's (sessionStorage): Home's Claude icon flips it. Back on Home with them out, Home's own come out to meet you. Off Home, a "Send the Claudes home" pill sits where Home's "Met" pill does.
- Not on pages with a life of their own: /card, /card-dina, /context-aware-hover, /agent-playground (it has its own Claudes), /bandung-itinery-2026, /certificate.
- Home's own engine runs them on every page (`Engine` with `auto`, `turfOf`, `ledges`, `where`), so they can be picked up and thrown anywhere, land on the page's headings and cards, and hop back. A tap gets a line about the page. Following the notch is the engine's DIRECT hop with a post, so one thrown off its spot comes back to it.
- Left behind: Companion (one Claude riding the dock, leaping off it to whatever Kumo lit). Calmer, but one Claude loses the crew, and on a phone it sat on the dock's edge.
- Left behind: Kumo's runner (one Claude hanging on a thread under the notch, lowered to the spot). Ties the Claudes to Kumo, but it's easy to miss until you ask, and it's hidden whenever the notch is open.
- Left behind in the motion: a CSS transition for the line plus a separate WAAPI arc, ended by a timer. It landed 25px off in one frame and would have restarted its arc mid-air when interrupted.

## Small reactions: Pixel, with Chatty's lines — decided in place across the site

Nine small things the Claudes notice, decided from an in-place prototype with a panel of switches and a Try button for each. Mixed: Pixel's effects and squash, with Chatty's lines on every one.

- Petting: three back-and-forth rubs over a Claude with the mouse, or a finger held still on it for 500ms. Hearts rise and it wriggles; it smiles and says "…okay, one more." / "Mm. Right there." / "I'm not Kumo. Keep going anyway." On touch the hearts come while the finger is down, the rest when it lifts, and that lift doesn't count as a tap.
- Looking at what you hover (mouse only): Claudes standing within 260px of a link or button turn to face it, and turn back 900ms after you leave it. Now and then a "?" rises; every sixth time one says "Ooh, that one." / "Good pick."
- Welcome back: back in the tab after 35s or more away, the Claude nearest the middle jumps, a "!" rises, and it says "Oh, you're back." / "There you are." / "Welcome back. I kept your spot." Once a visit.
- Idle: 50s with no input at all, the Claude nearest the middle sits down with its eyes shut ("Mm… still here?" / "*yawn*"), Z's rising every 1.5s. Anything at all and it's up with a start.
- Kumo thinking: while the notch thinks, the Claudes in view turn toward it and tilt their heads 12° up, a few "?" rising; when it answers, one says "Kumo knows. It reads along." / "Told you it reads the page."
- Dark mode: a slow blink down the line, 120ms apart; the one nearest the middle puts the nightcap on for 8s ("Lights out." / "Night mode. Finally."), Z's rising. Back to light: wide eyes, "Morning!" / "Too bright. Too bright."
- Email copied from the contact sheet: once the sheet closes, the Claude nearest the middle smiles with its arms up, two hearts, "Copied? Go on, say hi." / "Awan answers, I promise."
- High-five: two Claudes standing within 100px of each other, level, face each other, jump, arms up, a spark between them, "Up top!" / "Nice." Not the same pair again for 25s.
- Thrown into the dock or the notch: only the one just thrown, while it's flying. The dock icon it hits bumps 10px; the notch wobbles. A spark at the hit, and another Claude says "Ooh. That'll leave a mark." / "Sorry, Kumo!" / "The dock's fine. Probably."
- Every sprite is drawn here, on the Claudes' 3px grid: a heart, a Z, a spark, "?" and "!". Reduced motion: no jumps, sits or wriggles; the sprites only fade.
- Reactions go through the engine's `claude:react`: a face, arms, a line, a hat, a turn or a tilt for a moment, without lending the Claude out, so one that's following the notch or cheering carries on.
- Left behind: Quiet (faces and turns only: the copied email and the welcome had nothing to say), Chatty alone (lines without the hearts and sparks read slower), and the mood without lines (Pixel alone: hearts with no "one more" felt mute).
- Left behind: fast-scroll "hold on" (8 in the list): it would fire all the time on a phone.

## Page touches — decided in place, page by page

Twelve small things on particular pages, from an in-place prototype with a switch, a mode and the numbers for each. All kept.

- /projects, a search that finds nothing: the nearest Claude hops beside "No projects match…", a "?" rises, "Nothing by that name. Try ‘game’?" (a word the query doesn't already have). Results back, it hops home.
- /projects and /resources, the list changes under them: a Claude whose row has gone hops (0.5s) onto a row that's still there; with none left, onto the title's line.
- Project pages, reading along: the title's Claude hops to each heading as it reaches the top 40% of the screen, and at "Team and Credits" jumps with its arms up: "That's the team. Say hi to them." Rejected: a small Claude walking a dashed line along the bottom edge (a progress bar wearing a costume, and one more thing at the bottom of a phone).
- /art, a piece played with and left alone for 1.8s: the nearest Claude jumps with a spark, "Again!" Once a piece.
- Copying a prompt (/art) or an install command (/agent-skills): sparks, "Prompt copied. Make something weird with it." / "Installed? I felt that."
- A blog post scrolled to the end, having read at least 60% of the way down: a Claude comes to the last thing you read, a heart, "You read all of it. Respect." Once a post.
- /kaleidoscope, each year the first time it's reached: the camera Claude squints, a flash sprite, and a white flash at 0.85 fades off its first photos in 320ms. Rejected: photos developing from washed-out (lovely once, slow on every year).
- /apple-dev: a 44px Claude rides on the truck's cab, 12px lower than the cab box's top.
- Hovering a row or card with ↗ or an external-link icon: the icon moves 2px toward where it goes, 160ms.
- Filter chip counts: the new number rolls in from the direction it changed (up from below when it grew), 220ms. Rejected: a blur fade (no direction).
- Blog cards: the eye on the views count blinks once on hover, 240ms.
- Project pages, "Built with": each tool can be hovered or focused; it and every mention of it on the page light up, with a "2 mentions ↓" button that scrolls to the first. Rejected: the light-up alone (you can't tell there's more further down).
