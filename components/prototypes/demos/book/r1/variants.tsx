"use client";

import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";
import { contact } from "@/data/contact";
import folder from "@/components/folder/folder.module.css";
import { dayName, LENGTHS, requestLinks, time, useBooking, useMounted } from "./booking";

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const primary = `inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-[opacity,scale] duration-150 ease-out hover:opacity-85 active:scale-[0.97] ${ring}`;
const quiet = `inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-[15px] font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-secondary active:scale-[0.97] ${ring}`;

const Client = ({ height, children }: { height: string; children: ReactNode }) => (useMounted() ? children : <div className={height} />);
const Heading = ({ sub, left }: { sub: string; left?: boolean }) => (
  <div className={left ? "" : "text-center"}>
    <h2 className="text-[28px] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-[34px]">Have something you want built?</h2>
    <p className="mt-2 text-pretty text-muted-foreground">{sub}</p>
  </div>
);

function Actions({ slot, length, zone, about, children }: { slot: Date; length: number; zone: string; about?: string; children?: ReactNode }) {
  const l = requestLinks(slot, length, zone, about);
  return (
    <div>
      {children ?? <p className="mb-3 font-medium text-pretty text-foreground">{l.when}</p>}
      <div className="flex flex-wrap gap-2">
        <a href={l.calendar} target="_blank" rel="noopener noreferrer" className={primary}>Send an invite<ArrowUpRight className="size-4" aria-hidden="true" /><span className="sr-only"> (opens Google Calendar)</span></a>
        <a href={l.email} className={quiet}>Email me instead</a>
      </div>
      <p className="mt-3 text-[13px] text-muted-foreground">Opens Google Calendar with me as a guest. I’ll confirm from there.</p>
    </div>
  );
}
function Lengths({ value, set }: { value: number; set: (n: number) => void }) {
  return (
    <div role="group" aria-label="Length" className="flex rounded-lg bg-secondary p-0.5 text-sm">
      {LENGTHS.map((n) => <button key={n} type="button" aria-pressed={value === n} onClick={() => set(n)} className={`h-8 cursor-pointer rounded-md px-2.5 tabular-nums transition-colors duration-150 ${ring} ${value === n ? "bg-card font-medium text-foreground shadow-[var(--elevation-raised)]" : "text-muted-foreground hover:text-foreground"}`}>{n} min</button>)}
    </div>
  );
}

