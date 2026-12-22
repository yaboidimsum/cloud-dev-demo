// What Kumo knows about the page it's on: facts from the search index, and the page's own
// headings, paragraphs, links and dates, read when a question is asked. Still scripted: no AI,
// and no question leaves the page.
import type { IndexEntry } from "@/lib/search-index";
import { answer as homeAnswer, TOPICS, type Card } from "./answers";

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
  const sections = [...m.querySelectorAll("h2, h3")].map((el) => ({ el, text: text(el) })).filter((s) => s.text);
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
};

/** Asked of Home's script first only when it's about Awan rather than this page. */
const ABOUT_AWAN = /\b(hir(e|ing)|open to work|available|freelance|resume|résumé|cv|e-?mail|contact|reach|book|call|time ?zone|jakarta|who is awan|are you|kumo|real ai)\b/i;

export function answer(question: string, page: Page, entries: IndexEntry[], available: boolean): Reply {
  const fromHome = (): Reply => {
    const r = homeAnswer(question, available);
    return { ...r, next: r.next.map((id) => TOPICS[id].question) };
  };
  if (page.kind === "home" || ABOUT_AWAN.test(question) || /^\d{4}$/.test(question.trim()) && !/kaleidoscope/.test(page.path)) return fromHome();

  const { sections, passages, links, time } = read();
  const n = page.name;
  const e = page.entry;
  const next = firstQuestions(page, links.length > 0).filter((q) => q !== question).slice(0, 2);
  const q = words(question);


  if (page.kind === "list") {
    const pool = entries.filter((x) => x.group === page.group);
    if (ASK.newest.test(question)) {
      const top = [...pool].sort((a, b) => (b.year ?? "").localeCompare(a.year ?? "")).slice(0, 3);
      return { say: `The newest ${page.group === "Writing" ? "posts" : page.group === "Art" ? "pieces" : "projects"}:`, list: top, els: inOrder(top.map((x) => cardOf(x.href))), next };
    }
    const terms = q.flatMap((w) => (w === "ios" || w === "iphone" ? ["ios", "mobile", "swiftui"] : w === "games" || w === "game" ? ["game", "unity", "games", "jam"] : [w]));
    const hay = (x: IndexEntry) => [x.title, x.category, x.abstract, ...(x.stack ?? []), ...(x.keywords ?? [])].join(" ").toLowerCase();
    const all = pool.filter((x) => terms.some((t) => hay(x).includes(t)));
    const found = all.slice(0, 4);
    const say = all.length === 1 ? "One fits:" : all.length > 4 ? `${all.length} fit. The first few:` : `${all.length} fit:`;
    if (found.length) return { say, list: found, els: inOrder(all.map((x) => cardOf(x.href))), next };
  }

  if (page.kind === "project" || page.kind === "art" || page.kind === "post") {
    if (ASK.links.test(question)) {
      const out = links.filter((l) => /try|view|play|download|github|app store|testflight|demo|website|itch|post/i.test(l.label)).slice(0, 3);
      if (out.length) return { say: `Here’s where to find ${n}.`, links: out, els: inOrder([main()?.querySelector(`a[href="${out[0].href}"]`)]), next };
      return { say: `${n} has no link out. This page is all there is.`, next };
    }
    if (ASK.built.test(question) && !ASK.how.test(question)) {
      // "Does it use WhatsApp?": a specific thing, so look for it rather than list the stack.
      const named = words(question).filter((w) => !/^(built|build|made|make|stack|tech|tools?|frameworks?|languages?|libraries|using|uses?|use|written|it|does|did)$/.test(w) && !page.name.toLowerCase().includes(w));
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
  const want = ASK.learn.test(question) ? named(/learn|lesson|takeaway|win/i) : ASK.team.test(question) ? named(/mentor|team|credit|guidance/i) : ASK.photos.test(question) ? named(/gallery|photo|screens/i) : ASK.how.test(question) ? named(/how/i) : undefined;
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
  return fromHome();
}
