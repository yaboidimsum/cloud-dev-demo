"use client";

import { ArrowUp, ArrowUpRight, FileText, Mail, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { contact } from "@/data/contact";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import type { IndexEntry } from "@/lib/search-index";
import { setOn, useWorld, type Mood } from "./friends/world";
import { Beacon, PHASE } from "./guide";
import Kumo, { SKY } from "./kumo";
import styles from "./notch.module.css";
import { firstQuestions, pageOf, type LinkOut, type Page, type Reply } from "./page";
import Shape from "./shape";
import { useAssistant, useGuide, WORD, type Assistant } from "./use-assistant";

const link = (label: string) => contact.links.find((l) => l.label === label)!.href;
const RESUME = link("Résumé");
const wide = "w-[min(23rem,calc(100vw-1.5rem))] p-3.5";
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const press = `touch-manipulation transition-[scale,background-color] duration-150 ease-out active:scale-[0.97] ${ring}`;
const quiet = "bg-white/12 hover:bg-white/18";
const line = "flex h-9 items-center gap-2 text-[15px] font-medium whitespace-nowrap";
const PEEK_AFTER = 2400; // ms on a page before the notch says what it can talk about
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/**
 * Whether I'm taking work, in a notch that hangs from the top of the screen. It opens into ways to
 * reach me, and Kumo, who answers questions about Awan and about the page you're on, and shows
 * where on the page the answer is.
 */
export default function Notch({ available, entries }: { available: boolean; entries: IndexEntry[] }) {
  const path = usePathname();
  const page = useMemo(() => pageOf(path, entries), [path, entries]);
  const assistant = useAssistant(available, entries, path);
  const { phase, asked, shown, root, guide, endGuide } = assistant;
  const time = useJakarta();
  const reply = shown?.reply;
  useGuide(phase === "answer" ? reply?.section : undefined, shown?.id);
  const peeking = usePeek(page.kind !== "home", path);
  // Arrows for one page don't follow you to the next.
  useEffect(() => endGuide(), [path, endGuide]);
  useEffect(() => void dispatchEvent(new CustomEvent(PHASE, { detail: phase })), [phase]);

  const lit = phase === "listening" || phase === "thinking" || phase === "answer";
  const status = available ? "Open to work" : "Not open right now";
  const said = phase === "thinking" ? "Thinking" : phase === "answer" && reply ? `${reply.say}${reply.card === "time" ? ` ${time?.clock}` : ""}` : "";
  const closedLabel = peeking ? `Ask about ${clip(page.name, 22)}` : status;

  return (
    <>
      <div
        aria-hidden="true"
        data-off={!lit || undefined}
        className={`${styles.edge} pointer-events-none fixed inset-0 z-30 overflow-hidden transition-[opacity,visibility] duration-500 ease-out ${lit ? "visible opacity-90" : "invisible opacity-0"}`}
      >
        <span style={{ background: `conic-gradient(${[...SKY, SKY[0]].join()})` }} />
      </div>
      <aside aria-label="Availability and questions" data-notch className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top,0px)] z-40 select-none">
        <p role="status" className="sr-only">
          {said}
        </p>
        <div ref={root} tabIndex={-1} className="outline-none">
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[30rem] backdrop-blur-[12px] transition-[opacity,visibility] duration-[360ms] ease-out [mask-image:radial-gradient(ellipse_30rem_28rem_at_50%_0,#000_45%,transparent)] [@media(prefers-reduced-transparency:reduce)]:hidden ${phase === "menu" ? "visible opacity-100" : "invisible opacity-0"}`}
          />
          <div className="relative flex h-9 justify-center">
            <Shape
              assistant={assistant}
              label={`${status}. Contact options, and questions about ${page.kind === "home" ? "Awan" : page.name}`}
              view={phase}
              views={{
                closed: (
                  <span className={`${line} pr-2.5 pl-3.5 tracking-[-0.01em]`}>
                    <span className={`size-2 shrink-0 rounded-full ${available ? "bg-[oklch(0.78_0.19_150)]" : "bg-[oklch(0.72_0.17_45)]"}`} />
                    <span key={closedLabel} className={styles.arrive}>
                      {closedLabel}
                    </span>
                    <Kumo lively className="ml-1 size-[18px]" />
                  </span>
                ),
                menu: <Menu assistant={assistant} clock={time?.clock} page={page} entries={entries} />,
                listening: (
                  <span key={asked?.id} className={`${line} pr-4 pl-3`}>
                    <Kumo doing="listening" className="size-5" />
                    <span className="max-w-[min(20rem,calc(100vw-6rem))] truncate">
                      <Words text={asked?.question ?? ""} every={WORD} />
                    </span>
                  </span>
                ),
                thinking: (
                  <span className={`${line} pr-4 pl-3`}>
                    <Kumo doing="thinking" className="size-5" />
                    {page.kind === "home" ? "Thinking" : "Reading the page"}
                  </span>
                ),
                answer: <Answer assistant={assistant} reply={reply} page={page} time={time} />,
              }}
            />
          </div>
        </div>
      </aside>
      {guide !== null && guide === shown?.id && !!reply?.els?.length && <Beacon targets={reply.els} open={phase === "answer"} onDone={endGuide} />}
    </>
  );
}


function Answer({ assistant, reply, page, time }: { assistant: Assistant; reply?: Reply; page: Page; time: Time | null }) {
  const { shown } = assistant;
  return (
    <div className={`${wide} space-y-3`}>
      <div className="flex items-start gap-3 pl-1.5">
        <div key={shown?.id} className="min-w-0 flex-1 pt-0.5">
          <p className="text-[15px] leading-snug font-medium text-pretty">
            <Words text={reply?.say ?? ""} every={40} />
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={() => assistant.close(true)}
          className={`relative grid size-7 shrink-0 place-items-center rounded-full text-white/80 before:absolute before:-inset-2 ${press} ${quiet}`}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      {page.kind !== "home" && reply?.section && (
        <Link href={reply.section === "top" ? "/" : `/#${reply.section}`} onClick={() => assistant.close()} className={`flex min-h-11 items-center gap-3 rounded-[16px] bg-white/8 px-3 text-[15px] font-medium hover:bg-white/12 ${press}`}>
          Show me on Home
          <ArrowUpRight aria-hidden="true" className="ml-auto size-4 text-white/65" />
        </Link>
      )}
      {reply?.links && <Links links={reply.links} />}
      {reply?.list && <List entries={reply.list} onPick={() => assistant.close()} />}
      {reply?.card && <AnswerCard key={shown?.id} card={reply.card} question={shown?.question ?? ""} time={time} />}
      {!!reply?.next.length && <Chips questions={reply.next} assistant={assistant} />}
      <AskField assistant={assistant} placeholder="Ask something else" />
    </div>
  );
}

function Menu({ assistant, clock, page, entries }: { assistant: Assistant; clock?: string; page: Page; entries: IndexEntry[] }) {
  const { available, close } = assistant;
  const home = page.kind === "home";
  const tile = `flex h-[68px] flex-1 flex-col items-center justify-center gap-1.5 rounded-[18px] text-[13px] font-medium ${press}`;
  const [linksOut, setLinksOut] = useState(false);
  useEffect(() => setLinksOut(!!document.querySelector("main a[href^='http']")), [page.path]);
  const questions = useMemo(() => firstQuestions(page, linksOut), [page, linksOut]);
  return (
    <div className={wide}>
      {!home ? (
        <>
          <ContactRow available={available} close={close} />
          <div className="mt-3">
            <PageCard page={page} entries={entries} />
          </div>
        </>
      ) : (
        <p className="flex flex-wrap items-baseline justify-between gap-x-3 px-1.5 pt-0.5 text-[15px]">
          <span className="font-semibold">{available ? "New roles and freelance" : "Not taking new work"}</span>
          <span className="shrink-0 text-[13px] text-white/65">
            Jakarta, <span className="tabular-nums">{clock}</span>
          </span>
        </p>
      )}
      {home && (
      <div className="mt-3.5 flex gap-2">
        {available && (
          <>
            <Link href={home ? "#book-heading" : "/#book-heading"} onClick={() => close()} className={`${tile} bg-[oklch(0.72_0.18_150)] text-black`}>
              <Phone aria-hidden="true" className="size-5 fill-current" strokeWidth={0} />
              Book a call
            </Link>
            <a href={RESUME} target="_blank" rel="noopener noreferrer" className={`${tile} ${quiet}`}>
              <FileText aria-hidden="true" className="size-5" />
              <span>
                Résumé<span className="sr-only"> (opens in new tab)</span>
              </span>
            </a>
          </>
        )}
        <a href={`mailto:${contact.email}`} className={`${tile} ${quiet}`}>
          <Mail aria-hidden="true" className="size-5" />
          {available ? "Email" : "Say hello by email"}
        </a>
      </div>
      )}
      <div className={`space-y-2.5 ${home ? "mt-2" : "mt-3"}`}>
        <AskField assistant={assistant} placeholder={home ? "Ask about Awan" : `Ask about ${clip(page.name, 24)}`} />
        <Chips questions={questions} assistant={assistant} />
      </div>
      <FriendsSwitch path={page.path} />
    </div>
  );
}

/** Away from Home, the three ways to reach Awan as one light row on top. */
function ContactRow({ available, close }: { available: boolean; close: () => void }) {
  const pill = `flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium whitespace-nowrap ${press}`;
  return (
    <div className="flex gap-1.5">
      {available && (
        <>
          <Link href="/#book-heading" onClick={() => close()} className={`${pill} bg-[oklch(0.72_0.18_150)] text-black`}>
            <Phone aria-hidden="true" className="size-4 fill-current" strokeWidth={0} />
            Book a call
          </Link>
          <a href={RESUME} target="_blank" rel="noopener noreferrer" className={`${pill} ${quiet}`}>
            <FileText aria-hidden="true" className="size-4" />
            Résumé<span className="sr-only"> (opens in new tab)</span>
          </a>
        </>
      )}
      <a href={`mailto:${contact.email}`} className={`${pill} ${quiet}`}>
        <Mail aria-hidden="true" className="size-4" />
        {available ? "Email" : "Say hello by email"}
      </a>
    </div>
  );
}

/** Study mode, for research participants only: `?study=visitors` turns it on for the tab, `?study=off` ends it. */
function useStudy() {
  const [study, setStudy] = useState(false);
  useEffect(() => {
    const asked = new URLSearchParams(location.search).get("study");
    if (asked === "visitors") sessionStorage.setItem("study", "visitors");
    if (asked === "off") sessionStorage.removeItem("study");
    setStudy(sessionStorage.getItem("study") === "visitors");
  }, []);
  return study;
}

const MOOD: Record<Mood, string> = { quiet: "quiet hours", busy: "busy hours", night: "night", between: "" };

/**
 * Kumo's friends, with the switch that turns them off on this browser. In a study (?study=visitors,
 * for this tab) they're labelled plain "Visitors"; everyone else sees whose friends they are.
 */
function FriendsSwitch({ path }: { path: string }) {
  const world = useWorld();
  const study = useStudy();
  const staying = world.friends.filter((f) => !f.leaving);
  const here = staying.filter((f) => f.path === path).length;
  const mood = MOOD[world.mood];
  return (
    <div className="mt-3 border-t border-white/10 pt-2.5">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 px-1.5">
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-medium">{study ? "Visitors" : "Kumo’s friends"}</span>
          {/* One line on and off, so turning it over doesn't change the notch's height. */}
          <span className="block truncate text-[13px] text-white/60 tabular-nums">
            {world.on ? [`${staying.length} around`, here ? `${here} here` : "", mood].filter(Boolean).join(" · ") : "Off"}
          </span>
        </span>
        {/* ui-sdk's own switch styles add a border and padding; without both, the thumb sits 2px in on every side. */}
        <Switch
          checked={world.on}
          onCheckedChange={(on) => setOn(on)}
          className="relative h-[26px] w-11 shrink-0 rounded-full border-0 bg-white/20 p-0 transition-colors duration-200 ease-out data-checked:bg-[oklch(0.72_0.18_150)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <SwitchThumb className="absolute top-[2px] left-[2px] m-0 size-[22px] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.3)] transition-[translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-checked:translate-x-[18px]" />
        </Switch>
      </label>
    </div>
  );
}


