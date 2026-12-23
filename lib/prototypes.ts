// Every UI decision I prototyped before building it, from the decision records in plans/*-decision.md.
// Each round built several working versions on a throwaway /proto route, kept one, and deleted the rest.

export type PostFormat =
  | "Story"
  | "Carousel"
  | "Poll"
  | "TIL"
  | "Hot take"
  | "Listicle"
  | "Behind the scenes"
  | "Problem → fix"
  | "Question";

export type Prototype = {
  slug: string;
  title: string;
  /** When the direction was picked (ISO date). */
  date: string;
  /** The throwaway route the versions lived on (deleted after). */
  proto: string;
  /** Number of working versions built, when it isn't kept + rejected. */
  versions?: number;
  live: { href: string; label: string };
  /** When the kept direction was itself replaced later. */
  later?: string;
  problem: string;
  kept: { name: string; detail: string };
  rejected: { name: string; why: string }[];
  lesson: string;
  post?: { format: PostFormat; text: string };
  /**
   * A screenshot of what shipped, for decisions whose versions weren't rebuilt here: their
   * throwaway route was deleted once the decision was made, so only the record and the result remain.
   */
  shot?: string;
};

export const SITE = "cloudev.netlify.app";

export const versionCount = (p: Prototype) => p.versions ?? p.rejected.length + 1;

