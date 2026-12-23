// What Kumo knows about the page it's on: facts from the search index, and the page's own
// headings, paragraphs, links and dates, read when a question is asked. Still scripted: no AI,
// and no question leaves the page.
import type { IndexEntry } from "@/lib/search-index";
import { answer as homeAnswer, topicOf, TOPICS, type Card, type Id } from "./answers";

export type Kind = "home" | "project" | "art" | "post" | "list" | "page";
export type Page = { path: string; kind: Kind; name: string; title: string; entry?: IndexEntry; group?: IndexEntry["group"] };
export type LinkOut = { label: string; href: string };
export type Reply = {
  say: string;
  /** A Home section, as before. */
  section?: string;
  card?: Card;
  /** Every place on this page that answers it, in page order. */
  els?: Element[];
  links?: LinkOut[];
  list?: IndexEntry[];
  /** Follow-up questions, as text. */
  next: string[];
};

const GROUP_OF: Record<string, IndexEntry["group"]> = { projects: "Projects", art: "Art", blogs: "Writing" };

/** "Hitch: Ride Proposal iOS App" is "Hitch". "SpaceSheep! An Accessible…" is "SpaceSheep". */
export const shortName = (title: string) => title.split(/[:!–—(]/)[0].trim() || title;

export function pageOf(path: string, entries: IndexEntry[]): Page {
  if (path === "/") return { path, kind: "home", name: "Home", title: "Home" };
  const [first, second] = path.split("/").filter(Boolean);
  const group = GROUP_OF[first];
  if (group && second) {
    const entry = entries.find((e) => e.href === `/${first}/${second}`);
    const title = entry?.title ?? second;
    return { path, kind: group === "Projects" ? "project" : group === "Art" ? "art" : "post", name: shortName(title), title, entry, group };
  }
  const entry = entries.find((e) => e.href === `/${first}`);
  const title = entry?.title ?? first;
  return { path, kind: group ? "list" : "page", name: title, title, entry, group };
}

/** Questions worth offering on this page, before anything has been asked. */
export function firstQuestions(page: Page, linksOut = false): string[] {
  const n = page.name;
  switch (page.kind) {
    case "home":
      return [TOPICS.work.question, TOPICS.games.question, TOPICS.places.question];
    case "project":
      return [`What is ${n}?`, "What’s it built with?", linksOut ? "Can I try it?" : "What did Awan learn?"];
    case "art":
      return ["How does it work?", "What’s it made with?", "When was it made?"];
    case "post":
      return ["What’s this about?", "When was it written?", TOPICS.about.question];
    case "list":
      if (page.group === "Projects") return ["Which is the newest?", "Any iOS apps?", "Any games?"];
      if (page.group === "Art") return ["Which is the newest?", "Anything with SVG?", "Anything with a drawer?"];
      return ["Which is the newest?", "What’s the 2024 one about?"];
    default:
      if (page.path === "/resources") return ["Something for animation?", "Something for design?", "Where do I start?"];
      if (page.path === "/kaleidoscope") return ["What happened in 2024?", "When did Awan start?", "The Academy year?"];
      return [TOPICS.about.question, TOPICS.work.question];
  }
}

// ——— Reading the page ———

const clean = (s: string) => s.replace(/\(opens in new tab\)/gi, "").replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, "").replace(/\s+/g, " ").trim();
const main = () => document.querySelector("main");

type Section = { el: Element; text: string };
type Passage = { el: Element; text: string; from?: string };

function read() {
  const m = main();
  if (!m) return { sections: [] as Section[], passages: [] as Passage[], links: [] as LinkOut[], time: null as Element | null };
  const text = (el: Element) => clean((el as HTMLElement).innerText || el.textContent || "");
  // A heading's count badge ("Learn 8") isn't part of its name.
  const heading = (el: Element) => {
    // Up to three digits: a year in its own span is part of the name.
    const badges = [...el.querySelectorAll("*")].filter((x) => !x.children.length && /^\s*\d{1,3}\s*$/.test(x.textContent ?? ""));
    if (!badges.length) return text(el);
    const copy = el.cloneNode(true) as Element;
    copy.querySelectorAll("*").forEach((x) => !x.children.length && /^\s*\d{1,3}\s*$/.test(x.textContent ?? "") && x.remove());
    return clean(copy.textContent ?? "") || text(el);
  };
  const sections = [...m.querySelectorAll("h2, h3")].map((el) => ({ el, text: heading(el) })).filter((s) => s.text);
  const passages: Passage[] = [];
  for (const el of m.querySelectorAll("p, li, blockquote")) {
    const t = text(el);
    if (t.length < 24 || el.closest("[data-notch], nav, footer")) continue;
    // The heading above it: the last one that comes before it in the document.
    const from = [...sections].reverse().find((s) => s.el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)?.text;
    passages.push({ el, text: t, from });
  }
  const links = [...m.querySelectorAll<HTMLAnchorElement>("a[href^='http']")].map((a) => ({ label: text(a), href: a.href })).filter((l) => l.label);
  return { sections, passages, links, time: m.querySelector("time") };
}