// 1. Calendar — the reference: a month, then that day's times beside it.
function CalendarInner() {
  const b = useBooking();
  const first = b.days[0].date;
  const last = b.days[b.days.length - 1].date;
  const [month, setMonth] = useState(() => new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1)));
  const shift = (n: number) => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + n, 1)));
  const lead = (month.getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  const atStart = month <= first, atEnd = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1)) > last;
  const nav = `grid size-9 cursor-pointer place-items-center rounded-full text-foreground transition-colors duration-150 hover:bg-secondary disabled:cursor-default disabled:text-muted-foreground/40 disabled:hover:bg-transparent ${ring}`;
  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-[var(--elevation-raised)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <Lengths value={b.length} set={b.setLength} />
        <span className="text-[13px] text-muted-foreground">{b.zone.replace("_", " ")} time</span>
      </div>
      <div className="grid sm:grid-cols-[1fr_13.5rem]">
        <div className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <p aria-live="polite" className="pl-1 font-semibold text-foreground">{dayName(month, { month: "long" })} <span className="font-normal text-muted-foreground">{month.getUTCFullYear()}</span></p>
            <span className="flex"><button type="button" aria-label="Previous month" disabled={atStart} onClick={() => shift(-1)} className={nav}><ChevronLeft className="size-4" /></button><button type="button" aria-label="Next month" disabled={atEnd} onClick={() => shift(1)} className={nav}><ChevronRight className="size-4" /></button></span>
          </div>
          <div aria-hidden="true" className="grid grid-cols-7 pb-1 text-center text-xs text-muted-foreground">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div>
          {/* Six rows always, so changing month never moves the page. */}
          <div className="grid grid-cols-7 grid-rows-[repeat(6,2.75rem)] gap-1">
            {Array.from({ length: total }, (_, i) => {
              const date = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), i + 1));
              const key = date.toISOString().slice(0, 10);
              const open = b.days.some((d) => d.key === key), on = b.day.key === key;
              return (
                <button key={key} type="button" disabled={!open} aria-pressed={on} aria-label={dayName(date, { weekday: "long", day: "numeric", month: "long" })} onClick={() => b.setDay(key)} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
                  className={`${folder.folder} rounded-lg text-[15px] tabular-nums transition-colors duration-150 ${ring} ${on ? "bg-foreground font-medium text-background" : open ? "cursor-pointer bg-(--f-front) font-medium text-(--f-ink) hover:bg-(--f-back)" : "text-muted-foreground/45"}`}>{i + 1}</button>
              );
            })}
          </div>
        </div>
        <div className="border-border p-4 max-sm:border-t sm:border-l sm:p-5">
          <p className="mb-3 font-semibold text-foreground">{dayName(b.day.date, { weekday: "short" })} <span className="font-normal text-muted-foreground">{dayName(b.day.date, { day: "numeric", month: "short" })}</span></p>
          <div className="grid gap-1.5 max-sm:grid-cols-4 sm:max-h-[19.5rem] sm:overflow-y-auto sm:overscroll-contain sm:[scrollbar-width:thin]">
            {b.day.slots.map((s) => { const on = b.slot?.getTime() === s.getTime(); return <button key={+s} type="button" aria-pressed={on} onClick={() => b.setSlot(s)} className={`h-10 shrink-0 cursor-pointer rounded-lg text-[15px] tabular-nums transition-colors duration-150 ${ring} focus-visible:-outline-offset-2 ${on ? "bg-foreground font-medium text-background" : "bg-secondary text-foreground hover:bg-border"}`}>{time(s, b.zone)}</button>; })}
          </div>
        </div>
      </div>
      <div className="grid min-h-40 items-center border-t border-border px-4 py-4 sm:min-h-36 sm:px-5">
        {b.slot ? <Actions slot={b.slot} length={b.length} zone={b.zone} /> : <p className="text-center text-muted-foreground">Pick a time and I’ll get an invite.</p>}
      </div>
    </div>
  );
}
export const Calendar = () => <div className="space-y-8"><Heading sub="Pick a time for a short call." /><Client height="h-[640px]"><CalendarInner /></Client></div>;