// Decided in the Dec 20–23 rounds. Their throwaway routes were deleted (or never committed), so each
// keeps its record and a screenshot of what shipped instead of a rebuilt set of versions.
const LATER: Prototype[] = [
  {
    slug: "prototypes-page",
    title: "This page, as a lab",
    date: "2026-12-23",
    proto: "/proto/prototypes-lab",
    live: { href: "/prototypes", label: "Prototypes" },
    problem: "The list of prototypes read like a changelog: titles and paragraphs, nothing to look at, and no sense of how many versions each decision went through.",
    kept: {
      name: "Specimens",
      detail:
        "A grid of cards, one per experiment: its number and date in mono, the problem in three lines, a live preview of the version that was kept, and a dot per version built, the kept one filled green.",
    },
    rejected: [
      { name: "Notebook", why: "A numbered lab log with a mono margin. Lovely to read, but the longest page, and nothing to look at." },
      { name: "Run log", why: "A dense table whose rows open in place. The quickest to compare, the least to see." },
      { name: "Current", why: "Kept as the baseline. No lab in it." },
    ],
    lesson: "Eleven live demos on one page cost what two or three do when each one mounts only near the screen and unmounts once well past it.",
    shot: "/prototypes/prototypes-page.webp",
  },
  {
    slug: "page-touches",
    title: "Small touches, page by page",
    date: "2026-12-23",
    proto: "/proto/page-micro",
    versions: 15,
    live: { href: "/projects", label: "Projects (with the Claudes out)" },
    problem: "Home had all the small surprises. The other pages were quiet: a search that found nothing was a dead end, and nothing noticed you reading a case study to the end.",
    kept: {
      name: "All twelve, each with its own mode",
      detail:
        "A Claude helps an empty search, Claudes hop off rows that vanish, the title's Claude reads along heading by heading, “Again!” on art, copies caught, a nod at the end of a post, a flash for each year of photos, a ride on the truck; plus arrows that lean outward, counts that roll the way they changed, a blinking eye and “Built with” mentions that light up.",
    },
    rejected: [
      { name: "Track", why: "A small Claude walking a dashed line along the bottom as you read: a progress bar in a costume." },
      { name: "Develop", why: "The year's photos developing from washed out. Lovely once, slow on every year." },
      { name: "Blur fade", why: "Counts that blur in instead of rolling: no sense of which way they changed." },
    ],
    lesson: "Wrapping the “Built with” text in spans before React had hydrated that part of the page broke hydration. Render the spans, or lay targets over the words.",
    shot: "/prototypes/page-touches.webp",
  },
  {
    slug: "claude-reactions",
    title: "What the Claudes notice",
    date: "2026-12-23",
    proto: "/proto/claude-micro",
    live: { href: "/", label: "Home (let the Claudes out)" },
    problem: "The Claudes walked and talked, but didn't react to anything you did: petting, coming back to the tab, Kumo thinking, the lights going off.",
    kept: {
      name: "Pixel, with Chatty's lines",
      detail:
        "Nine reactions with pixel sprites drawn on the Claudes' own grid (hearts, Z's, sparks, “?” and “!”), a squash or a jump, and a line each: “…okay, one more.”, “Welcome back. I kept your spot.”, “Lights out.”",
    },
    rejected: [
      { name: "Quiet", why: "Faces and turns only. The copied email and the welcome had nothing to say." },
      { name: "Chatty", why: "Lines without the sprites read slower than a heart does." },
    ],
    lesson: "A reaction that lends a Claude out cancels whatever it was lent for, like following the notch or cheering. A reaction that only changes its face for a moment doesn't.",
    shot: "/prototypes/claude-reactions.webp",
  },
  {
    slug: "claudes-everywhere",
    title: "The Claudes on every page",
    date: "2026-12-23",
    proto: "/proto/claudes-everywhere",
    live: { href: "/projects", label: "Projects (with the Claudes out)" },
    problem: "Let out on Home, the Claudes vanished as soon as you went anywhere else, and they had nothing to do with the notch's answers.",
    kept: {
      name: "Troupe",
      detail:
        "Up to four on each page, on its title, headings and cards, dressed for it (a hard hat on Projects, a beret on Art). When Kumo lights places up, the nearest one hops onto the first one you can see and says so.",
    },
    rejected: [
      { name: "Companion", why: "One Claude riding the dock from page to page. Calmer, but one Claude loses the crew." },
      { name: "Kumo's runner", why: "One on a thread under the notch, lowered to the spot. Easy to miss, and hidden whenever the notch is open." },
    ],
    lesson: "The hop looked jumpy because a CSS transition and a separate arc animation ran on two clocks, ended by a timer a frame early. One animation per move, from wherever the Claude is, fixed it.",
    shot: "/prototypes/claudes-everywhere.webp",
  },
  {
    slug: "claude-house",
    title: "A house for the Claudes",
    date: "2026-12-22",
    proto: "/proto/house-lab",
    live: { href: "/", label: "Home (find the door)" },
    problem: "The door beside Awan's name needed somewhere to lead: a place where the Claudes play, chat, have coffee and eat pizza.",
    kept: {
      name: "Street, dressed for Christmas",
      detail:
        "An ordinary house on a street, built by a generator whose saved config is the house, so any event can redecorate it. Rooms you can look into, Claudes that walk 60px/s and stay 25s, snow that drifts, and small bubbles at 10px.",
    },
    rejected: [
      { name: "Clubhouse", why: "Two floors and a ladder: a playground, not a home." },
      { name: "Brick block", why: "The first house: a plain building, before the generator dressed it." },
      { name: "They walk in", why: "Watching a Claude walk into a room every time you look in was slow; they're already there." },
    ],
    lesson: "Make the layout the base and the event the layer: Christmas is one set of decorations on the same house.",
    shot: "/prototypes/claude-house.webp",
  },
  {
    slug: "claude-hint",
    title: "A hint that keeps the egg an egg",
    date: "2026-12-22",
    proto: "/proto/claude-hint",
    versions: 4,
    live: { href: "/", label: "Home" },
    problem: "The Claude tile in the intro is the only door to the Claudes, and nothing said it could be pressed.",
    kept: {
      name: "Peek+",
      detail:
        "The tile knocks twice (3px up, tilted 8°), and 200ms later a Claude climbs out over its top edge, 9px of it showing, blinks, and ducks back. Every 6s while the intro is in view, three times a visit, and never again once you've found them.",
    },
    rejected: [
      { name: "Whisper", why: "A dotted underline and a hover tip. Reads as a definition, and touch never hears the tip." },
      { name: "Psst", why: "A bubble saying “psst… click me?”. The words give the egg away." },
      { name: "Peek or Knock alone", why: "A peek is easy to miss; a tile that wiggles with nobody inside reads as a notification." },
    ],
    lesson: "Someone knocking from inside, then checking who's there, says “press me” without saying it.",
    shot: "/prototypes/claude-hint.webp",
  },
  {
    slug: "claude-cheer",
    title: "Cheering a booking",
    date: "2026-12-22",
    proto: "Home, in place",
    live: { href: "/#book-heading", label: "Book a call" },
    problem: "Changing the Book a call sentence is the closest thing to a customer on this site, and the Claudes didn't care.",
    kept: {
      name: "Rush",
      detail:
        "Every Claude out runs over (700px/s) to a row on the sentence's first line, the nearest taking the nearest spot, arms up and hopping in a wave, with lines that depend on what each one wears. Leave and they trudge home: “maybe next time”.",
    },
    rejected: [
      { name: "Leap", why: "Each hops over in an arc: a dozen arcs at once reads as chaos." },
      { name: "Huddle", why: "A tight crowd round the word that changed: it covers the word you just picked." },
    ],
    lesson: "The sentence rolls through a word or two while it changes, so another cheer waits until everyone has arrived.",
    shot: "/prototypes/claude-cheer.webp",
  },
  {
    slug: "claude-throw",
    title: "Picking a Claude up and throwing it",
    date: "2026-12-22",
    proto: "/proto/clawds",
    live: { href: "/", label: "Home" },
    problem: "The Claudes could be tapped, but not touched: nothing happened when you tried to grab one.",
    kept: {
      name: "Perch",
      detail:
        "A Claude hangs from where you grabbed it and leans against the swing. Thrown, it flies with gravity and spin, lands on whatever it falls onto (a heading, the intro, the footer), dizzy if it landed hard, sits 6s, then hops home.",
    },
    rejected: [
      { name: "Bounce", why: "The screen as a box, always coming back: no reason to throw it." },
      { name: "Toss", why: "A hard flick sends it off screen and it walks back cross: the gag wears off, and a Claude is gone for seconds." },
    ],
    lesson: "One rect per pixel left hairline seams once the sprite rotated in Chrome. One path per colour doesn't.",
    shot: "/prototypes/claude-throw.webp",
  },
  {
    slug: "claude-wardrobe",
    title: "Twenty-two Claudes",
    date: "2026-12-22",
    proto: "/proto/clawds",
    live: { href: "/", label: "Home" },
    problem: "One Claude per section, each in its section's outfit, and that was all of them.",
    kept: {
      name: "Wardrobe",
      detail:
        "Twenty-two looks drawn here on the same 16×10 grid. Tapping a Claude changes it into one you haven't met, and a chip counts “Met N of 22”. Each time they go home, two change for next time.",
    },
    rejected: [
      { name: "Crowd", why: "All 22 out at once, two or three to a heading: crowded and overlapping." },
      { name: "Yard", why: "A section of all 22 above the footer: makes Home longer for an easter egg." },
    ],
    lesson: "The reference was a closed-source fan app with no reuse rights, so every look is drawn here.",
    shot: "/prototypes/claude-wardrobe.webp",
  },
  {
    slug: "claude-critters",
    title: "Claudes on Home",
    date: "2026-12-22",
    proto: "/proto/claude",
    versions: 6,
    live: { href: "/", label: "Home" },
    problem: "A small easter egg for the Claude icon in the intro: Claude Code characters wandering the page, saying true things about how each section was built.",
    kept: {
      name: "One per section, Chatter's timing in Stream's look",
      detail:
        "A Claude on each section's heading, pacing and blinking. Every few seconds one you can see says a line in Claude Code's voice: a dark mono bubble, the ✻ spinner, words streaming in. Nothing to close; clicking Claude again sends them home.",
    },
    rejected: [
      { name: "Tour", why: "One Claude with Next and Done, scrolling the page for you." },
      { name: "Wanderer", why: "One Claude walking to the section you read." },
      { name: "Relay", why: "Only the section you stop on speaks; quiet if you don't scroll." },
      { name: "Stream's timing", why: "One voice tied to scrolling. Only its look was kept." },
    ],
    lesson: "Their layer had to live in the page's root layer: inside Home's own wrapper every Claude stood about 290px right of its heading.",
    shot: "/prototypes/claude-critters.webp",
  },
  {
    slug: "education-passes",
    title: "Education as Wallet passes",
    date: "2026-12-22",
    proto: "/proto/education",
    versions: 7,
    live: { href: "/#education-heading", label: "Home" },
    problem: "Education was a timeline row like everything else, and the descriptions were cut off.",
    kept: {
      name: "Passes that turn and grow",
      detail:
        "Two Wallet passes, the Academy and ITS, with the one fact that matters as the headline. Tap one and it turns over like the card on /card, on the same spring, growing to fit everything on its back.",
    },
    rejected: [
      { name: "Widgets", why: "3.73 and 1/100 as big numbers, and Activity rings that were simply full." },
      { name: "Settings list", why: "Clear, but an app screen more than a portfolio." },
      { name: "Drawer and Sheet", why: "For the cut-off back: the degree shown twice, or a sheet out of place for two passes." },
    ],
    lesson: "WebKit flattens 3D inside a <button>, so the pass is a div with role=button, and each face needs its own translateZ or the front shows through the back.",
  },
  {
    slug: "kumo-friends",
    title: "A site that feels visited",
    date: "2026-12-22",
    proto: "/proto/friends",
    live: { href: "/art", label: "Any page" },
    problem: "A portfolio is always empty. The idea: made-up visitors, Kumo's friends, wandering the site as cursors, with an off switch.",
    kept: {
      name: "Cursors and toasts",
      detail:
        "Cat-eared cursors with names that read, skim, go away and move between pages, more of them in the evening than during work hours. Comings and goings show as small toasts in the corner, three at most.",
    },
    rejected: [
      { name: "Real-looking people", why: "Made-up visitors shown as real ones, with a real-looking count: it tells every visitor something untrue." },
      { name: "Facepile, Notes", why: "Faces and a count in the notch (easy to miss), or margin notes on what a friend is reading (often empty)." },
      { name: "The log in the notch", why: "Crowded the one thing that says “Open to work”. Bubbles at the cursor, a ticker and a corner panel lost too." },
    ],
    lesson: "A name tag flipping sides by changing left and right counted as a layout shift. Flipping it with a transform doesn't.",
    shot: "/prototypes/kumo-friends.webp",
  },
  {
    slug: "notch-context",
    title: "Kumo knows the page",
    date: "2026-12-22",
    proto: "/proto/notch-context",
    live: { href: "/projects", label: "Projects" },
    problem: "Kumo only knew about Awan. On a project page, “what's it built with?” got nowhere.",
    kept: {
      name: "Peek, with Beacon",
      detail:
        "Away from Home the pill turns into “Ask about Hitch”. Answers read the page itself, and what answers stays lit while the rest dims to 0.18, with an arrow at the screen's edge pointing at what's out of view.",
    },
    rejected: [
      { name: "Chips", why: "Only the suggestions changed: nothing said it knew the page until it was opened." },
      { name: "Quote", why: "The page's own words with a yellow highlighter sweep. The pointing stayed; the yellow read as an edit to the page." },
      { name: "Point", why: "Select words and ask about them: hard to discover, and a long-press on phones." },
      { name: "Spotlight, Trail, Filter", why: "How it guides: the page taken away from the visitor, one more control to learn, or the page's own filter changed." },
    ],
    lesson: "The page doesn't move on its own: light the answer and point at it, and let the visitor go there.",
    shot: "/prototypes/notch-context.webp",
  },
  {
    slug: "kumo-moves",
    title: "Kumo's 24 moves",
    date: "2026-12-22",
    proto: "/proto/kumo-moves",
    live: { href: "/", label: "The notch" },
    problem: "Kumo, the cat in the notch, did the same thing every time: a blink, a swell, a look around.",
    kept: {
      name: "Unfold",
      detail: "Twenty-four moves, from a slow blink to a tumble, picked at random whatever he's doing. Resting, he blinks, and every 1.5–4.5s does a move for 2.4s.",
    },
    rejected: [
      { name: "Moves by state", why: "Resting moves only while resting, and so on: every move was wanted, any time." },
      { name: "One move per state", why: "What the notch had: the same every time." },
    ],
    lesson: "A list of Kumos all twitching at once looked broken. Only the lively ones move; the rest just blink.",
    shot: "/prototypes/kumo-moves.webp",
  },
  {
    slug: "cmdk-chats",
    title: "⌘K with Kumo's chats",
    date: "2026-12-22",
    proto: "/proto/cmdk",
    live: { href: "/", label: "Press ⌘K" },
    problem: "⌘K searched the site; Kumo answered in the notch. Neither kept a conversation.",
    kept: {
      name: "Unfold",
      detail:
        "⌘K opens as it always has. Asking Kumo, or opening a saved chat, slides a chat card out from behind it. Chats stay in this browser only. Replies arrive word by word out of a light blur.",
    },
    rejected: [
      { name: "One box", why: "One field, Tab asks Kumo: borrowing Tab surprises keyboard users." },
      { name: "Tabs", why: "Search and Chats: asking took an extra step." },
      { name: "Split", why: "Always two panes: twice as wide for people who only search." },
      { name: "Preview", why: "The busiest; it made ⌘K a browser." },
      { name: "Chat first", why: "Search a step away, and search is what ⌘K is for." },
    ],
    lesson: "Search still wins Enter, unless what you typed reads like a question. Then “Ask Kumo” comes first.",
    shot: "/prototypes/cmdk-chats.webp",
  },
  {
    slug: "dock-lens",
    title: "The dock's hover",
    date: "2026-12-22",
    proto: "/proto/dock",
    live: { href: "/", label: "The dock" },
    problem: "The dock at the bottom of every page didn't respond to the pointer the way a Mac's dock does.",
    kept: {
      name: "Lens",
      detail: "A glass bubble slides to the icon under the pointer and magnifies it 1.5×, leaning up to 10px toward the pointer. Nothing else moves. Mouse only.",
    },
    rejected: [
      { name: "Magnify", why: "Icons swell and push their neighbours apart, as on macOS. The target slips away." },
      { name: "Tiles", why: "Coloured app icons that grow and jump: seven colours next to the work." },
    ],
    lesson: "When the magnified icons push each other, the one you're aiming at moves away from the pointer. A lens over a row that holds still doesn't.",
  },
  {
    slug: "kumo",
    title: "Kumo, an assistant in the notch",
    date: "2026-12-22",
    proto: "/proto/siri",
    live: { href: "/", label: "The notch" },
    problem: "The notch said “Open to work” and opened into three links. A Siri-like assistant could answer what visitors actually want to know.",
    kept: {
      name: "Guide, and Kumo for a logo",
      detail:
        "The notch listens, thinks for 1–2 seconds and says one line; the page does the rest, scrolling to the section that answers and dimming the others. Every answer is written by hand. The logo is the cat from Awan's avatar, lit from inside.",
    },
    rejected: [
      { name: "Orb", why: "A drop leaves the notch, as in iOS: and its logo looked like Siri's own." },
      { name: "Notch", why: "Answers in place, with cards: the notch grew instead of the page answering." },
      { name: "Thread", why: "A scrolling chat: too much for a portfolio's questions." },
    ],
    lesson: "Let the page answer: the notch stays small, and the content does the talking.",
    shot: "/prototypes/kumo.webp",
  },
  {
    slug: "email-sentence",
    title: "No raw email in the header",
    date: "2026-12-22",
    proto: "/proto/email",
    live: { href: "/", label: "Home" },
    problem: "A bare Gmail address sat under the press cards, underlined, looking like a form field.",
    kept: {
      name: "Sentence",
      detail: "“Say hello by email, or book a call.” in the intro's own type. “by email” opens a sheet with the address, copy, LinkedIn, GitHub, the résumé and a contact card.",
    },
    rejected: [
      { name: "Buttons", why: "“Say hello” and “Copy email”: two buttons competing with the press cards." },
      { name: "Contacts row", why: "An iOS-style “Get in touch” row: a second card under the press cards." },
    ],
    lesson: "One sentence with two links said everything the address did, in the intro's own voice.",
  },
  {
    slug: "open-to-work",
    title: "“Open to work” as a notch",
    date: "2026-12-22",
    proto: "/proto/open-to-work",
    versions: 16,
    live: { href: "/", label: "Every page" },
    problem: "A Status row said I was available, and led nowhere.",
    kept: {
      name: "Notch, with Depth",
      detail:
        "A black notch at the top of every page, “Open to work” and a green dot, opening into Book a call, Résumé and Email on one spring (420ms, bounce 0.3). The content sharpens from a blur as it lands, and the page behind blurs while it's open.",
    },
    rejected: [
      { name: "Settings, Headline, Switch", why: "What it is: more rows, louder than the name, or one answer always hidden." },
      { name: "Docks, Shrinks, Live", why: "How it stays on top: each lost “Open to work” somewhere down the page." },
      { name: "Pill, Call, Split, Glass", why: "Its design: a floating card, icon-only buttons, a second bubble, a translucent menu." },
      { name: "Focus, Melt", why: "The blur: only the content, or the notch's own edge softening too." },
    ],
    lesson: "The page's blur fades in at a fixed 12px instead of animating its radius: it looks the same and costs only a fade.",
    shot: "/prototypes/open-to-work.webp",
  },
  {
    slug: "book-call",
    title: "Booking a call in one sentence",
    date: "2026-12-21",
    proto: "/proto/book",
    versions: 8,
    live: { href: "/#book-heading", label: "Home" },
    problem: "The page ended with an email link. No call ever got scheduled from it.",
    kept: {
      name: "Sentence, with a wheel for touch and a menu for a mouse",
      detail:
        "“Let's talk about an iOS app for 30 minutes tomorrow at 10:00.” The blue words are the controls: a menu under a mouse, a wheel under a finger. A changed word rolls the way it moved, and the line glides to its new breaks.",
    },
    rejected: [
      { name: "Calendar", why: "A month and that day's times: about 1,100px tall on phones." },
      { name: "Week, Letter", why: "Few choices and one length, or just the address." },
      { name: "Scrub, Tray", why: "Drag the word (the options are invisible), or a tray that pushes the buttons down." },
      { name: "Wrap, Fixed lines", why: "How it re-wraps: words gone for a moment, or four lines on a phone." },
    ],
    lesson: "Animating a word's real width broke the line halfway and made the rest jump 518px in one frame. Laying out the new lines at once and sliding every word to its place fixed it.",
  },
  {
    slug: "previously-at",
    title: "Previously at",
    date: "2026-12-21",
    proto: "/proto/places",
    versions: 9,
    live: { href: "/#places-heading", label: "Home" },
    later: "This took two rounds. On Dec 21 the timeline became Peel: logo cards with a real folded corner that peeled off the role, on a pastel measured from each logo. On Dec 22 the cards became folders, the versions here.",
    problem: "Home's experience timeline showed every detail and was about three times as tall as it needed to be.",
    kept: {
      name: "Folders",
      detail: "A macOS folder per place, in the company's hue, with its logo on the front. Open one and the role rises out of it on a sheet, however long it is.",
    },
    rejected: [
      { name: "Wallet", why: "Passes: tall, and one role at a time." },
      { name: "List", why: "A Settings-style list: clear, but plain." },
      { name: "Icons", why: "Home-screen icons: names cut off on phones, roles hidden behind a tap." },
      { name: "Peel", why: "Shipped on Dec 21 and replaced the next day, when the section moved to an Apple style." },
      { name: "Timeline, Cards, Index, Line", why: "Every detail at three times the height; where without what; logos without names; names without roles." },
    ],
    lesson: "Clip the sheet at the folder's bottom edge, not its box, and the role can rise above the front however long it is.",
  },
  {
    slug: "testimonials",
    title: "What they say",
    date: "2026-12-21",
    proto: "/proto/testimonials",
    live: { href: "/#testimonials-heading", label: "Home" },
    problem: "Two stacked 24px quotes with blue highlighter pills: the boxes fought the type, and the section took a lot of height.",
    kept: {
      name: "Tonal",
      detail: "The key phrase in full ink, the rest of the quote dimmed to 41%: emphasis without boxes. Two columns, the authors aligned along one line.",
    },
    rejected: [
      { name: "Current", why: "The highlighter pills dominated the prose." },
      { name: "Plaque", why: "Frosted cards: more chrome beside the folders and passes." },
      { name: "Spotlight", why: "One quote on stage: the second hid behind a swipe." },
    ],
    lesson: "Dimming everything but the key phrase does the highlighting, without a single box.",
    shot: "/prototypes/testimonials.webp",
  },
  {
    slug: "context-aware-hover",
    title: "Context-aware hover, for a post",
    date: "2026-12-21",
    proto: "/context-aware-hover",
    live: { href: "/context-aware-hover", label: "The demo" },
    problem: "A LinkedIn post about reveals that start where the cursor came in needed a demo where the difference couldn't be missed.",
    kept: {
      name: "Trace",
      detail: "One cursor drives two panels. The working is drawn on top: the cursor's path, where it came in, and the gap between that and where the plain reveal starts, as a live number in px.",
    },
    rejected: [
      { name: "Twin", why: "The bare covers: at full speed the difference was easy to miss." },
      { name: "Set", why: "A button, a menu and a cover: three small demos split the attention." },
      { name: "Wall", why: "A grid that keeps the cursor's path: striking, but not a real interface." },
    ],
    lesson: "When the difference is subtle, draw the working: the path and the gap make it obvious at full speed.",
    shot: "/prototypes/context-aware-hover.webp",
  },
  {
    slug: "selected-work",
    title: "Selected work as covers",
    date: "2026-12-21",
    proto: "/proto/work",
    versions: 7,
    live: { href: "/#work-heading", label: "Home" },
    problem: "Selected work was a list of 80px thumbnails with long titles, cut off on phones.",
    kept: {
      name: "Covers, with the Bloom reveal",
      detail:
        "A 16:9 cover per project, its real logo on its own ground. Pointing at one dissolves it into a screenshot: a dithered disc growing from where the pointer came in. On phones it opens as the card crosses the middle of the screen.",
    },
    rejected: [
      { name: "List, Tiles", why: "Tiny images, or four app icons reading as an app list." },
      { name: "Sweep", why: "Always from the bottom left, whatever the pointer did." },
      { name: "Lens, Resolve, Tuck", why: "A spotlight that never showed the whole screenshot, big blocks that sharpen, or a cover shrinking into a corner." },
    ],
    lesson: "A reveal that starts where the pointer came in reads as a reaction; one that always starts in the same corner reads as an animation.",
  },
  {
    slug: "footer-pocket",
    title: "Footer, press pocket and favicon",
    date: "2026-12-21",
    proto: "/proto/footer",
    live: { href: "/", label: "Home" },
    problem: "The footer was a plain row of links, the press was two glowing cards, and the favicon was a cat's face.",
    kept: {
      name: "Folder, Pocket and Cloud",
      detail:
        "A blue folder at the end of every page, project photos standing in it that lift when you point at them. The press clippings tucked in a small folder that opens on hover or tap. A white cloud for the favicon: Awan is Indonesian for cloud.",
    },
    rejected: [
      { name: "Drawer", why: "Four stacked folders: one section at a time." },
      { name: "Pocket as the footer", why: "Too few links. Kept for the press instead." },
      { name: "The cat, a fin, a folder", why: "For the favicon: the cat's face blurs at 16px; the fin's black tile vanishes in dark tab bars." },
    ],
    lesson: "At 16px a face blurs and a shape survives.",
    shot: "/prototypes/footer-pocket.webp",
  },
  {
    slug: "home-intro",
    title: "The intro, with marks",
    date: "2026-12-21",
    proto: "/proto/intro",
    live: { href: "/", label: "Home" },
    problem: "The intro needed to say Awan designs and ships with AI tools, in React and SwiftUI, without becoming a list.",
    kept: {
      name: "Marks",
      detail: "One sentence, 17px: the four tool names in full ink, each with its logo on a small rounded tile centred on the capitals.",
    },
    rejected: [
      { name: "Plain", why: "The same words without logos: the tools were easy to skim past." },
      { name: "Lede", why: "A big opening line with the tools in small text: took the most room." },
      { name: "Proof", why: "Every claim a link, with a photo on hover: five links in one paragraph." },
    ],
    lesson: "A logo beside a name makes it findable at a glance without making the sentence a list.",
  },
  {
    slug: "kaleidoscope",
    title: "A memory lane",
    date: "2026-12-20",
    proto: "/proto/kaleidoscope",
    versions: 11,
    live: { href: "/kaleidoscope", label: "Kaleidoscope" },
    problem: "A page for every year from 2026 back to 2021: a big year, a title and its photos.",
    kept: {
      name: "Scrapbook, with Glass cards",
      detail:
        "Each year a huge faint numeral, then photos in a loose grid, each tilted a fixed amount. Each card is a cover with a frosted caption, and more photos of the same project fan out behind it on hover.",
    },
    rejected: [
      { name: "Kaleidoscope", why: "Twelve mirrored wedges turning with scroll: striking once, unreadable photos." },
      { name: "Editorial, Filmstrip", why: "One photo per memory with a sticky year bar, or a sideways strip awkward on phones." },
      { name: "Polaroid, Taped, Datestamp", why: "Cards: square crops cut wide screenshots, uneven heights, or a heavy dark frame." },
    ],
    lesson: "Below lg, main is a scroll container, so anything sticky inside it doesn't stick. Plan for that before choosing a sticky layout.",
    shot: "/prototypes/kaleidoscope.webp",
  },
];