const STOP = new Set(
  "a an and are as at be by can could did do does for from had has have how i if in is it its it’s me my of on or so tell that the their there this to was what what’s when where which who why will with you your about any anything something awan page here show".split(" "),
);
const words = (s: string) => clean(s).toLowerCase().replace(/[’']/g, "'").match(/[a-z0-9+#.]+/g)?.map((w) => w.replace(/^\.+|\.+$/g, "")).filter((w) => w.length > 1 && !STOP.has(w)) ?? [];
const overlap = (q: string[], text: string) => {
  const t = new Set(words(text));
  return q.filter((w) => t.has(w) || [...t].some((x) => x.length > 3 && w.length > 3 && (x.startsWith(w) || w.startsWith(x)))).length;
};
const firstSentence = (text: string, q: string[] = []) => {
  const parts = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [text];
  const best = q.length ? [...parts].sort((a, b) => overlap(q, b) - overlap(q, a))[0] : parts[0];
  const s = best.trim();
  return s.length > 220 ? `${s.slice(0, 217).trimEnd()}…` : s;
};
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const month = (iso?: string | null) => {
  const d = iso ? new Date(iso) : null;
  return d && !isNaN(+d) ? new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(d) : null;
};

/** The card on a list page that links to this entry. */
const cardOf = (href: string) => {
  const a = main()?.querySelector(`a[href='${href}']`);
  return a ? (a.closest("li, article, .group") ?? a) : null;
};
/** A labelled fact on the page, like the "Built with" row on a project: the label and its value. */
const fact = (label: RegExp) => {
  const dt = [...(main()?.querySelectorAll("dt") ?? [])].find((x) => label.test(x.textContent ?? ""));
  return dt ? [dt, dt.nextElementSibling] : [];
};
const inOrder = (els: (Element | null | undefined)[]) =>
  [...new Set(els.filter((x): x is Element => !!x))].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

// ——— Answering ———

const ASK = {
  about: /\b(what('?s| is| was)?\s+(this|it|that)\b|about( this| it)?\??$|tell me|summar|explain|overview|tl;?dr|gist|what (does|did) (it|this))/i,
  built: /\b(built|made with|make it|stack|tech|tools?|frameworks?|languages?|libraries|using|uses?|written in)\b/i,
  when: /\b(when|year|date|how (old|long ago))\b/i,
  newest: /\b(newest|latest|most recent|recent|new)\b/i,
  links: /\b(try|download|links?|testflight|app ?store|github|repo|source|demo|live|play it|install|visit|website)\b/i,
  learn: /\b(learn(ed|t)?|lessons?|takeaways?|hard(est)?|challenges?|wins?)\b/i,
  team: /\b(team|mentors?|who (else|helped)|teammates|credits?|with whom)\b/i,
  photos: /\b(photos?|pictures?|images?|gallery|screens(hots)?)\b/i,
  how: /\bhow\b.*\b(work|works|made|built|done|do)\b/i,
  role: /\b(your|awan'?s|his) (role|part|job|contribution)\b|\bwho did what\b/i,
  start: /\b(where (do|should) i (start|begin)|start here|begin with|first thing)\b/i,
  /** "Does it work with WhatsApp?": a yes or no about one thing. */
  check: /^\W*(does|did|is|was|can|could) (it|this|the (app|game|demo|project))\b/i,
};

// ——— Who's being asked about: Awan, or this page ———

/** About Awan wherever they're asked: nothing on a page answers them better than Home's script. */
const ALWAYS = new Set<Id>(["hello", "thanks", "help", "you", "hire", "rate", "time", "book", "resume", "contact", "testimonials", "site"]);
/** Facts about Awan, which come from Home unless the page itself is about them, like the Academy on /apple-dev. */
const PERSONAL = new Set<Id>(["places", "education", "about", "press", "years", "role"]);
/** Kinds of work: from Home when Awan is asked directly, unless this page lists some. */
const CONTENT = new Set<Id>(["work", "games", "tools", "craft", "writing"]);
const ADDRESSED = /\b(you|your|you're|yours|u|ur|awan|awan's|dimas|he|his|him)\b/i;
const POSSESSIVE = /\b(your|awan'?s|his)\b/i;
const YES_NO = /^\W*(do|does|did|have|has|can|could|is|are|any|anything)\b/i;
/** Home's featured four, in Home's order: what "the best work" means on /projects. */
const FEATURED = ["hitch-ride-proposal", "bisindo-sign-language-coreml", "challenge-2-rujak-meal", "axen-software"];
/** Names Home's covers use that aren't in the titles. */
const ALIAS: Record<string, string> = {
  stella: "/projects/bisindo-sign-language-coreml",
  bisindo: "/projects/bisindo-sign-language-coreml",
  oats: "/projects/challenge-2-rujak-meal",
  rujak: "/projects/challenge-2-rujak-meal",
  axen: "/projects/axen-software",
  trail: "/projects/challenge-5-trail",
  wordle: "/projects/react-wordle",
  nijigan: "/projects/nijigan",
  aura: "/projects/aura-intelligence",
};
/** Words that ask for a kind of thing without saying which: they can't narrow a list. */
const GENERIC = new Set(
  "work works worked working project projects made make built build best show app apps thing things stuff have has any your you do did does know use uses using used tell like good cool favorite favourite top please some all kind tech stack skills skill tools tool languages language code coding portfolio".split(" "),
);

/** A project or demo named by its title or its cover name, like "Tell me about Hitch". */
function namedEntry(question: string, entries: IndexEntry[]) {
  const s = ` ${clean(question).toLowerCase().replace(/[^a-z0-9&+ ]/g, " ")} `;
  const alias = Object.keys(ALIAS).find((a) => s.includes(` ${a} `));
  if (alias) return entries.find((x) => x.href === ALIAS[alias]);
  return entries.find((x) => {
    if (x.group !== "Projects" && x.group !== "Art") return false;
    const name = shortName(x.title).toLowerCase().replace(/[^a-z0-9&+ ]/g, " ").trim();
    return name.length >= 4 && !/^(challenge|react|alpha academy)/.test(name) && s.includes(` ${name} `);
  });
}

/** Whether the question is about what this page is about: its title, tags, stack or headline. */
function aboutThisPage(question: string, page: Page) {
  const q = words(question).filter((w) => !GENERIC.has(w));
  const e = page.entry;
  const hay = [page.title, e?.category, ...(e?.keywords ?? []), ...(e?.stack ?? []), main()?.querySelector("h1")?.textContent ?? ""].join(" ");
  return q.length > 0 && overlap(q, hay) > 0;
}

/** The entries on a list page that match what's asked, by title, tags, stack and abstract. */
function listMatches(question: string, page: Page, entries: IndexEntry[]) {
  const pool = entries.filter((x) => x.group === page.group);
  const terms = words(question)
    .filter((w) => !GENERIC.has(w))
    .flatMap((w) => (w === "ios" || w === "iphone" ? ["ios", "mobile", "swiftui"] : w === "games" || w === "game" ? ["game", "unity", "games", "jam"] : [w]));
  const hay = (x: IndexEntry) => [x.title, x.category, x.abstract, ...(x.stack ?? []), ...(x.keywords ?? [])].join(" ").toLowerCase();
  return { pool, terms, all: terms.length ? pool.filter((x) => terms.some((t) => hay(x).includes(t))) : [] };
}

export function answer(question: string, page: Page, entries: IndexEntry[], available: boolean): Reply {
  const topic = topicOf(question);
  const fromHome = (): Reply => {
    const r = homeAnswer(question, available);
    // A greeting or "what can you do" away from Home offers this page's questions.
    const here = page.kind !== "home" && (r.topic === "hello" || r.topic === "help");
    return { ...r, next: here ? firstQuestions(page).slice(0, 3) : r.next.map((id) => TOPICS[id].question) };
  };
  if (/^\d{4}$/.test(question.trim()) && !/kaleidoscope/.test(page.path)) return fromHome();

  // "Tell me about Hitch", asked anywhere but Hitch's own page.
  const asked = !topic || CONTENT.has(topic) || topic === "about" || topic === "press" ? namedEntry(question, entries) : undefined;
  if (asked && asked.href !== page.path) {
    const say = asked.abstract ? clean(asked.abstract) : shortName(asked.title);
    return { say, list: [asked], els: inOrder([cardOf(asked.href)]), next: page.kind === "home" ? [TOPICS.work.question, TOPICS.games.question] : firstQuestions(page).slice(0, 2) };
  }

  const content = page.kind === "project" || page.kind === "art" || page.kind === "post";
  // "Is it on GitHub?" on a project is about the project's links, not Awan's profile.
  const pageLinks = content && ASK.links.test(question) && !POSSESSIVE.test(question) && (!topic || topic === "contact" || CONTENT.has(topic));
  if (!pageLinks && topic && ALWAYS.has(topic)) return fromHome();
  if (page.kind === "home") return fromHome();
  const onPage = aboutThisPage(question, page);
  if (topic && PERSONAL.has(topic) && !onPage) return fromHome();

  const { sections, passages, links, time } = read();
  const n = page.name;
  const e = page.entry;
  const next = firstQuestions(page, links.length > 0).filter((q) => q !== question).slice(0, 2);
  const q = words(question);

  if (page.kind === "list") {
    const { pool, all } = listMatches(question, page, entries);
    if (ASK.newest.test(question)) {
      const top = [...pool].sort((a, b) => (b.year ?? "").localeCompare(a.year ?? "")).slice(0, 3);
      return { say: `The newest ${page.group === "Writing" ? "posts" : page.group === "Art" ? "pieces" : "projects"}:`, list: top, els: inOrder(top.map((x) => cardOf(x.href))), next };
    }
    if (topic === "work" && !all.length && page.group === "Projects") {
      const top = FEATURED.map((h) => pool.find((x) => x.href === `/projects/${h}`)).filter((x): x is IndexEntry => !!x);
      return { say: "Start with these four:", list: top, els: inOrder(top.map((x) => cardOf(x.href))), next };
    }
    const yes = YES_NO.test(question) || ADDRESSED.test(question);
    const noun = page.group === "Writing" ? "post" : page.group === "Art" ? "demo" : "project";
    const say = yes
      ? all.length === 1 ? `Yes, one ${noun}:` : all.length > 4 ? `Yes, ${all.length} ${noun}s. The first few:` : `Yes, ${all.length} ${noun}s:`
      : all.length === 1 ? "One fits:" : all.length > 4 ? `${all.length} fit. The first few:` : `${all.length} fit:`;
    if (all.length) return { say, list: all.slice(0, 4), els: inOrder(all.map((x) => cardOf(x.href))), next };
  }
  // Asked of Awan, and this page has nothing of the kind: Home knows.
  if (topic && CONTENT.has(topic) && !content && !onPage && (ADDRESSED.test(question) || page.kind === "list")) return fromHome();

  if (page.kind === "project" || page.kind === "art" || page.kind === "post") {
    if (ASK.links.test(question)) {
      // Asked for the code: only a repo will do, and without one it's Awan's GitHub they want.
      const code = /\b(github|repo|source)\b/i.test(question);
      const out = links.filter((l) => (code ? /github|source|repo/i : /try|view|play|download|github|app store|testflight|demo|website|itch|post/i).test(l.label)).slice(0, 3);
      if (out.length) return { say: `Here’s where to find ${n}.`, links: out, els: inOrder([main()?.querySelector(`a[href="${out[0].href}"]`)]), next };
      if (code) return { say: `${n}’s code isn’t linked here. Awan’s GitHub is.`, card: "contact", next };
      return { say: `${n} has no link out. This page is all there is.`, next };
    }
    if ((ASK.built.test(question) || ASK.check.test(question)) && !ASK.how.test(question)) {
      // "Does it use WhatsApp?": a specific thing, so look for it rather than list the stack.
      const named = words(question).filter((w) => !/^(built|build|made|make|stack|tech|tools?|frameworks?|languages?|libraries|using|uses?|use|written|it|does|did|is|was|can|could|work|works|support|supports|app|game|demo|project)$/.test(w) && !page.name.toLowerCase().includes(w));
      if (named.length) {
        const inStack = e?.stack?.find((s) => named.some((w) => s.toLowerCase().includes(w)));
        const where = passages.find((p) => named.some((w) => p.text.toLowerCase().includes(w)));
        if (inStack || where) return { say: inStack ? `Yes, ${inStack} is part of it.` : `Yes. ${firstSentence(where!.text, named)}`, els: inOrder([where?.el]), next };
        return { say: `Not that I can see on this page. ${e?.stack?.length ? `${n} is built with ${list(e.stack)}.` : ""}`.trim(), next };
      }
      if (e?.stack?.length) return { say: `${n} is built with ${list(e.stack)}.`, els: inOrder(fact(/built with|stack/i)), next };
      if (e?.keywords?.length) return { say: `It’s tagged ${list(e.keywords.slice(0, 4))}.`, els: inOrder(fact(/tags?/i)), next };
    }
    if (ASK.when.test(question)) {
      const when = month(time?.getAttribute("datetime")) ?? e?.year;
      if (when) return { say: `${page.kind === "post" ? "It was written in" : `${n} is from`} ${when}.`, els: inOrder(fact(/published|date/i).length ? fact(/published|date/i) : [time]), next };
      return { say: "This page doesn’t give a date.", next };
    }
    if (ASK.about.test(question) || new RegExp(`\\bwhat\\b.*\\b${n.toLowerCase().split(" ")[0]}\\b`, "i").test(question)) {
      const lead = passages[0];
      const say = e?.abstract && clean(e.abstract).length >= 40 ? clean(e.abstract) : lead ? firstSentence(lead.text) : e?.abstract ? clean(e.abstract) : `${n}.`;
      return { say: say.length > 200 ? `${say.slice(0, 197)}…` : say, els: inOrder([lead?.el]), next };
    }
  }

  // A heading that names it: learnings, the team, the photos, how it works.
  const named = (re: RegExp) => sections.find((s) => re.test(s.text));
  if (ASK.start.test(question) && sections[0]) {
    const under = passages.filter((p) => p.from === sections[0].text).slice(0, 6).map((p) => p.el);
    return { say: `Start with “${sections[0].text}”.`, els: inOrder([sections[0].el, ...under]), next };
  }
  const asks = [ASK.learn, ASK.team, ASK.role, ASK.photos, ASK.how].some((re) => re.test(question));
  const want = ASK.learn.test(question) ? named(/learn|lesson|takeaway|win/i) : ASK.team.test(question) || ASK.role.test(question) ? named(/mentor|team|credit|guidance|role/i) : ASK.photos.test(question) ? named(/gallery|photo|screens/i) : ASK.how.test(question) ? named(/how/i) : undefined;
  const section = want ?? [...sections].sort((a, b) => overlap(q, b.text) - overlap(q, a.text)).find((s) => overlap(q, s.text) > 0);
  const linked = (s: Section) => (s.el.closest("a[href^='http']") ?? s.el.querySelector("a[href^='http']") ?? s.el.parentElement?.closest("li, article")?.querySelector("a[href^='http']")) as HTMLAnchorElement | null;
  if (section && !want && linked(section)) {
    const hits = [...sections].filter((s) => overlap(q, s.text) > 0 && linked(s)).slice(0, 3);
    return { say: hits.length > 1 ? "Try these:" : "Try this:", links: hits.map((s) => ({ label: s.text, href: linked(s)!.href })), els: inOrder(hits.map((s) => s.el.closest("li, article") ?? s.el)), next };
  }
  if (section) {
    const under = passages.filter((p) => p.from === section.text).slice(0, 6).map((p) => p.el);
    return { say: `That’s under “${section.text}”.`, els: inOrder([section.el, ...under]), next };
  }

  const ranked = [...passages].map((p) => ({ p, score: overlap(q, p.text) })).sort((a, b) => b.score - a.score);
  const best = ranked[0];
  if (best && best.score >= Math.min(2, q.length)) {
    const text = firstSentence(best.p.text, q);
    const els = inOrder(ranked.filter((r) => r.score >= Math.max(1, best.score - 1)).slice(0, 5).map((r) => r.p.el));
    return { say: page.kind === "page" || page.kind === "list" ? text : `The page says: ${text}`, els, next };
  }
  // A question about this piece that its page doesn't cover: Awan can say, Home's script can't.
  if (content && asks) return { say: "This page doesn’t say. Awan would know.", card: "ask", next };
  return fromHome();
}