// 2. Week — five days, three times each. Everything on offer is visible at once.
function WeekInner() {
  const b = useBooking();
  const cut = (d: (typeof b.days)[number]) => [0, 0.5, 1].map((t) => d.slots[Math.round(t * (d.slots.length - 1))]);
  return (
    <div>
      <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
        {b.days.slice(0, 5).map((d) => (
          <div key={d.key} className="min-w-0">
            <p className="mb-2 border-b border-border pb-2 text-sm"><span className="block text-muted-foreground">{dayName(d.date, { weekday: "short" })}</span><span className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">{d.date.getUTCDate()}</span></p>
            <div className="grid gap-1.5">
              {cut(d).map((s) => { const on = b.slot?.getTime() === s.getTime(); return <button key={+s} type="button" aria-pressed={on} aria-label={`${dayName(d.date, { weekday: "long", day: "numeric", month: "long" })}, ${time(s, b.zone)}`} onClick={() => b.setSlot(s)} className={`${folder.folder} h-11 cursor-pointer rounded-lg text-[15px] font-medium tabular-nums transition-colors duration-150 ${ring} ${on ? "bg-foreground text-background" : "bg-(--f-front) text-(--f-ink) hover:bg-(--f-back)"}`}>{time(s, b.zone)}</button>; })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 min-h-36">{b.slot ? <Actions slot={b.slot} length={30} zone={b.zone} /> : <p className="text-sm text-muted-foreground">30 minutes, {b.zone.replace("_", " ")} time. Nothing fits? <a href={`mailto:${contact.email}`} className={`text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground ${ring}`}>Email me</a>.</p>}</div>
    </div>
  );
}
export const Week = () => <div className="space-y-7"><Heading left sub="These are my next five open days." /><Client height="h-[380px]"><WeekInner /></Client></div>;

// 3. Sentence — no grid. You finish a sentence, and the sentence is the invite.
const TOPICS = ["an iOS app", "a design system", "a website", "a role on your team", "something else"];
function Blank({ label, value, set, options }: { label: string; value: string; set: (v: string) => void; options: [string, string][] }) {
  const shown = options.find(([v]) => v === value)?.[1];
  return (
    <span className={`${folder.folder} relative inline-block rounded-[0.28em] bg-(--f-front) px-[0.3em] whitespace-nowrap text-(--f-ink) transition-colors duration-150 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring hover:bg-(--f-back)`}>
      {shown}
      <svg viewBox="0 0 10 6" aria-hidden="true" className="ml-[0.28em] inline-block w-[0.42em] align-[0.14em]"><path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {/* The real control, invisible on top, so phones open their own picker. */}
      <select aria-label={label} value={value} onChange={(e) => set(e.target.value)} className="absolute inset-0 w-full cursor-pointer opacity-0">{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </span>
  );
}
function SentenceInner() {
  const b = useBooking();
  const [topic, setTopic] = useState(TOPICS[0]);
  const slot = b.slot ?? b.day.slots[0];
  return (
    <div>
      <p className="text-[25px] leading-[1.6] font-medium tracking-[-0.022em] text-pretty text-foreground sm:text-[30px]">
        Let’s talk about <Blank label="Topic" value={topic} set={setTopic} options={TOPICS.map((t) => [t, t])} /> for{" "}
        <Blank label="Length" value={String(b.length)} set={(v) => b.setLength(+v)} options={LENGTHS.map((n) => [String(n), `${n} minutes`])} /> on{" "}
        <Blank label="Day" value={b.day.key} set={b.setDay} options={b.days.map((d) => [d.key, dayName(d.date)])} /> at{" "}
        <Blank label="Time" value={String(+slot)} set={(v) => b.setSlot(new Date(+v))} options={b.day.slots.map((s) => [String(+s), time(s, b.zone)])} />.
      </p>
      <div className="mt-7"><Actions slot={slot} length={b.length} zone={b.zone} about={`Call with Awan about ${topic}`}><span className="sr-only">Times are in {b.zone}</span></Actions></div>
    </div>
  );
}
export const Sentence = () => <><h2 className="mb-3 text-sm font-semibold text-foreground">Book a call</h2><Client height="h-[300px]"><SentenceInner /></Client></>;

// 4. Letter — no booking at all. A question, and the shortest way to answer it.
export function Letter() {
  const [copied, setCopied] = useState(false);
  const linkedin = contact.links.find((l) => l.label === "LinkedIn")!.href;
  return (
    <div className="py-6 text-center">
      <Heading sub="Tell me about it. A few lines are enough." />
      <a href={`mailto:${contact.email}`} className={`mt-7 inline-block rounded-sm text-lg font-medium text-foreground underline decoration-foreground/25 underline-offset-[6px] transition-[text-decoration-color] duration-150 hover:decoration-foreground sm:text-xl ${ring}`}>{contact.email}</a>
      <div className="mt-4 flex justify-center gap-1">
        <button type="button" className={quiet} onClick={async () => { await navigator.clipboard.writeText(contact.email); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>{copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}<span className="min-w-[3.1em] text-left" aria-live="polite">{copied ? "Copied" : "Copy"}</span></button>
        <a href={linkedin} target="_blank" rel="noopener noreferrer" className={quiet}>LinkedIn<ArrowUpRight className="size-4" aria-hidden="true" /><span className="sr-only"> (opens in new tab)</span></a>
      </div>
    </div>
  );
}