const EARLIER: Prototype[] = [
  {
    slug: "art-card",
    title: "Art demos in a phone-sized card",
    date: "2026-12-13",
    proto: "/proto/art-card",
    live: { href: "/art", label: "Art" },
    problem:
      "Each card on /art plays a live demo in a 16:9 frame. On a 390px phone that frame is 262×147, and 8 of the 16 demos were cut off.",
    kept: {
      name: "Tall",
      detail:
        "Below 640px the frame turns portrait (height 1.15× width) and the cards widen into the page padding: 310×357 on a 390px phone. Demos wider than a phone are laid out at their own width and scaled to fit. Desktop is unchanged.",
    },
    rejected: [
      {
        name: "Thumbnail",
        why: "Every demo at its desktop size, scaled to about half. A tidy list, but the text inside came out 6–7px, so the demos read as pictures instead of things to play with.",
      },
      { name: "Current", why: "Kept as the baseline. It clipped half the demos." },
    ],
    lesson:
      "getBoundingClientRect returns the size after CSS transforms. Demos that measure their own height came out too short once scaled, so they now measure layout size instead.",
    post: {
      format: "Story",
      text: `Last week I opened my portfolio on my phone and half my animation demos were cut off.

8 of 16. The frame was built for desktop. On a phone it was 147px tall.

I built three versions and flipped between them on the real demos. The one that shrank everything to fit looked tidy, but the text inside came out 6–7px. Nobody can play with that.

The one I kept: a taller frame on phones, and only the widest demos shrink. Nothing is cut off now, and desktop didn't change.

Check the small screen first.

Breakdown: ${SITE}/prototypes#art-card`,
    },
  },
  {
    slug: "art-stage",
    title: "The demo stage on phones",
    date: "2026-12-13",
    proto: "/proto/art-stage",
    live: { href: "/art/nav-searchbar", label: "Nav search bar demo" },
    problem:
      "Each art piece has its own page with a wide stage. On a phone the stage was 128–158px tall, so Dynamic Island lost its controls, the multi-step card its button and the trash bin its rows.",
    kept: {
      name: "Tall, with scale-down for wide pieces",
      detail:
        "Portrait stage below 640px that widens into the page padding (326px instead of 278px). A piece wider than a phone declares its width and is scaled to fit: the search bar at 0.70× on a 390px phone, 0.54× at 320px.",
    },
    rejected: [
      {
        name: "Scaled for everything",
        why: "Shrinking every desktop composition left text and tap targets at half size. Kept only for the pieces that can't fit otherwise.",
      },
      {
        name: "Fit",
        why: "A stage that grows with its content. It never grew on any of the 16 pieces, so it was the same as Tall.",
      },
    ],
    lesson:
      "A textarea in a CSS module stayed at 14px and made iOS zoom in: Tailwind v4 utilities live in a cascade layer, and unlayered CSS beats any layer.",
    post: {
      format: "TIL",
      text: `TIL: in Tailwind v4, a plain CSS module beats your utility classes.

I added text-base to a textarea so iOS wouldn't zoom in when you tap it. It still zoomed.

Tailwind v4 puts utilities in a cascade layer (@layer utilities). Unlayered CSS, like a CSS module, wins over every layer, whatever the specificity. My module's 14px won.

Fix: set the 16px in the module itself, and go back to 14px from the tablet breakpoint up.

Found while prototyping my art pages for phones: ${SITE}/prototypes#art-stage`,
    },
  },
  {
    slug: "dither-loading",
    title: "Dithered loading",
    date: "2026-12-10",
    proto: "/proto/dither-load",
    versions: 8,
    live: { href: "/projects", label: "Projects" },
    problem:
      "Loading states were grey pulses. I wanted skeletons and reveals that feel like one scanner passing over the page.",
    kept: {
      name: "Straight wipe + Decode",
      detail:
        "Skeletons are ordered dither (8×8 Bayer, 4px cells). Images reveal under a dithered edge driven by a spring (0.6s, bounce 0.15). Text decodes word by word in reading order, capped at about 1.4s. One shared animation loop drives every surface and pauses off-screen.",
    },
    rejected: [
      { name: "Curtain", why: "Per-column springs. The most liquid, but slow and busy across a list." },
      { name: "Iris", why: "A radial reveal from the centre lost the scanner feel that ties skeleton to reveal." },
      { name: "Bars", why: "Text skeleton bars whose widths didn't match the real text." },
      { name: "Silhouette", why: "Read as solid blocks." },
      { name: "Words", why: "The busiest at rest. Decode reuses its shapes but earns them with motion." },
      { name: "Press", why: "Revealing the whole page at once made the fastest content wait for the slowest image." },
    ],
    lesson:
      "Text only decodes if a skeleton was on screen in the last 400ms. Content that arrives with the HTML never performs for you.",
    post: {
      format: "Carousel",
      text: `Slide 1: Grey loading skeletons are boring. I replaced mine with dithering.

Slide 2: The pattern is an 8×8 Bayer matrix in 4px cells, the trick old printers used for shading.

Slide 3: Images reveal under a dithered edge on a spring (0.6s, bounce 0.15).

Slide 4: Text decodes word by word, in reading order, never longer than about 1.4s.

Slide 5: The rule: text only animates if you actually waited. Content that's already there never performs.

Slide 6: I tried 8 versions. Curtain was the most liquid and the slowest. Cut.

Breakdown: ${SITE}/prototypes#dither-loading`,
    },
  },
  {
    slug: "agent-skills",
    title: "Agent skills page",
    date: "2026-12-09",
    proto: "/proto/agent-skills",
    live: { href: "/agent-skills", label: "Agent skills" },
    problem:
      "A page for the public agent skills I use: name, source repo, a note, an install command and the posts that led me to them.",
    kept: {
      name: "Directory",
      detail:
        "Rows grouped by type with the site's shared filter bar and search. One page-wide Command / AI prompt switch for the install box, remembered between visits. Posts fold under \"Found via\" on the skill they led to.",
    },
    rejected: [
      {
        name: "Feed",
        why: "A monthly timeline told the story, but had no filter or search, and full posts made it slow to scan.",
      },
      {
        name: "Split",
        why: "Posts in their own grid were cut off from the skills they introduced, and meant two sections to maintain.",
      },
    ],
    lesson: "A list people come back to needs search more than it needs a story.",
    post: {
      format: "Question",
      text: `Directory or feed?

I built a page for the AI agent skills I use, three ways:
• a directory with filters and search
• a feed, month by month, with the posts that led me to each skill
• a split: skills on one side, posts in a grid

The feed told the best story. The directory won anyway: people come back to look something up, and a feed has no search.

Which would you scan?

Breakdown: ${SITE}/prototypes#agent-skills`,
    },
  },
  {
    slug: "ui-sdk-features",
    title: "Six features on a beta UI library",
    date: "2026-12-09",
    proto: "/proto/ui-sdk",
    versions: 18,
    live: { href: "/projects", label: "Projects filter" },
    problem:
      "I tried a beta UI library on six real features at once: command palette, image lightbox, projects filter, 404 page, contact sheet and experience timeline. Three versions each.",
    kept: {
      name: "Spotlight, Theater, Segmented, Suggest, Sheet, Parity",
      detail:
        "A centred ⌘K palette with plain \"contains\" matching. A full-screen black lightbox. A segmented filter with live counts. A 404 that suggests the closest page. A contact bottom sheet. The same timeline rebuilt with list semantics and arrow keys.",
    },
    rejected: [
      { name: "Fuzzy matching", why: "Highlighting scattered letters (\"Ga·m·e You C·a·n ·P·lay\") looked like a bug." },
      { name: "Preview palette", why: "Too wide, and its preview pane is hidden on phones." },
      { name: "Facets filter", why: "Needs clean data first: \"Unity 6 (URP)\" and \"Unity\" counted as two tools." },
      { name: "Search 404", why: "A search box pre-filled from the bad URL is more work for the visitor." },
      { name: "Filmstrip and Sheet lightboxes", why: "The heaviest UI, and too short an image area on desktop." },
      { name: "Ledger timeline", why: "Dense rows hid the description that carries the story." },
    ],
    lesson: "Sometimes the UI decision is really a data cleanup.",
    post: {
      format: "Listicle",
      text: `I built 6 features, 3 ways each, with a beta UI library. 18 versions, 6 kept. Three things I learned:

1. Fuzzy search that highlights scattered letters looks like a bug. Plain "contains" matching won.

2. My filter-chip design failed because my data was messy ("Unity 6 (URP)" vs "Unity"), not because of the UI.

3. A 404 that suggests the closest page beats a plain "Page not found". It ranks by edit distance on the broken URL.

Breakdown: ${SITE}/prototypes#ui-sdk-features`,
    },
  },
  {
    slug: "typeface",
    title: "Dropping the web font",
    date: "2026-12-09",
    proto: "/proto/sf-pro",
    live: { href: "/", label: "Home" },
    problem: "The site loaded Inter as a web font. I wanted SF Pro on Apple devices without the download.",
    kept: {
      name: "System font stack",
      detail:
        "Apple devices render SF Pro, Windows gets Segoe UI and Android gets Roboto. No font download and no text reflow when a font swaps in on a slow connection.",
    },
    rejected: [
      { name: "Inter", why: "Looked identical everywhere, but cost 48 KB and a re-wrap when it swapped in." },
      { name: "SF Rounded headings", why: "Safari only, so most visitors would have seen plain SF Pro anyway." },
    ],
    lesson: "SF Pro can't be self-hosted: Apple's licence allows it only for mockups of Apple-platform UI.",
    post: {
      format: "Poll",
      text: `I deleted my web font.

Inter → the system font: SF Pro on Apple, Segoe UI on Windows, Roboto on Android.

−48 KB, and no text reflow when the font swaps in.
The trade-off: my site no longer looks identical everywhere.

Would you do it?
A) Yes, speed wins
B) No, brand consistency
C) Depends on the site

Breakdown: ${SITE}/prototypes#typeface`,
    },
  },
  {
    slug: "project-images",
    title: "Project images, uncropped",
    date: "2026-12-08",
    proto: "/proto/project-images",
    versions: 6,
    live: { href: "/projects", label: "Projects" },
    problem:
      "Galleries cropped every image to a short band. Most of my images are 4:5 slides full of text, so the crop cut the text off.",
    kept: {
      name: "Full frame + Backdrop hero",
      detail:
        "Two columns, every image at its own aspect ratio with a real caption. The cover shows the whole image centred over a blurred copy of itself, so any shape fills the band without a crop.",
    },
    rejected: [
      { name: "Carousel", why: "Matched where the slides came from, but showed only about 1.5 slides at once." },
      { name: "Lightbox grid", why: "Compact, but slide text is unreadable until you open it." },
      { name: "Hero crop, no hero", why: "The old 176–224px band was the bug being fixed. Dropping the cover was tried too." },
    ],
    lesson: "If the image carries text, the crop is a bug, not a style.",
    post: {
      format: "Problem → fix",
      text: `My project pages were cutting the text off my own images.

The gallery cropped every image to the same short band. Most of my images are 4:5 slides full of text.

I tried a carousel (only 1.5 slides visible), a dense lightbox grid (text unreadable until opened), and full frame.

Full frame won: every image at its own shape, nothing cropped. The cover sits on a blurred copy of itself, so any aspect ratio fills the band.

Breakdown: ${SITE}/prototypes#project-images`,
    },
  },
  {
    slug: "ascii-sharks",
    title: "ASCII shark background",
    date: "2026-12-08",
    proto: "/proto/ascii-sharks",
    versions: 5,
    live: { href: "/", label: "Home" },
    problem: "An ambient ASCII ocean behind the site, using an open-source shark simulation.",
    kept: {
      name: "Ambient, smooth",
      detail:
        "Full viewport behind the content at 14% opacity, blended so only the glyphs tint the page. A simulation step on every display frame so it stays smooth on 120 Hz screens. No reaction to the pointer, and an off switch in the dock.",
    },
    rejected: [
      { name: "Tide", why: "A band at the bottom kept the reading area clean, but the sharks only showed at the edge." },
      { name: "Reactive", why: "Fish fled the cursor and clicks splashed. Every click on a link splashed too." },
      { name: "Brisk", why: "Faster, but the same fixed 60 Hz step still looked stepped on 120 Hz screens." },
    ],
    lesson: "A background shouldn't answer every click. The loud version is fun to build; restraint is what ships.",
    post: {
      format: "Hot take",
      text: `The best effect I built this month never shipped.

ASCII sharks swim behind my portfolio. In one version the fish fled your cursor and every click made a splash.

Including every click on a link.

Fun to build. Wrong to ship. The kept version just swims, at 14% opacity, with an off switch.

Breakdown: ${SITE}/prototypes#ascii-sharks`,
    },
  },
  {
    slug: "card-echo",
    title: "NFC card tap animation",
    date: "2026-12-08",
    proto: "/proto/card-wave",
    live: { href: "/card", label: "Contact card" },
    problem:
      "The card page needed an animation for when it opens and when a contact is saved. The reference was a screen recording of dotted colour bands flooding in from a card's edges.",
    kept: {
      name: "Dissolve",
      detail:
        "A dotted spectrum ring spreads from the contactless mark and the card face dissolves into dots around it, over 1.3s. Save contact runs it again into a \"Contact Saved!\" face with a check that draws itself.",
    },
    rejected: [
      { name: "Edge flood", why: "The literal look of the reference. The loudest, and it covered the name for half a second." },
      { name: "Border lap", why: "Too quiet to notice on a phone." },
      { name: "Wipe", why: "A hard edge under the ring. Old and new text overlapped mid-wipe." },
      { name: "Checklist", why: "Rows ticking as the ring passed. Too much text for a card." },
    ],
    lesson: "Copy the feeling of a reference, not its look.",
    post: {
      format: "Behind the scenes",
      text: `5 ways to animate one NFC tap.

The reference: a recording of dotted colour bands flooding in from a card's edges.

1. Edge flood: colour pours in from the edges. Loudest, and it hid my name for half a second.
2. Border lap: a light runs around the edge. Too quiet on a phone.
3. Wipe: a hard edge. Old and new text overlapped.
4. Checklist: rows tick as a ring passes. Too much text.
5. Dissolve: a dotted ring spreads from the contactless mark and the face dissolves into dots. Kept.

Breakdown: ${SITE}/prototypes#card-echo`,
    },
  },
  {
    slug: "card-mark",
    title: "A corner mark for a second card",
    date: "2026-12-08",
    proto: "/proto/card-mark",
    versions: 9,
    live: { href: "/card", label: "Contact card" },
    problem:
      "My card carries a Swift bird in the corner. A second card, for a web developer friend, needed its own mark, or none.",
    kept: {
      name: "No mark",
      detail:
        "A plain white front: contactless mark, name, title, portrait. The Swift bird stays on my card, where it fits an iOS track.",
    },
    rejected: [
      { name: "Drawn marks", why: "A sitting cat, </> traced as a constellation, bold </> brackets." },
      { name: "Lucide icons", why: "Cat, PawPrint, CodeXml, Sparkles, Telescope: the SF Symbols look, with a web licence." },
      { name: "SF Symbols", why: "Ruled out first: their licence limits them to apps on Apple platforms." },
    ],
    lesson: "The Swift bird fits an iOS track. On a web developer's card it would misstate the work, so a mark has to be true before it can be pretty.",
    post: {
      format: "TIL",
      text: `TIL: you can't put SF Symbols on a website or a printed card.

Apple's licence limits them to apps on Apple platforms.

I found out while designing a second NFC card. I prototyped 8 corner marks (a cat, a </> constellation, icon-library picks) and shipped the card with none.

Sometimes the right mark is no mark.

Breakdown: ${SITE}/prototypes#card-mark`,
    },
  },
  {
    slug: "nfc-card",
    title: "NFC contact card",
    date: "2026-11-23",
    proto: "/proto/nfc-card",
    live: { href: "/card", label: "Contact card" },
    later: "Engraved was replaced by a white card on Dec 8, 2026; that card is the Editorial variant here.",
    problem: "A web page my NFC card opens: the card itself, flippable, with a way to save my contact.",
    kept: {
      name: "Engraved",
      detail:
        "Matte black with grain and a soft sheen, the real ID-1 card corner radius, one small colour circle as the only hue. The contactless mark sends light through its arcs on a 2.8s loop. Turning the card is a spring you can tap or throw.",
    },
    rejected: [
      { name: "Sky", why: "Full-bleed sky blue with a large Kumo circle. Not professional enough." },
      { name: "Letterpress", why: "Grey stock, Caslon, centred." },
      { name: "Grid", why: "White, large type." },
    ],
    lesson: "The turn commits past 25% of the card's width or 500 px/s, so a flick works as well as a drag.",
    post: {
      format: "Story",
      text: `I designed my business card in code before I printed it.

Tap my NFC card and it opens a web page with the card on it: matte black, grain, a sheen, the real card corner radius. You can flip it with a tap or throw it.

I built four versions first: full sky blue, letterpress, a big-type grid, and engraved black. Sky blue was the most fun and the least professional. Black won.

Breakdown: ${SITE}/prototypes#nfc-card`,
    },
  },
];

export const PROTOTYPES: Prototype[] = [...LATER, ...EARLIER];
