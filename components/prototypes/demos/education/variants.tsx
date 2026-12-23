"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog";

export type School = { institution: string; degree: string; location: string; period: string; description: string[] };

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500";
const spring = { type: "spring", bounce: 0, duration: 0.4 } as const;

/** What each school is known by here: a short name, its mark, its colour and the one fact that matters. */
const LOOK: Record<string, { short: string; mark: string; ratio: number; bg: string; fg: string; fact: string; factLabel: string; big: string }> = {
  "Apple Developer Academy": {
    short: "Apple Developer Academy",
    mark: "apple-developer-academy",
    ratio: 0.84,
    bg: "linear-gradient(160deg, oklch(0.3 0.01 260), oklch(0.18 0.01 260))",
    fg: "white",
    fact: "1 of 100 scholars, first cohort",
    factLabel: "Scholarship",
    big: "1/100",
  },
  "Institut Teknologi Sepuluh Nopember": {
    short: "ITS Surabaya",
    mark: "its",
    ratio: 1.84,
    bg: "linear-gradient(160deg, oklch(0.5 0.14 258), oklch(0.36 0.13 262))",
    fg: "white",
    fact: "Cum Laude, GPA 3.73",
    factLabel: "Graduated",
    big: "3.73",
  },
};
const lookOf = (s: School) => LOOK[Object.keys(LOOK).find((k) => s.institution.startsWith(k))!];
const years = (period: string) => {
  const ys = period.match(/\d{4}/g) ?? [];
  return ys[0] === ys.at(-1) ? ys[0] : `${ys[0]}–${ys.at(-1)}`;
};
/** How far through it is, today: 1 when it's over. */
function progress(period: string) {
  const [a, b] = period.split(/\s+-\s+/).map((p) => new Date(`1 ${p}`));
  const now = Date.now();
  return Math.max(0, Math.min(1, (now - +a) / (+b - +a)));
}
function Mark({ s, size, color }: { s: School; size: number; color: string }) {
  const l = lookOf(s);
  const w = Math.min(size * 1.6, size * l.ratio);
  return (
    <span
      aria-hidden="true"
      className="block shrink-0 [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
      style={{ width: w, height: w / l.ratio, background: color, maskImage: `url(/experience/marks/${l.mark}.svg)` }}
    />
  );
}
function MoreLinks() {
  return (
    <p className="mt-3 text-sm text-muted-foreground">
      More:{" "}
      <Link href="/skills" className={`inline-flex min-h-11 items-center text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground ${ring}`}>
        Skills
      </Link>
      {" · "}
      <Link href="/certificate" className={`inline-flex min-h-11 items-center text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground ${ring}`}>
        Certificates
      </Link>
    </p>
  );
}

// ——— 1. Now ———
export function Now({ schools }: { schools: School[] }) {
  return (
    <>
      <ul className="border-t border-border">
        {schools.map((s) => (
          <li key={s.institution} className="grid grid-cols-[5.25rem_1fr] gap-x-3 border-b border-border py-3 sm:grid-cols-[6rem_1fr]">
            <span className="pt-px text-sm whitespace-nowrap text-muted-foreground tabular-nums">{years(s.period)}</span>
            <div className="min-w-0">
              <h3 className="text-sm font-medium text-foreground">{s.degree}</h3>
              <p className="text-sm text-muted-foreground">{s.institution}</p>
            </div>
          </li>
        ))}
      </ul>
      <MoreLinks />
    </>
  );
}

// ——— Passes: one front, one back, four ways to reach the back ———

const passShadow = "shadow-[0_1px_2px_rgb(0_0_0/0.2),0_10px_24px_-10px_rgb(0_0_0/0.45)]";

