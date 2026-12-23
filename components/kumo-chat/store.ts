"use client";

// What Kumo says in ⌘K, and the chats kept in this browser only.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { answer, FIRST, TOPICS } from "@/components/notch/answers";
import { contact } from "@/data/contact";
import type { IndexEntry } from "@/lib/search-index";

export type TopicId = (typeof FIRST)[number];
export type Kind = "page" | "mobile" | "web" | "game" | "software-engineer" | "mail" | "call" | "file" | "out" | "writing" | "art";
export type LinkTo = { title: string; href: string; kind: Kind };
export type Turn = { id: number; q: string; say: string; links: LinkTo[]; next: TopicId[] };
export type Chat = { id: string; at: number; turns: Turn[] };

const KEY = "kumo-chats";
const MOST = 50;
const NONE: Chat[] = [];

// ── Storage. It can be blocked, full or stale; the chat works either way.
let memory: Chat[] | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
const read = () => {
  if (memory) return memory;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    memory = Array.isArray(raw) ? raw.filter((c) => c?.id && Array.isArray(c.turns) && c.turns.length) : NONE;
  } catch {
    memory = NONE;
  }
  return memory!;
};
export const write = (chats: Chat[]) => {
  memory = chats.toSorted((a, b) => b.at - a.at).slice(0, MOST);
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {}
  tell();
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  // Another tab asked something.
  const other = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    memory = null;
    l();
  };
  addEventListener("storage", other);
  return () => {
    listeners.delete(l);
    removeEventListener("storage", other);
  };
};

// ── Answers. The notch's, plus the pages that go with them.
const out = (label: string): LinkTo => ({ title: label, href: contact.links.find((l) => l.label === label)!.href, kind: label === "Résumé" ? "file" : "out" });
const EMAIL: LinkTo = { title: "Email Awan", href: `mailto:${contact.email}`, kind: "mail" };
const CALL: LinkTo = { title: "Book a call", href: "/#book-heading", kind: "call" };
const project = (slug: string, title: string, kind: Kind): LinkTo => ({ title, href: `/projects/${slug}`, kind });
const LINKS: Partial<Record<TopicId, LinkTo[]>> = {
  you: [EMAIL],
  press: [{ title: "In the press", href: "/#press-heading", kind: "page" }, project("spacesheep", "SpaceSheep!", "game")],
  games: [
    project("spacesheep", "SpaceSheep!", "game"),
    project("forest-patrol", "Forest Patrol", "game"),
    project("once-upon-a-trench", "Once Upon a Trench", "game"),
    project("all-points-south", "All Points South", "game"),
  ],
  hire: [CALL, out("Résumé")],
  time: [CALL],
  book: [CALL],
  resume: [out("Résumé")],
  places: [{ title: "Previously at", href: "/#places-heading", kind: "page" }],
  tools: [{ title: "All projects", href: "/projects", kind: "page" }],
  work: [project("hitch-ride-proposal", "Hitch", "mobile"), project("bisindo-sign-language-coreml", "Stella", "mobile"), project("axen-software", "Axen", "web")],
  contact: [EMAIL, out("LinkedIn"), out("GitHub")],
  about: [{ title: "Contact card", href: "/card", kind: "page" }, { title: "All projects", href: "/projects", kind: "page" }],
  rate: [CALL],
  testimonials: [{ title: "What others are saying", href: "/#testimonials-heading", kind: "page" }],
  education: [{ title: "Education", href: "/#education-heading", kind: "page" }],
  years: [{ title: "Previously at", href: "/#places-heading", kind: "page" }],
  role: [{ title: "All projects", href: "/projects", kind: "page" }],
  writing: [{ title: "Writing", href: "/blogs", kind: "page" }],
  craft: [{ title: "All demos", href: "/art", kind: "page" }],
};

const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
// In titles, but too common to mean that one project.
const COMMON = new Set("academy app apps awan can design experience game games hands head house language list make mobile modern play project projects react research ride sign software the time user web what with work you your how and for from does did are".split(" "));
const kindOf = (e: IndexEntry): Kind => (e.group === "Projects" ? ((e.category as Kind) ?? "web") : e.group === "Writing" ? "writing" : e.group === "Art" ? "art" : "page");
const linkTo = (e: IndexEntry): LinkTo => ({ title: e.title, href: e.href, kind: kindOf(e) });

export function reply(q: string, entries: IndexEntry[]): Omit<Turn, "id" | "q"> {
  const asked = [...new Set(words(q))].filter((w) => !COMMON.has(w));
  const tapped = Object.values(TOPICS).some((t) => t.question === q);
  // Named a project: what its page says about it.
  if (!tapped)
    for (const w of asked) {
      const named = entries.filter((e) => e.group === "Projects" && words(e.title).includes(w));
      if (named.length === 1 && named[0].abstract) return { say: `${named[0].title}. ${named[0].abstract.replace(/[.!?]?$/, (end) => end || ".")}`, links: [linkTo(named[0])], next: ["work", "games"] };
    }
  const r = answer(q, true);
  const id = r.topic;
  if (id) {
    const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).format(new Date());
    return { say: id === "time" ? `${r.say} ${clock}.` : r.say, links: LINKS[id] ?? [], next: r.next };
  }
  if (r.card !== "ask") return { say: r.say, links: [], next: r.next };
  const near = entries.filter((e) => asked.some((w) => words([e.title, ...(e.keywords ?? [])].join(" ")).includes(w))).slice(0, 3);
  if (near.length) return { say: "I don’t have an answer for that, but these might help.", links: near.map(linkTo), next: r.next };
  return {
    say: r.say,
    links: [{ title: "Email this question", href: `mailto:${contact.email}?subject=${encodeURIComponent("A question from your site")}&body=${encodeURIComponent(q)}`, kind: "mail" }],
    next: r.next,
  };
}

// ── Thinking takes 1–2 seconds; deleting can be undone for 8.
export function useKumo(entries: IndexEntry[]) {
  const chats = useSyncExternalStore(subscribe, read, () => NONE);
  const [thinking, setThinking] = useState<number | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);
  const [removed, setRemoved] = useState<Chat[] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const forget = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => [timer, forget].forEach((t) => clearTimeout(t.current)), []);

  // The answer is saved with the question, so closing while Kumo thinks loses nothing.
  const ask = useCallback(
    (id: string | null, q: string) => {
      const now = Date.now();
      const turn = { id: now, q, ...reply(q, entries) };
      const chat = read().find((c) => c.id === id);
      const next: Chat = chat ? { ...chat, at: now, turns: [...chat.turns, turn] } : { id: `${now}`, at: now, turns: [turn] };
      write([next, ...read().filter((c) => c.id !== next.id)]);
      clearTimeout(timer.current);
      setThinking(now);
      timer.current = setTimeout(() => {
        setThinking(null);
        setFresh(now);
      }, 1000 + Math.random() * 1000);
      return next.id;
    },
    [entries],
  );
  const remove = useCallback((ids: string[]) => {
    setRemoved(read().filter((c) => ids.includes(c.id)));
    write(read().filter((c) => !ids.includes(c.id)));
    clearTimeout(forget.current);
    forget.current = setTimeout(() => setRemoved(null), 8000);
  }, []);
  const undo = () => {
    if (removed) write([...removed, ...read()]);
    setRemoved(null);
  };
  return { chats, thinking, fresh, removed, ask, remove, undo };
}
export type KumoState = ReturnType<typeof useKumo>;
