"use client";

import { ArrowUp, ArrowUpRight, FileText, Mail, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { contact } from "@/data/contact";
import { FIRST, TOPICS, type Card } from "./answers";
import Kumo, { SKY } from "./kumo";
import styles from "./notch.module.css";
import Shape from "./shape";
import { useAssistant, useGuide, WORD, type Assistant } from "./use-assistant";

const link = (label: string) => contact.links.find((l) => l.label === label)!.href;
const RESUME = link("Résumé");

const wide = "w-[min(23rem,calc(100vw-1.5rem))] p-3.5";
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const press = `touch-manipulation transition-[scale,background-color] duration-150 ease-out active:scale-[0.97] ${ring}`;
const quiet = "bg-white/12 hover:bg-white/18";
const line = "flex h-9 items-center gap-2 text-[15px] font-medium whitespace-nowrap";

/**
 * Whether I'm taking work, in a notch that hangs from the top of the screen. It opens into ways to
 * reach me, and Kumo, who answers questions by taking you to the part of the page that does.
 */
export default function Notch({ available }: { available: boolean }) {
  const assistant = useAssistant(available);
  const { phase, asked, shown, root } = assistant;
  const time = useJakarta();
  const home = usePathname() === "/";
  const reply = shown?.reply;
  useGuide(phase === "answer" ? reply?.section : undefined, shown?.id);

  const lit = phase === "listening" || phase === "thinking" || phase === "answer";
  const status = available ? "Open to work" : "Not open right now";
  const said = phase === "thinking" ? "Thinking" : phase === "answer" && reply ? `${reply.say}${reply.card === "time" ? ` ${time?.clock}` : ""}` : "";
  return (
    <>
      <div
        aria-hidden="true"
        data-off={!lit || undefined}
        className={`${styles.edge} pointer-events-none fixed inset-0 z-30 overflow-hidden transition-[opacity,visibility] duration-500 ease-out ${lit ? "visible opacity-90" : "invisible opacity-0"}`}
      >
        <span style={{ background: `conic-gradient(${[...SKY, SKY[0]].join()})` }} />
      </div>
      <aside
        aria-label="Availability and questions"
        data-notch
        className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top,0px)] z-40 select-none"
      >
        <p role="status" className="sr-only">
          {said}
        </p>
        <div ref={root} tabIndex={-1} className="outline-none">
          {/* A pool of blur around the menu. It fades in whole: animating the radius would redraw it every frame. */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[30rem] backdrop-blur-[12px] transition-[opacity,visibility] duration-[360ms] ease-out [mask-image:radial-gradient(ellipse_30rem_28rem_at_50%_0,#000_45%,transparent)] [@media(prefers-reduced-transparency:reduce)]:hidden ${phase === "menu" ? "visible opacity-100" : "invisible opacity-0"}`}
          />
          <div className="relative flex h-9 justify-center">
            <Shape
              assistant={assistant}
              label={`${status}. Contact options, and questions about Awan`}
              view={phase}
              views={{
                closed: (
                  <span className={`${line} pr-2.5 pl-3.5 tracking-[-0.01em]`}>
                    <span className={`size-2 rounded-full ${available ? "bg-[oklch(0.78_0.19_150)]" : "bg-[oklch(0.72_0.17_45)]"}`} />
                    {status}
                    <Kumo lively className="ml-1 size-[18px]" />
                  </span>
                ),
                menu: <Menu assistant={assistant} clock={time?.clock} />,
                listening: (
                  <span key={asked?.id} className={`${line} pr-4 pl-3`}>
                    <Kumo doing="listening" className="size-5" />
                    <span>
                      <Words text={asked?.question ?? ""} every={WORD} />
                    </span>
                  </span>
                ),
                thinking: (
                  <span className={`${line} pr-4 pl-3`}>
                    <Kumo doing="thinking" className="size-5" />
                    Thinking
                  </span>
                ),
                answer: (
                  <div className={`${wide} space-y-3`}>
                    <div className="flex items-start gap-3 pl-1.5">
                      <p key={shown?.id} className="min-w-0 flex-1 pt-0.5 text-[15px] leading-snug font-medium text-pretty">
                        <Words text={reply?.say ?? ""} every={40} />
                      </p>
                      <button
                        type="button"
                        aria-label="Close"
                        onClick={() => assistant.close(true)}
                        className={`relative grid size-7 shrink-0 place-items-center rounded-full text-white/80 before:absolute before:-inset-2 ${press} ${quiet}`}
                      >
                        <X aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                    {!home && reply?.section && (
                      <Link href={reply.section === "top" ? "/" : `/#${reply.section}`} onClick={() => assistant.close()} className={`flex min-h-11 items-center gap-3 rounded-[16px] bg-white/8 px-3 text-[15px] font-medium hover:bg-white/12 ${press}`}>
                        Show me on Home
                        <ArrowUpRight aria-hidden="true" className="ml-auto size-4 text-white/65" />
                      </Link>
                    )}
                    {shown?.reply.card && <AnswerCard key={shown.id} card={shown.reply.card} question={shown.question} time={time} />}
                    {!!reply?.next.length && <Chips ids={reply.next} assistant={assistant} />}
                    <AskField assistant={assistant} placeholder="Ask something else" />
                  </div>
                ),
              }}
            />
          </div>
        </div>
      </aside>
    </>
  );
}

function Menu({ assistant, clock }: { assistant: Assistant; clock?: string }) {
  const { available, close } = assistant;
  const home = usePathname() === "/";
  const tile = `flex h-[68px] flex-1 flex-col items-center justify-center gap-1.5 rounded-[18px] text-[13px] font-medium ${press}`;
  return (
    <div className={wide}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 px-1.5 pt-0.5 text-[15px]">
        <span className="font-semibold">{available ? "New roles and freelance" : "Not taking new work"}</span>
        <span className="shrink-0 text-[13px] text-white/65">
          Jakarta, <span className="tabular-nums">{clock}</span>
        </span>
      </p>
      <div className="mt-3.5 flex gap-2">
        {available && (
          <>
            {/* Link, not a plain anchor: the router doesn't see those, and Back would show the wrong page. */}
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
      <div className="mt-2 space-y-2.5">
        <AskField assistant={assistant} placeholder="Ask about Awan" />
        <Chips ids={FIRST} assistant={assistant} />
      </div>
    </div>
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
        <span className="sr-only">Ask about Awan</span>
        {/* 16px on touch, or iOS zooms the page to it. */}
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

function Chips({ ids, assistant }: { ids: (typeof FIRST)[number][]; assistant: Assistant }) {
  return (
    <div className="flex gap-1.5">
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => assistant.ask(TOPICS[id].question, "tapped")}
          className={`relative h-9 rounded-full px-3 text-[13px] font-medium whitespace-nowrap before:absolute before:inset-x-0 before:-inset-y-1 ${press} ${quiet}`}
        >
          {TOPICS[id].label}
        </button>
      ))}
    </div>
  );
}

/** Laid out all at once, so nothing moves as the words arrive. */
function Words({ text, every }: { text: string; every: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className={`${styles.arrive} inline-block`} style={{ "--delay": `${i * every}ms` } as CSSProperties}>
        {word}
      </span>{" "}
    </span>
  ));
}

function AnswerCard({ card, question, time }: { card: Card; question: string; time: Time | null }) {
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
      <ul className={`${styles.arrive} rounded-[20px] bg-white/8 p-1.5`} style={late}>
        {[
          ["Email", `mailto:${contact.email}`, contact.email],
          ["LinkedIn", link("LinkedIn"), ""],
          ["GitHub", link("GitHub"), "yaboidimsum"],
        ].map(([name, href, detail]) => {
          const outside = href.startsWith("http");
          return (
            <li key={name}>
              <a
                href={href}
                {...(outside && { target: "_blank", rel: "noopener noreferrer" })}
                className={`flex min-h-11 items-center gap-3 rounded-[14px] px-3 text-[15px] hover:bg-white/8 ${press}`}
              >
                <span className="font-medium">{name}</span>
                <span className="ml-auto truncate text-[13px] text-white/65">{detail}</span>
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-white/65" />
                {outside && <span className="sr-only"> (opens in new tab)</span>}
              </a>
            </li>
          );
        })}
      </ul>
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
        <a
          href={`mailto:${contact.email}?subject=${encodeURIComponent("A question from your site")}&body=${encodeURIComponent(question)}`}
          className={button}
        >
          <Mail aria-hidden="true" className="size-[18px]" />
          Email this question
        </a>
      )}
    </div>
  );
}

type Time = { clock: string; day: string };
/** "21:04" and "Tuesday 22 December", kept to the minute. Null until the browser has it. */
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