/** What page this is, in a few words. Just text: the page itself holds the rest. */
function PageCard({ page, entries }: { page: Page; entries: IndexEntry[] }) {
  const e = page.entry;
  const [facts, setFacts] = useState<{ when?: string; sections: number }>({ sections: 0 });
  useEffect(() => {
    const m = document.querySelector("main");
    const t = m?.querySelector("time")?.getAttribute("datetime");
    const d = t ? new Date(t) : null;
    setFacts({
      when: d && !isNaN(+d) ? new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(d) : e?.year,
      sections: m?.querySelectorAll("h2, h3").length ?? 0,
    });
  }, [page.path, e?.year]);
  const count = page.kind === "list" ? entries.filter((x) => x.group === page.group).length : 0;
  const meta = [facts.when, e?.category && e.category[0].toUpperCase() + e.category.slice(1), page.kind === "list" ? `${count} ${page.group === "Writing" ? "post" : page.group === "Art" ? "piece" : "project"}${count === 1 ? "" : "s"}` : null, !e && facts.sections ? `${facts.sections} ${facts.sections === 1 ? "section" : "sections"}` : null].filter(Boolean);
  return (
    <div className={`${styles.arrive} px-1.5`}>
      <p className="text-[13px] text-white/60">On this page</p>
      <p className="line-clamp-2 text-[15px] leading-snug font-semibold text-pretty">{page.title}</p>
      {!!meta.length && <p className="mt-0.5 text-[13px] text-white/65">{meta.join(" · ")}</p>}
    </div>
  );
}