function Front({ s, hint }: { s: School; hint: string }) {
  const l = lookOf(s);
  return (
    <>
      <span className="flex items-center gap-2.5">
        <Mark s={s} size={22} color="white" />
        <span className="text-[15px] font-semibold">{l.short}</span>
        <span className="ml-auto shrink-0 text-[12px] whitespace-nowrap text-white/70 tabular-nums">{years(s.period)}</span>
      </span>
      <span className="mt-auto block pt-6 text-[11px] tracking-[0.04em] text-white/65 uppercase">{l.factLabel}</span>
      <span className="block text-[22px] leading-tight font-semibold tracking-[-0.01em] text-balance">{l.fact}</span>
      <span className="mt-3 flex items-end justify-between gap-3 border-t border-white/15 pt-2.5">
        <span className="min-w-0 text-[13px] leading-snug text-white/85">{s.degree.split(",")[0]}</span>
        <span className="shrink-0 text-[12px] text-white/60">{hint}</span>
      </span>
    </>
  );
}
/** Everything, nothing cut: the degree, where, and every line of the description. */
function Details({ s, tone = "light" }: { s: School; tone?: "light" | "page" }) {
  const strong = tone === "light" ? "text-white" : "text-foreground";
  const soft = tone === "light" ? "text-white/70" : "text-muted-foreground";
  const body = tone === "light" ? "text-white/88" : "text-foreground/85";
  return (
    <>
      <span className={`block text-[14px] leading-snug font-semibold text-pretty ${strong}`}>{s.degree}</span>
      <span className={`mt-0.5 block text-[12px] ${soft}`}>
        {s.location} · {s.period.replace(" - ", " – ")}
      </span>
      <ul className={`mt-3 space-y-2 text-[13px] leading-[1.45] text-pretty ${body}`}>
        {s.description.map((d) => (
          <li key={d} className="flex gap-2">
            <span aria-hidden="true" className={`mt-[0.55em] size-1 shrink-0 rounded-full ${tone === "light" ? "bg-white/50" : "bg-foreground/35"}`} />
            {d}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Turned over in 2D: narrows to its edge, the side changes, widens back. (A 3D flip showed both sides in Safari.) */
function useTurn() {
  const [back, setBack] = useState(false);
  const [turn, setTurn] = useState(0);
  const still = useReducedMotion();
  const flip = () => {
    setTurn((t) => t + 1);
    setTimeout(() => setBack((b) => !b), still ? 0 : 190);
  };
  const motionProps = {
    initial: false as const,
    animate: turn && !still ? { scaleX: [1, 0.03, 1], scaleY: [1, 0.97, 1] } : {},
    transition: { duration: 0.38, times: [0, 0.5, 1], ease: [0.45, 0, 0.55, 1] as const },
  };
  return { back, flip, turn, motionProps, still };
}

/** 1. Flip: the pass as it is now, a fixed height, so the back cuts the text off. */
function FlipPass({ s }: { s: School }) {
  const { back, flip, turn, motionProps } = useTurn();
  const l = lookOf(s);
  return (
    <button type="button" aria-pressed={back} onClick={flip} className={`block w-full touch-manipulation rounded-[18px] text-left ${ring}`}>
      <motion.span key={turn} {...motionProps} className={`relative flex h-[208px] flex-col overflow-hidden rounded-[18px] p-4 text-white ${passShadow}`} style={{ background: l.bg }}>
        {back ? <Details s={s} /> : <Front s={s} hint="Tap for more" />}
      </motion.span>
    </button>
  );
}

/** 2. Grow: turned over, the pass grows to fit its back, and shrinks again on the way round. */
function GrowPass({ s }: { s: School }) {
  const { back, flip, turn, motionProps, still } = useTurn();
  const l = lookOf(s);
  const [inner, setInner] = useState<HTMLSpanElement | null>(null);
  const [h, setH] = useState<number | "auto">("auto");
  useLayoutEffect(() => {
    if (!inner) return;
    const read = () => setH(Math.max(208, inner.offsetHeight + 32));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(inner);
    return () => watch.disconnect();
  }, [inner]);
  return (
    <button type="button" aria-pressed={back} onClick={flip} className={`block w-full touch-manipulation rounded-[18px] text-left ${ring}`}>
      <motion.span
        animate={{ height: h }}
        transition={still ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.45 }}
        className={`block overflow-hidden rounded-[18px] ${passShadow}`}
        style={{ background: l.bg }}
      >
        <motion.span key={turn} {...motionProps} className="block origin-center p-4 text-white">
          <span ref={setInner} className="flex min-h-[176px] flex-col">
            {back ? <Details s={s} /> : <Front s={s} hint="Tap for more" />}
          </span>
        </motion.span>
      </motion.span>
    </button>
  );
}

/** 3. Drawer: the pass stays; the details slide out from under it, like a receipt. */
function DrawerPass({ s }: { s: School }) {
  const [open, setOpen] = useState(false);
  const l = lookOf(s);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`relative z-[1] block w-full touch-manipulation rounded-[18px] text-left transition-[scale] duration-150 ease-out active:scale-[0.98] ${ring}`}
      >
        <span className={`flex h-[208px] flex-col rounded-[18px] p-4 text-white ${passShadow}`} style={{ background: l.bg }}>
          <Front s={s} hint={open ? "Hide details" : "Details"} />
        </span>
      </button>
      {/* grid-rows 0fr→1fr: the panel takes exactly its own height, and the page moves with it. */}
      <div className={`-mt-4 grid transition-[grid-template-rows] duration-[380ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden" inert={!open}>
          <div
            className={`mx-2 rounded-b-[16px] border-t-2 border-dashed border-black/10 bg-white px-4 pt-7 pb-4 shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_4px_12px_-6px_rgb(0_0_0/0.2)] transition-[opacity,translate] duration-[380ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none dark:border-white/10 dark:bg-zinc-900 ${open ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0"}`}
          >
            <Details s={s} tone="page" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** 4. Sheet: the pass opens into a sheet with everything in it. Escape or a tap outside closes it. */
function SheetPass({ s }: { s: School }) {
  const [open, setOpen] = useState(false);
  const l = lookOf(s);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={`block w-full touch-manipulation rounded-[18px] text-left transition-[scale] duration-150 ease-out active:scale-[0.98] ${ring}`}>
        <span className={`flex h-[208px] flex-col rounded-[18px] p-4 text-white ${passShadow}`} style={{ background: l.bg }}>
          <Front s={s} hint="Details" />
        </span>
      </DialogTrigger>
      <DialogBackdrop className="bg-black/30 backdrop-blur-[2px] transition-opacity duration-250 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/55" />
      <DialogContent className="w-[min(26rem,calc(100%-1.5rem))] gap-0 overflow-hidden rounded-[24px] border-0 bg-white p-0 text-left shadow-[0_24px_60px_-12px_rgb(0_0_0/0.45)] transition-[opacity,scale,translate] duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:duration-[180ms] data-[starting-style]:translate-y-4 data-[starting-style]:scale-[0.96] data-[starting-style]:opacity-0 motion-reduce:transition-none dark:bg-zinc-900">
        <div className="flex h-[188px] flex-col p-4 text-white" style={{ background: l.bg }}>
          <Front s={s} hint="" />
        </div>
        <div className="max-h-[50dvh] overflow-y-auto overscroll-contain p-4">
          <DialogTitle className="sr-only">{l.short}</DialogTitle>
          <Details s={s} tone="page" />
          <DialogClose className={`mt-4 flex h-11 w-full items-center justify-center rounded-[14px] bg-secondary text-[15px] font-medium transition-[scale] duration-150 ease-out active:scale-[0.98] ${ring}`}>Done</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Passes({ schools, P }: { schools: School[]; P: (props: { s: School }) => React.ReactNode }) {
  return (
    <>
      <ul className="grid items-start gap-3 sm:grid-cols-2">
        {schools.map((s) => (
          <li key={s.institution}>
            <P s={s} />
          </li>
        ))}
      </ul>
      <MoreLinks />
    </>
  );
}
export const Flip = ({ schools }: { schools: School[] }) => <Passes schools={schools} P={FlipPass} />;
export const Grow = ({ schools }: { schools: School[] }) => <Passes schools={schools} P={GrowPass} />;
export const Drawer = ({ schools }: { schools: School[] }) => <Passes schools={schools} P={DrawerPass} />;
export const Sheet = ({ schools }: { schools: School[] }) => <Passes schools={schools} P={SheetPass} />;

// ——— 3. Widgets ———
/** Activity-style ring: how far through the programme, today. */
function Ring({ value, color }: { value: number; color: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const still = useReducedMotion();
  return (
    <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden="true">
      <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeOpacity="0.2" strokeWidth="8" />
      <motion.circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: still ? c * (1 - value) : c }}
        animate={{ strokeDashoffset: c * (1 - value) }}
        transition={still ? { duration: 0 } : { duration: 1.1, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
      />
    </svg>
  );
}
const widget = "relative overflow-hidden rounded-[22px] p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_3px_rgb(0_0_0/0.06)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]";
export function Widgets({ schools }: { schools: School[] }) {
  const [academy, its] = schools;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* Big number: the GPA. */}
        <div className={`${widget} col-span-1 bg-[oklch(0.45_0.14_260)] text-white`}>
          <p className="text-[12px] font-semibold text-white/75">{lookOf(its).short}</p>
          <p className="mt-2 text-[44px] leading-none font-semibold tracking-[-0.03em] tabular-nums">3.73</p>
          <p className="mt-1.5 text-[13px] font-medium">Cum Laude</p>
          <p className="text-[12px] text-white/70">Computer Science, {years(its.period)}</p>
        </div>
        {/* Big number: the scholarship. */}
        <div className={`${widget} col-span-1 bg-zinc-900 text-white dark:bg-zinc-800`}>
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-white/75">
            <Mark s={academy} size={12} color="white" />
            Academy
          </p>
          <p className="mt-2 text-[44px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
            1<span className="text-white/45">/100</span>
          </p>
          <p className="mt-1.5 text-[13px] font-medium">One of 100 scholars</p>
          <p className="text-[12px] text-white/70">First cohort, {years(academy.period)}</p>
        </div>
        {/* Rings: how far through each, today. */}
        <div className={`${widget} col-span-2 bg-white dark:bg-zinc-900`}>
          <p className="text-[12px] font-semibold text-muted-foreground">Completed</p>
          <ul className="mt-2.5 space-y-2.5">
            {[academy, its].map((s, i) => {
              const v = progress(s.period);
              const color = i ? "oklch(0.6 0.17 255)" : "oklch(0.72 0.18 150)";
              return (
                <li key={s.institution} className="flex items-center gap-3">
                  <Ring value={v} color={color} />
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-foreground">{lookOf(s).short}</p>
                    <p className="truncate text-[12px] text-muted-foreground">{s.degree.split(",")[0]}</p>
                    <p className="text-[12px] text-muted-foreground tabular-nums">
                      {v >= 1 ? "Done" : `${Math.round(v * 100)}% through`} · {years(s.period)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <MoreLinks />
    </>
  );
}

// ——— 4. List ———
/** Settings-style: each school opens in place; Skills and Certificates are rows in the same group. */
export function List({ schools }: { schools: School[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const still = useReducedMotion();
  const row = "flex min-h-[60px] w-full items-center gap-3 px-3.5 text-left";
  return (
    <div className="overflow-hidden rounded-[14px] bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_3px_rgb(0_0_0/0.05)] dark:bg-zinc-900 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.09)]">
      <ul className="divide-y divide-zinc-200 dark:divide-white/10">
        {schools.map((s) => {
          const l = lookOf(s);
          const isOpen = open === s.institution;
          return (
            <li key={s.institution}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.institution)} className={`${row} ${ring}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-[9px]" style={{ background: l.bg }}>
                  <Mark s={s} size={18} color="white" />
                </span>
                <span className="min-w-0 flex-1 py-2.5">
                  <span className="block truncate text-[15px] font-medium text-foreground">{s.degree.split(",")[0]}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">{l.short}</span>
                </span>
                <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{years(s.period)}</span>
                <ChevronRight aria-hidden="true" className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out ${isOpen ? "rotate-90" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={still ? { duration: 0 } : spring} className="overflow-hidden">
                    <ul className="space-y-1.5 px-3.5 pb-3.5 pl-[62px] text-[13px] leading-snug text-muted-foreground">
                      <li className="font-medium text-foreground">{l.fact}</li>
                      {s.description.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
        {[
          ["Skills", "/skills"],
          ["Certificates", "/certificate"],
        ].map(([label, href]) => (
          <li key={href}>
            <Link href={href} className={`${row} min-h-11 text-[15px] text-foreground hover:bg-zinc-50 dark:hover:bg-white/5 ${ring}`}>
              <span className="flex-1">{label}</span>
              <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
