// Every answer the notch can give, written by hand from what the site already says.
// There's no AI behind it, and no question leaves the page.
export type Card = "contact" | "resume" | "time" | "ask";
export type Reply = {
  say: string;
  /** The heading of the section on Home that holds the answer. "top" is the intro. */
  section?: string;
  /** Shown in the notch, when nothing on the page answers it. */
  card?: Card;
  /** What to offer next. */
  next: Id[];
};
type Topic = Reply & { label: string; question: string; match: RegExp };

type Id =
  | "you" | "press" | "games" | "hire" | "time" | "book"
  | "resume" | "places" | "tools" | "work" | "contact" | "about";

/** In the order they're tried: the first match wins, so the narrow ones come before the broad ones. */
export const TOPICS: Record<Id, Topic> = {
  you: {
    label: "Are you real?",
    question: "Are you a real AI?",
    match: /\b(are you|who are you|real|kumo|siri|chatgpt|claude|bot|robot|scripted)\b/i,
    say: "No. I’m Kumo, a cat with a set of answers Awan wrote. The real Awan replies by email.",
    card: "contact",
    next: ["work", "games"],
  },
  press: {
    label: "Press",
    question: "Has Awan been in the news?",
    match: /\b(press|news|media|article|detik|tempo|featured|spacesheep)\b/i,
    say: "Yes. detikINET and Tempo both wrote about SpaceSheep, a game you play with your head.",
    section: "top",
    next: ["games", "work"],
  },
  games: {
    label: "Games",
    question: "Which games has Awan made?",
    match: /\b(games?|play|jams?|itch|unity|awards?|won|win|prize)\b/i,
    say: "Four so far. Forest Patrol won its jam, and SpaceSheep is on the App Store.",
    section: "games-heading",
    next: ["press", "work"],
  },
  hire: {
    label: "Open to work?",
    question: "Is Awan open to work?",
    match: /\b(hir(e|ing)|open to|available|availability|freelance|job|roles?|contract|full.?time)\b/i,
    say: "Yes, to new roles and freelance work. A short call is the quickest way to start.",
    section: "book-heading",
    next: ["work", "resume"],
  },
  time: {
    label: "Awan’s time",
    question: "What time is it in Jakarta?",
    match: /\b(time ?zone|time|clock|awake|jam berapa)\b/i,
    say: "In Jakarta it’s",
    card: "time",
    next: ["book", "contact"],
  },
  book: {
    label: "Book a call",
    question: "Can I book a call?",
    match: /\b(book|call|meet(ing)?|schedule|calendar|talk|chat)\b/i,
    say: "Sure. Pick a topic, a length and a time, and you’ll get a calendar invite.",
    section: "book-heading",
    next: ["time", "hire"],
  },
  resume: {
    label: "Résumé",
    question: "Can I see a résumé?",
    match: /\b(resume|résumé|cv)\b/i,
    say: "Here’s the latest one.",
    card: "resume",
    next: ["places", "book"],
  },
  places: {
    label: "Worked at",
    question: "Where has Awan worked?",
    match:
      /\b(work(ed|s)? (at|for)|where(?!.*\b(based|live|lives|from)\b)|experience|compan(y|ies)|previous(ly)?|career|background|academy|apple)\b/i,
    say: "Most recently at the Apple Developer Academy, building iOS apps. Before that, Avalon AI and Astra Insurance.",
    section: "places-heading",
    next: ["work", "resume"],
  },
  tools: {
    label: "Tools",
    question: "What does Awan build with?",
    match: /\b(tools?|stack|tech|swift(ui)?|react|figma|build with|use|languages?|skills?|code)\b/i,
    say: "SwiftUI for iOS apps and React for the web, with Claude and Codex along the way.",
    section: "top",
    next: ["work", "places"],
  },
  work: {
    label: "Best work",
    question: "Show me the best work",
    match: /\b(work|projects?|portfolio|best|apps?|shipped|made|built|design(s|ed)?|show me)\b/i,
    say: "Start with these. Hitch and Stella are iOS apps, and Axen is a website.",
    section: "work-heading",
    next: ["games", "places"],
  },
  contact: {
    label: "Contact",
    question: "How do I reach Awan?",
    match: /\b(contact|reach|e-?mail|linkedin|github|instagram|message|hello|hi|hey)\b/i,
    say: "Email works best. LinkedIn is fine too.",
    card: "contact",
    next: ["book", "time"],
  },
  about: {
    label: "Who is Awan?",
    question: "Who is Awan?",
    match: /\b(who|about|awan|dimas|name|based|live|location|from)\b/i,
    say: "A design engineer in Jakarta, 3 years in. Awan designs interfaces and ships them, on iPhone and on the web.",
    section: "top",
    next: ["work", "places"],
  },
};

export const FIRST: Id[] = ["work", "games", "places"];

const CLOSED: Reply = { say: "Not right now, but an email is always welcome.", card: "contact", next: ["work", "places"] };
const UNKNOWN: Reply = { say: "I don’t have an answer for that one. Awan does.", card: "ask", next: ["work", "book"] };

/** Two numbers that mean something to one person. Only on their own, not inside a question. */
const PRIVATE: Record<string, Reply> = {
  "4740": { say: "hi myy pwetty girlfriend <3", next: [] },
  "1212": { say: "the day i chose you", next: [] },
};

export function answer(question: string, available: boolean): Reply {
  const mine = PRIVATE[question.trim()];
  if (mine) return mine;
  const all = Object.values(TOPICS);
  const hit = all.find((t) => t.question === question) ?? all.find((t) => t.match.test(question));
  if (hit === TOPICS.hire && !available) return CLOSED;
  return hit ?? UNKNOWN;
}