function Links({ links }: { links: LinkOut[] }) {
  return (
    <ul className={`${styles.arrive} rounded-[20px] bg-white/8 p-1.5`} style={{ "--delay": "260ms" } as CSSProperties}>
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" className={`flex min-h-11 items-center gap-3 rounded-[14px] px-3 text-[15px] hover:bg-white/8 ${press}`}>
            <span className="min-w-0 truncate font-medium">{l.label}</span>
            <ArrowUpRight aria-hidden="true" className="ml-auto size-4 shrink-0 text-white/65" />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function List({ entries, onPick }: { entries: IndexEntry[]; onPick: () => void }) {
  return (
    <ul className={`${styles.arrive} rounded-[20px] bg-white/8 p-1.5`} style={{ "--delay": "260ms" } as CSSProperties}>
      {entries.map((x) => (
        <li key={x.href}>
          <Link href={x.href} onClick={onPick} className={`flex min-h-11 items-center gap-3 rounded-[14px] px-3 text-[15px] hover:bg-white/8 ${press}`}>
            <span className="min-w-0 truncate font-medium">{x.title}</span>
            <span className="ml-auto shrink-0 text-[13px] text-white/60 tabular-nums">{x.year}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function AskField({ assistant, placeholder }: { assistant: Assistant; placeholder: string }) {
  const [text, setText] = useState("");
  const question = text.trim();
  return (
    <form
      className="relative"
      onSubmit={(e) => {
        e.preventDefault();
        if (!question) return;
        assistant.ask(question, "typed");
        setText("");
      }}
    >
      <label>
        <span className="sr-only">{placeholder}</span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          maxLength={140}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="send"
          data-1p-ignore
          className="h-11 w-full rounded-[18px] bg-white/10 pr-12 pl-10 text-base text-white outline-none placeholder:text-white/60 focus-visible:bg-white/14 focus-visible:shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.45)] pointer-fine:text-[15px]"
        />
      </label>
      <Kumo className="pointer-events-none absolute top-[13px] left-3 size-[18px]" />
      <button
        type="submit"
        aria-label="Ask"
        disabled={!question}
        className={`absolute top-0 right-0 grid size-11 touch-manipulation place-items-center rounded-[18px] transition-[opacity,scale] duration-150 ease-out active:scale-[0.94] disabled:pointer-events-none disabled:scale-90 disabled:opacity-0 ${ring}`}
      >
        <span className="grid size-7 place-items-center rounded-full bg-white text-black">
          <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.5} />
        </span>
      </button>
    </form>
  );
}

function Chips({ questions, assistant }: { questions: string[]; assistant: Assistant }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {questions.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => assistant.ask(q, "tapped")}
          className={`relative h-9 max-w-full truncate rounded-full px-3 text-[13px] font-medium whitespace-nowrap before:absolute before:inset-x-0 before:-inset-y-1 ${press} ${quiet}`}
        >
          {q}
        </button>
      ))}
    </div>
  );
}

function Words({ text, every }: { text: string; every: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className={`${styles.arrive} inline-block`} style={{ "--delay": `${i * every}ms` } as CSSProperties}>
        {word}
      </span>{" "}
    </span>
  ));
}

/**
 * The closed notch offers to talk about the page you're on. "Open to work" has its moment once, when
 * the site opens; after that a new page says what it is straight away.
 */
let statusShown = false;
function usePeek(on: boolean, path: string) {
  const [peeking, setPeeking] = useState(statusShown && on);
  useEffect(() => {
    if (!on) return setPeeking(false);
    if (statusShown) return setPeeking(true);
    setPeeking(false);
    const t = setTimeout(() => {
      statusShown = true;
      setPeeking(true);
    }, PEEK_AFTER);
    return () => clearTimeout(t);
  }, [on, path]);
  return peeking;
}

function AnswerCard({ card, question, time }: { card: NonNullable<Reply["card"]>; question: string; time: Time | null }) {
  const button = `flex h-12 w-full items-center justify-center gap-2 rounded-[18px] text-[15px] font-medium ${press} ${quiet}`;
  const late = { "--delay": "260ms" } as CSSProperties;
  if (card === "time")
    return (
      <div className={`${styles.arrive} px-1.5`} style={late}>
        <p className="text-[56px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{time?.clock}</p>
        <p className="mt-1.5 text-[15px] text-white/65">{time?.day}</p>
      </div>
    );
  if (card === "contact")
    return (
      <Links
        links={[
          { label: "Email", href: `mailto:${contact.email}` },
          { label: "LinkedIn", href: link("LinkedIn") },
          { label: "GitHub", href: link("GitHub") },
        ]}
      />
    );
  return (
    <div className={styles.arrive} style={late}>
      {card === "resume" ? (
        <a href={RESUME} target="_blank" rel="noopener noreferrer" className={button}>
          <FileText aria-hidden="true" className="size-[18px]" />
          Open résumé
          <span className="sr-only"> (opens in new tab)</span>
        </a>
      ) : (
        <a href={`mailto:${contact.email}?subject=${encodeURIComponent("A question from your site")}&body=${encodeURIComponent(question)}`} className={button}>
          <Mail aria-hidden="true" className="size-[18px]" />
          Email this question
        </a>
      )}
    </div>
  );
}

type Time = { clock: string; day: string };
function useJakarta() {
  const [time, setTime] = useState<Time | null>(null);
  useEffect(() => {
    const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", ...options });
    const clock = format({ hour: "2-digit", minute: "2-digit" });
    const day = format({ weekday: "long", day: "numeric", month: "long" });
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = new Date();
      setTime({ clock: clock.format(now), day: day.format(now) });
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000));
    };
    tick();
    return () => clearTimeout(timer);
  }, []);
  return time;
}
