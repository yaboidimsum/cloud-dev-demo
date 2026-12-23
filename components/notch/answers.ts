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
  /** Which topic answered. */
  topic?: Id;
};
type Topic = Reply & { label: string; question: string; match: RegExp };

export type Id =
  | "hello" | "thanks" | "help" | "you" | "hire" | "rate" | "time" | "book" | "resume" | "contact"
  | "testimonials" | "education" | "years" | "role" | "press" | "games" | "places" | "site"
  | "writing" | "craft" | "tools" | "work" | "about";

/** In the order they're tried: the first match wins, so the narrow ones come before the broad ones. */
export const TOPICS: Record<Id, Topic> = {
  // A greeting or a thank-you on its own. With a question after it, the question is what's answered.
  hello: {
    label: "Hello",
    question: "Hi!",
    match: /^\W*(hi+|hello|hey+|hiya|yo|howdy|halo|hai|good (morning|afternoon|evening)|selamat (pagi|siang|sore|malam))\b(\W+(there|kumo|awan|all|everyone))?\W*$/i,
    say: "Hi, I’m Kumo. Ask me anything about Awan’s work, or pick a question below.",
    next: ["work", "hire", "places"],
  },
  thanks: {
    label: "Thanks",
    question: "Thanks!",
    match: /^\W*(thanks?( you| a lot| so much)?|thank u|thx|ty|cheers|makasih|terima kasih|bye+|goodbye|see (ya|you)|ok(ay)?|cool|nice|great|got it)\b[^?]{0,12}$/i,
    say: "Anytime. Come back whenever.",
    next: ["book", "contact"],
  },
  help: {
    label: "What can you do?",
    question: "What can you do?",
    match: /^\W*(help|menu|options|\?+)\W*$|\bwhat can (you|i) (do|ask)\b|\bwhat (do|can) you (know|answer)\b|\bwhat should i ask\b|\bhow (do i|to) use (this|you)\b/i,
    say: "I know Awan’s work, games, past roles and education, and how to get in touch. On any page, I can also find things on it.",
    next: ["work", "hire", "contact"],
  },
  you: {
    label: "Are you real?",
    question: "Are you a real AI?",
    match:
      /\b(are you (an? )?(real|human|person|bot|robot|ai|claude|chatgpt|gpt|siri|cat|scripted|llm|kumo)|who are you|what are you|is (this|it|kumo) (an? )?(ai|bot|real|chatgpt|gpt|claude|llm|scripted|human)|real ai|kumo|siri|(this|the) notch|how do you work)\b/i,
    say: "No. I’m Kumo, a cat with a set of answers Awan wrote. The real Awan replies by email.",
    card: "contact",
    next: ["work", "games"],
  },
  resume: {
    label: "Résumé",
    question: "Can I see a résumé?",
    match: /\b(r[eé]sum[eé]|cv|curriculum vitae)(?![a-z])/i,
    say: "Here’s the latest one.",
    card: "resume",
    next: ["places", "book"],
  },
  hire: {
    label: "Open to work?",
    question: "Is Awan open to work?",
    match:
      /\b(hir(e|ing)|open to (work|new|offers|opportunit|remote|freelance|roles|relocat)|(you|you're|awan|he) (available|free)|availability|freelance|jobs?|(new|next|open|full.?time|remote) roles?|contract|full.?time|part.?time|remote(ly)?|relocat(e|ion|ing)|intern(ship)?|recruit(er|ing)?|position|vacanc(y|ies)|opportunit(y|ies)|looking for (a |new )?(work|job|role)|interested|when can (you|awan|he) start|start date|notice period|work with (you|awan)|cari kerja|lowongan|loker)/i,
    say: "Yes, to new roles and freelance work, remote included. Awan is in Jakarta (GMT+7). A short call is the quickest way to start.",
    section: "book-heading",
    next: ["work", "resume"],
  },
  rate: {
    label: "Rates",
    question: "What does Awan charge?",
    match: /\b(salary|compensation|hourly|day rate|your (rates?|fees?|pric(e|es|ing))|(awan'?s|his) (rates?|fees?)|how much (do|does|would|will) (you|awan|he) (charge|cost|ask)|what (do|does) (you|awan|he) charge|expected (pay|salary))\b|^\W*(rates?|pricing|price)\W*$/i,
    say: "That depends on the work. A short call is the quickest way to scope it.",
    section: "book-heading",
    next: ["book", "hire"],
  },
  time: {
    label: "Awan’s time",
    question: "What time is it in Jakarta?",
    match: /\b(time ?zone|gmt|utc|what time|time (is it|there)|clock|awake|jam berapa)\b/i,
    say: "In Jakarta it’s",
    card: "time",
    next: ["book", "contact"],
  },
  book: {
    label: "Book a call",
    question: "Can I book a call?",
    match: /\b(book|call|meet(ing)?|schedule|calendar|talk|chat|interview|zoom|google meet|ngobrol)\b/i,
    say: "Sure. Pick a topic, a length and a time, and you’ll get a calendar invite.",
    section: "book-heading",
    next: ["time", "hire"],
  },
  contact: {
    label: "Contact",
    question: "How do I reach Awan?",
    match: /\b(contact|reach|e-?mail|linkedin|github|instagram|twitter|socials?|dm|phone number|get in touch|kontak|hubungi|(your|awan'?s|his) (phone|number|whatsapp|telegram|wa))\b|^\W*(phone|whatsapp|telegram|wa)\W*$/i,
    say: "Email works best. LinkedIn is fine too.",
    card: "contact",
    next: ["book", "time"],
  },
  testimonials: {
    label: "What others say",
    question: "What do people say about Awan?",
    match: /\b(testimonials?|reviews?|references?|recommend(ation|ations|s)?|endorse|what (do )?(people|others|colleagues|clients|they) (say|think))\b/i,
    say: "That Awan sees possibilities others wouldn’t have thought of. Two people said it on LinkedIn, in their own words.",
    section: "testimonials-heading",
    next: ["work", "places"],
  },
  education: {
    label: "Education",
    question: "Where did Awan study?",
    match: /\b((you|awan|he) stud(y|ied)|stud(y|ied) (at|in)|degree|universit(y|ies)|college|school|educat(ion|ed)|gpa|graduat(e|ed|ion)|bachelor'?s?|major(ed)?|kuliah|certificat(e|es|ion|ions))\b/i,
    say: "Computer Science at ITS, in software engineering, cum laude with a 3.73 GPA. Then the Apple Developer Academy, as one of 100 scholars.",
    section: "education-heading",
    next: ["places", "work"],
  },
  years: {
    label: "Experience",
    question: "How long has Awan been doing this?",
    match: /\b(how (many years|long have you|long has (awan|he))|years of experience|how experienced|seniority|junior|senior)\b/i,
    say: "About three years of designing and shipping, for iPhone and the web. Most recently at the Apple Developer Academy.",
    section: "places-heading",
    next: ["places", "work"],
  },
  role: {
    label: "Designer or developer?",
    question: "Is Awan a designer or a developer?",
    match:
      /\b((designer|developer|engineer|coder)\b.*\bor\b|(do|does) (you|awan|he) (do )?((ui|ux|product|interface|visual|web) )?design|(ui|ux|product|interface|visual) design(er)?|job title|what (do|does) (you|awan|he) do|what kind of (engineer|designer|developer)|design engineer(ing)?)\b/i,
    say: "A design engineer: Awan designs the interface, then builds and ships it.",
    section: "top",
    next: ["work", "tools"],
  },
  press: {
    label: "Press",
    question: "Has Awan been in the news?",
    match: /\b(press|news|media coverage|in the media|articles?|detik(inet)?|tempo)\b/i,
    say: "Yes. detikINET and Tempo both wrote about SpaceSheep, a game you play with your head.",
    section: "top",
    next: ["games", "work"],
  },
  games: {
    label: "Games",
    question: "Which games has Awan made?",
    match: /\b(games?|gaming|play|jams?|itch|unity|awards?|won|win|prize|spacesheep|forest patrol)\b/i,
    say: "Four so far. Forest Patrol won its jam, and SpaceSheep is on the App Store.",
    section: "games-heading",
    next: ["press", "work"],
  },
  places: {
    label: "Worked at",
    question: "Where has Awan worked?",
    match:
      /\b(work(ed|s|ing)? (at|for)|where (have|has|did|do) (you|awan|he) (work|worked|been)|where .*\bwork(ed)?\b|(your|awan'?s|his|work|professional) experience|^\W*experience\W*$|compan(y|ies)|employers?|previous(ly)?|career|background|academy|apple|avalon|engramind|astra|bangkit|software house)\b/i,
    say: "Most recently at the Apple Developer Academy, building iOS apps. Before that, Avalon AI and Astra Insurance.",
    section: "places-heading",
    next: ["work", "resume"],
  },
  site: {
    label: "This site",
    question: "How was this site built?",
    match: /\b((this|the|your) (site|website|portfolio)|built this|build this|made this)\b/i,
    say: "Next.js and React, styled with Tailwind and animated with framer-motion. Every answer I give is one Awan wrote.",
    next: ["tools", "work"],
  },
  writing: {
    label: "Writing",
    question: "Does Awan write?",
    match: /\b(blogs?|writ(e|es|ing|ten)|posts?|essays?|retrospectives?)\b/i,
    say: "A look back at each year, every year since 2021. They’re under Writing.",
    next: ["work", "about"],
  },
  craft: {
    label: "Demos",
    question: "Any small demos?",
    match: /\b(art|demos?|experiments?|playground|animations?|interactions?|micro.?interactions?|components?)\b/i,
    say: "Sixteen small interaction demos you can play with, from a hold-to-delete button to a Dynamic Island.",
    section: "craft-heading",
    next: ["work", "tools"],
  },
  tools: {
    label: "Tools",
    question: "What does Awan build with?",
    match: /$^/, // set below, from KNOWN
    say: "SwiftUI for iOS apps and React for the web, with Claude and Codex along the way.",
    section: "top",
    next: ["work", "places"],
  },
  work: {
    label: "Best work",
    question: "Show me the best work",
    match: /\b(work|projects?|portfolio|best|apps?|shipped|made|built|design(s|ed)?|show me|case stud(y|ies))\b/i,
    say: "Start with these. Hitch and Stella are iOS apps, and Axen is a website.",
    section: "work-heading",
    next: ["games", "places"],
  },
  about: {
    label: "Who is Awan?",
    question: "Who is Awan?",
    match:
      /\b(who('?s| is) (awan|dimas|he)|about (awan|you|yourself|him|dimas)|introduce|your name|(his|awan'?s) name|(you|you're|awan|he)( are| is|'s)? (based|located)|based (in|out of)|(you|awan|he) lives?|(your|awan'?s|his) location|jakarta|indonesia|where (are|is) (you|awan|he) from)\b/i,
    say: "A design engineer in Jakarta, 3 years in. Awan designs interfaces and ships them, on iPhone and on the web.",
    section: "top",
    next: ["work", "places"],
  },
};

/** What Awan uses, in the words people ask with. "Do you know X?" says yes to these. */
const KNOWN: Record<string, string> = {
  swiftui: "SwiftUI", swift: "Swift", react: "React", "next.js": "Next.js", nextjs: "Next.js", next: "Next.js",
  typescript: "TypeScript", ts: "TypeScript", javascript: "JavaScript", js: "JavaScript", tailwind: "Tailwind",
  "framer-motion": "framer-motion", framer: "framer-motion", motion: "framer-motion", figma: "Figma",
  claude: "Claude", codex: "Codex", ai: "AI tools", mapkit: "MapKit", cloudkit: "CloudKit", coreml: "Core ML",
  "core ml": "Core ML", createml: "Create ML", unity: "Unity", arkit: "ARKit", python: "Python", pytorch: "PyTorch",
  go: "Go", golang: "Go", blender: "Blender", html: "HTML", css: "CSS", ios: "iOS", macos: "macOS", xcode: "Xcode",
};
/** Asked about often enough to answer honestly instead of shrugging. */
const OTHER = ["vue", "angular", "svelte", "flutter", "kotlin", "android", "java", "rust", "php", "laravel", "django", "rails", "ruby", "c#", ".net", "dart", "react native", "uikit"];
const tech = (q: string) => {
  const s = q.toLowerCase();
  const has = (w: string) => new RegExp(`(^|[^a-z0-9#.])${w.replace(/[.#+]/g, "\\$&")}(?![a-z0-9#])`).test(s);
  const other = OTHER.find(has);
  if (other) return { other };
  const k = Object.keys(KNOWN).sort((a, b) => b.length - a.length).find(has);
  return k ? { known: KNOWN[k] } : null;
};
TOPICS.tools.match = new RegExp(
  `\\b(tools?|stack|tech|frameworks?|build with|use|languages?|skills?|code|coding|know|${[...Object.keys(KNOWN).filter((k) => !["ai", "next", "ios", "macos"].includes(k)), ...OTHER].map((w) => w.replace(/[.#+]/g, "\\$&")).join("|")})(?![a-z0-9])`,
  "i",
);

export const FIRST: Id[] = ["work", "games", "places"];

const CLOSED: Reply = { say: "Not right now, but an email is always welcome.", card: "contact", next: ["work", "places"] };
const UNKNOWN: Reply = { say: "I don’t have an answer for that one. Awan does.", card: "ask", next: ["work", "book"] };

/** Two numbers that mean something to one person. Only on their own, not inside a question. */
const PRIVATE: Record<string, Reply> = {
  "4740": { say: "hi myy pwetty girlfriend <3", next: [] },
  "1212": { say: "the day i chose you", next: [] },
};

// ——— Typos ———

/** The words the topics hang on, so "porfolio" and "contcat" still find theirs. */
const VOCAB =
  "portfolio projects project resume contact email linkedin github experience education available freelance remote schedule calendar testimonials games press skills stack hiring interview timezone degree university academy apple react swiftui typescript figma design designer developer engineer salary relocate internship recruiter worked where hello thanks website";
const vocab = VOCAB.split(" ");
/** Damerau–Levenshtein distance, stopping early past `max`. */
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}
const corrected = (q: string) =>
  q.replace(/[a-zé]{4,}/gi, (w) => {
    const lower = w.toLowerCase();
    if (vocab.includes(lower)) return w;
    const max = lower.length >= 7 ? 2 : 1;
    return vocab.find((v) => distance(lower, v, max) <= max) ?? w;
  });

const find = (question: string): Id | null => {
  const all = Object.entries(TOPICS) as [Id, Topic][];
  return (all.find(([, t]) => t.question === question) ?? all.find(([, t]) => t.match.test(question)))?.[0] ?? null;
};

/** Which topic a question is about, with its typos forgiven. Null when none fits. */
export function topicOf(question: string): Id | null {
  return find(question) ?? find(corrected(question));
}

export function answer(question: string, available: boolean): Reply {
  const mine = PRIVATE[question.trim()];
  if (mine) return mine;
  const id = topicOf(question) ?? (/\b(awan|dimas)\b/i.test(question) ? "about" : null);
  if (!id) return UNKNOWN;
  if (id === "hire" && !available) return CLOSED;
  const { say, section, card, next } = TOPICS[id];
  const reply: Reply = { say, section, card, next };
  if (id === "tools") {
    const t = tech(question);
    const name = t?.other === "uikit" ? "UIKit" : t?.other && t.other[0].toUpperCase() + t.other.slice(1);
    if (name) return { ...reply, topic: id, say: `Nothing here is built with ${name}. Awan builds with SwiftUI for iOS and React for the web.` };
    if (t?.known && !/^(iOS|AI tools)$/.test(t.known)) return { ...reply, topic: id, say: `Yes, ${t.known} is part of it. Mostly SwiftUI for iOS and React for the web, with Claude and Codex along the way.` };
  }
  return { ...reply, topic: id };
}
