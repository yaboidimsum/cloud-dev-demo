// What each section's Claude says about it: true stories from building it with Awan. Keyed by the
// section's heading id; "top" is the header, "press" the press pocket, "footer" the footer.

export const SPOTS: { id: string; label: string; lines: string[] }[] = [
  {
    id: "top",
    label: "the intro",
    lines: [
      "Hi! I helped Awan build a lot of this page. Want the gossip?",
      "The notch up top went through five Dynamic Island designs before Awan said “keep always”.",
      "That little cat in the notch is Kumo. Ask it about the page you’re on, it reads along.",
    ],
  },
  {
    id: "press",
    label: "the press pocket",
    lines: [
      "The clippings live in a pocket. You can pull them out. I like pockets.",
      "Two stories about SpaceSheep, a game you play with your head. Not my head.",
    ],
  },
  {
    id: "work-heading",
    label: "selected work",
    lines: [
      "Hover a cover and it blooms from where your cursor came in. Context-aware hover, Awan wrote a whole post about it.",
      "On phones the covers reveal as you scroll instead, since there’s no cursor to follow.",
    ],
  },
  {
    id: "games-heading",
    label: "games",
    lines: ["Forest Patrol won its jam. I wasn’t on the team, I just make the website look proud of it."],
  },
  {
    id: "testimonials-heading",
    label: "what they say",
    lines: ["The brief was “keep the pull but add highlight from rows”. So the quote highlights itself as you read it."],
  },
  {
    id: "places-heading",
    label: "previously at",
    lines: [
      "These were peeling paper cards this morning. Now they’re folders.",
      "Open a folder: the sheet rises until the whole role fits above the front. Took us three tries.",
    ],
  },
  {
    id: "education-heading",
    label: "education",
    lines: [
      "Tap a pass: it turns over like the business card at /card. Same spring, stiffness 190, damping 27.",
      "Safari tried to show both sides of the pass at once. We had words. We won.",
    ],
  },
  {
    id: "activity-heading",
    label: "GitHub activity",
    lines: ["Awan asked for the dots to be blue. They are blue. Some requests are easy."],
  },
  {
    id: "book-heading",
    label: "book a call",
    lines: [
      "Change a value and the sentence glides to fit. 420 milliseconds, Awan picked the number.",
      "The menus here used to get cut off by the footer. Not anymore.",
    ],
  },
  {
    id: "footer",
    label: "the footer",
    lines: ["The footer is a folder too. Awan really likes folders. I’m starting to as well."],
  },
];

/** Things that aren't one section: said now and then while wandering. */
export const ASIDES = [
  "Those cat cursors are Kumo’s friends. Made up, by me. They take it easy in working hours.",
  "Press ⌘K: the search unfolds into a chat with Kumo. Chats stay in your browser.",
  "Hover the dock at the bottom: it magnifies like a Mac’s, 1.5×.",
];

/** About the ASCII sharks swimming behind every page (components/ascii-ocean). */
export const SHARKS = {
  /** One swims right past. */
  near: [
    "Shark. Right behind the text. Act natural.",
    "It’s only letters, I know. I still keep an eye on it.",
    "Relax, it only eats the fish. I read the code.",
    "Hi, shark. Please swim around the headings.",
  ],
  /** One just caught a fish nearby. */
  ate: [
    "It caught one. Don’t worry, the fish come back a few seconds later.",
    "Sharks only hunt once they’re hungry. That one was.",
    "Lunch. I’m glad I’m not made of fish.",
  ],
  /** Said now and then, while the sharks are on. */
  aside: [
    "The sharks behind the page are ASCII, from an open-source library. Two sharks, forty fish.",
    "Reload the page and the sharks pick up where they were. Awan asked for that.",
    "Not a fan of sharks? The fish in the dock turns them off.",
  ],
  /** Thrown, and landed right by one. */
  landed: "Landed next to a shark. Staying very still.",
};

/** Said after a hard landing. */
export const DOOR = "See the door by Awan’s name? That’s where we go on our break. Come and have a look.";
export const DIZZY = ["The room’s spinning. The room is a website.", "Again! No. Wait. Okay, again."];

export const pick = <T,>(xs: T[], not?: T) => {
  const pool = xs.length > 1 && not !== undefined ? xs.filter((x) => x !== not) : xs;
  return pool[Math.floor(Math.random() * pool.length)];
};
