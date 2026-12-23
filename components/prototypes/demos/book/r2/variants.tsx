"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import folder from "@/components/folder/folder.module.css";
import type { Booking, Field } from "./booking";
import { Actions, Caret, Chip, ring, Sentence, useFill, useSpring } from "./kit";

const coarse = "(pointer: coarse)";
const useCoarse = () => useSyncExternalStore((f) => { const m = matchMedia(coarse); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => matchMedia(coarse).matches, () => false);
function useAway(open: boolean, ref: React.RefObject<HTMLElement | null>, close: () => void) {
  const c = useRef(close);
  useEffect(() => { c.current = close; });
  useEffect(() => {
    if (!open) return;
    const down = (e: globalThis.PointerEvent) => !ref.current?.contains(e.target as Node) && c.current();
    addEventListener("pointerdown", down);
    return () => removeEventListener("pointerdown", down);
  }, [open, ref]);
}
/** Moves a floating panel sideways so it stays on screen. */
function useClamp(open: boolean, ref: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    el.style.marginLeft = "0px";
    const r = el.getBoundingClientRect(), w = el.offsetWidth, mid = r.left + r.width / 2;
    const left = mid - w / 2, over = left + w - (document.documentElement.clientWidth - 16);
    el.style.marginLeft = `${over > 0 ? -over : left < 16 ? 16 - left : 0}px`;
  }, [open, ref]);
}
const Whole = ({ book, dim, blank }: { book: Booking; dim?: boolean; blank: (f: Field) => React.ReactNode }) => <><Sentence book={book} dim={dim} blank={blank} /><Actions book={book} /></>;

// 1. Menu — a list under the word. It grows from the cursor, and the highlight follows the pointer.
function MenuBlank({ field }: { field: Field }) {
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState<number | null>(null);
  const wrap = useRef<HTMLSpanElement>(null), pop = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null);
  const y = useMotionValue(0);
  const inside = useRef(false);
  const [origin, setOrigin] = useState("50%");
  const fill = useFill(), spring = useSpring(), id = useId(), touch = useCoarse(), still = useReducedMotion();
  const close = () => { setOpen(false); setOver(null); inside.current = false; };
  useAway(open, wrap, close);
  useClamp(open, pop);
  useLayoutEffect(() => {
    if (!open) return;
    const row = list.current!.children[field.index] as HTMLElement;
    list.current!.scrollTop = row.offsetTop - list.current!.clientHeight / 2 + row.offsetHeight / 2;
  }, [open, field.index]);
  const aim = (i: number, jump: boolean) => {
    const row = list.current!.querySelectorAll<HTMLElement>("[role=option]")[i];
    setOver(i);
    if (jump || still) y.set(row.offsetTop); else animate(y, row.offsetTop, spring(0.22));
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) { e.preventDefault(); close(); return; }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      if (!open) { setOrigin("50%"); setOpen(true); requestAnimationFrame(() => aim(field.index, true)); return; }
      const i = Math.min(field.options.length - 1, Math.max(0, (over ?? field.index) + step));
      aim(i, true);
      list.current!.querySelectorAll("[role=option]")[i].scrollIntoView({ block: "nearest" });
    }
    if ((e.key === "Enter" || e.key === " ") && open) { e.preventDefault(); field.pick(over ?? field.index, "key"); close(); }
  };
  return (
    <span ref={wrap} className={`relative inline-block ${open ? "z-20" : ""}`}>
      <Chip field={field} fill={fill} lit={open} onPointerEnter={fill.onPointerEnter} onPointerLeave={fill.onPointerLeave} onKeyDown={keys}
        role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={`${field.label}: ${field.options[field.index].text}`} aria-activedescendant={open && over !== null ? `${id}-${over}` : undefined}
        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setOrigin(e.detail ? `${e.clientX - r.left}px` : "50%"); if (open) close(); else setOpen(true); }}>
        <Caret open={open} />
      </Chip>
      {/* On a phone the system's own picker beats any menu drawn here. */}
      {touch && <select aria-label={field.label} value={field.index} onChange={(e) => field.pick(+e.target.value)} className="absolute inset-0 w-full cursor-pointer text-base opacity-0">{field.options.map((o, i) => <option key={o.value} value={i}>{o.text}</option>)}</select>}
      <AnimatePresence>
        {open && !touch && (
          <motion.div ref={pop} initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: still ? 1 : 0.98, transition: { duration: 0.12 } }} transition={spring(0.26)}
            style={{ transformOrigin: `${origin} 0px` }} className="absolute top-[calc(100%+6px)] left-0 min-w-full rounded-xl bg-popover p-1 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_10px_-2px_rgb(0_0_0/0.08),0_18px_36px_-12px_rgb(0_0_0/0.25)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]">
            <ul ref={list} id={id} role="listbox" aria-label={field.label} onPointerLeave={() => { inside.current = false; setOver(null); }} className="relative max-h-64 overflow-y-auto overscroll-contain text-base font-normal tracking-normal [scrollbar-width:thin]">
              <motion.li aria-hidden="true" role="presentation" style={{ y }} className={`${folder.folder} pointer-events-none absolute inset-x-0 top-0 h-10 rounded-lg bg-(--f-front) transition-opacity duration-150 ${over === null ? "opacity-0" : ""}`} />
              {field.options.map((o, i) => (
                <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === field.index} onPointerMove={(e) => { if (e.pointerType === "mouse" && over !== i) { aim(i, !inside.current); inside.current = true; } }} onClick={() => { field.pick(i); close(); }}
                  className={`${folder.folder} relative flex h-10 cursor-pointer items-center justify-between gap-4 rounded-lg px-3 whitespace-nowrap tabular-nums transition-colors duration-100 ${over === i ? "text-(--f-ink)" : "text-foreground"}`}>
                  {o.text}
                  {i === field.index && <svg viewBox="0 0 12 10" aria-hidden="true" className="w-3"><path d="m1 5 3.500 3.500L11 1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
export const Menu = ({ book }: { book: Booking }) => <Whole book={book} blank={(f) => <MenuBlank key={f.id} field={f} />} />;

// 2. Scrub — the word is a slider. Drag it sideways, or click its left or right half to step.
const STEP = 24, TICK = 9;
function ScrubBlank({ field }: { field: Field }) {
  const fill = useFill(), spring = useSpring(), still = useReducedMotion();
  const x = useMotionValue(0), ruler = useMotionValue(-field.index * TICK);
  const drag = useRef<{ x: number; index: number; moved: boolean } | null>(null);
  const [side, setSide] = useState(0);
  const [busy, setBusy] = useState(false);
  const last = field.options.length - 1;
  useEffect(() => { const a = animate(ruler, -field.index * TICK, still || field.how === "key" ? { duration: 0 } : spring(0.25)); return () => a.stop(); }, [field.index]); // eslint-disable-line react-hooks/exhaustive-deps
  const refuse = (d: number) => { if (!still) { x.set(d * 5); animate(x, 0, spring(0.4, 0.5)); } };
  const step = (d: number, how: "pointer" | "key") => { const to = field.index + d; if (to < 0 || to > last) refuse(d); else field.pick(to, how); };
  const half = (e: PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? -1 : 1; };
  const down = (e: PointerEvent) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, index: field.index, moved: false }; };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) { if (e.pointerType === "mouse") setSide(half(e)); return; }
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 5) return;
    if (!d.moved) { d.moved = true; setBusy(true); }
    const raw = d.index + dx / STEP;
    field.pick(Math.round(raw));
    // Past either end the word gives a little, then springs back.
    const past = raw < 0 ? raw : raw > last ? raw - last : 0;
    x.set((past * STEP * 60 * 0.55) / (60 + 0.55 * Math.abs(past * STEP)));
  };
  const up = (e: PointerEvent) => { const d = drag.current; drag.current = null; setBusy(false); if (d && !d.moved && e.type === "pointerup") step(half(e), "pointer"); if (x.get()) animate(x, 0, spring(0.4, 0.25)); };
  const keys = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (d) { e.preventDefault(); step(d, "key"); }
    if (e.key === "Home") { e.preventDefault(); field.pick(0, "key"); }
    if (e.key === "End") { e.preventDefault(); field.pick(last, "key"); }
  };
  const arrow = (s: number) => <svg viewBox="0 0 6 10" aria-hidden="true" className={`w-[0.22em] transition-opacity duration-150 ${s > 0 ? "-scale-x-100" : ""} ${(s < 0 ? field.index === 0 : field.index === last) ? "opacity-15" : side === s ? "" : "opacity-40"}`}><path d="M5 1 1 5l4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return (
    <motion.span style={{ x }} className={`relative inline-block ${busy ? "z-20" : ""}`}>
      <span role="slider" tabIndex={0} aria-label={field.label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={field.index} aria-valuetext={field.options[field.index].text} onKeyDown={keys} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerEnter={fill.onPointerEnter} onPointerLeave={(e) => { fill.onPointerLeave(e); setSide(0); }} className={`group block cursor-ew-resize touch-pan-y rounded-[0.28em] select-none ${ring}`}>
        <Chip field={{ ...field, options: field.options }} fill={fill} lit={busy} tabIndex={-1} aria-hidden="true" className="pointer-events-none px-[0.68em]" />
      </span>
      {/* A ruler of every option, with this one under the mark. */}
      <span aria-hidden="true" className={`pointer-events-none absolute top-[calc(100%-2px)] left-1/2 h-3 w-28 -translate-x-1/2 overflow-hidden transition-opacity duration-200 [mask-image:linear-gradient(to_right,transparent,#000_35%,#000_65%,transparent)] ${busy || side ? "" : "opacity-0"}`}>
        <motion.span style={{ x: ruler }} className="absolute top-1 left-1/2 flex">{field.options.map((o, i) => <span key={o.value} style={{ left: i * TICK - 1 }} className={`absolute h-1.5 w-0.5 rounded-full transition-colors duration-150 ${i === field.index ? "bg-foreground" : "bg-foreground/25"}`} />)}</motion.span>
      </span>
      <span aria-hidden="true" className={`${folder.folder} pointer-events-none absolute inset-0 flex items-center justify-between px-[0.24em] text-(--f-ink)`}>{arrow(-1)}{arrow(1)}</span>
    </motion.span>
  );
}
export const Scrub = ({ book }: { book: Booking }) => <Whole book={book} blank={(f) => <ScrubBlank key={f.id} field={f} />} />;

// 3. Wheel — the word turns into a drum, in place, and the rest of the sentence steps back.
const ROW = 44;
function Drum({ field, close }: { field: Field; close: (i: number, how: "pointer" | "key") => void }) {
  const box = useRef<HTMLDivElement>(null), scroll = useRef<HTMLDivElement>(null);
  const spring = useSpring(), still = useReducedMotion();
  const now = () => Math.round(scroll.current!.scrollTop / ROW);
  const paint = () => {
    const s = scroll.current!;
    [...s.querySelectorAll<HTMLElement>("[role=option]")].forEach((row, i) => {
      const d = i - s.scrollTop / ROW;
      row.style.transform = Math.abs(d) > 3 ? "" : `perspective(420px) rotateX(${-d * 22}deg) scale(${1 - Math.min(0.22, Math.abs(d) * 0.07)})`;
      row.style.opacity = String(Math.max(0, 1 - Math.abs(d) * 0.36));
      row.setAttribute("aria-selected", String(Math.round(Math.abs(d)) === 0));
    });
  };
  const paintRef = useRef(paint);
  useLayoutEffect(() => { scroll.current!.scrollTop = field.index * ROW; paintRef.current(); scroll.current!.focus({ preventScroll: true }); }, [field.index]);
  useClamp(true, box);
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; });
  useAway(true, box, () => close(now(), "pointer"));
  const keys = (e: KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); scroll.current!.scrollTo({ top: (now() + d) * ROW, behavior: "instant" }); }
    if (["Enter", " ", "Tab"].includes(e.key)) { if (e.key !== "Tab") e.preventDefault(); close(now(), "key"); }
    if (e.key === "Escape") { e.preventDefault(); close(field.index, "key"); }
  };
  return (
    <motion.div ref={box} initial={still ? { opacity: 0 } : { opacity: 0, scaleY: 0.4, scaleX: 0.96 }} animate={{ opacity: 1, scaleX: 1, scaleY: 1 }} exit={still ? { opacity: 0 } : { opacity: 0, scaleY: 0.6, transition: { duration: 0.14 } }} transition={spring(0.34, 0.12)} style={{ x: "-50%", y: "-50%" }}
      className="absolute top-1/2 left-1/2 z-30 rounded-2xl bg-popover shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_18px_44px_-12px_rgb(0_0_0/0.3)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]">
      <span aria-hidden="true" className={`${folder.folder} absolute inset-x-1.5 top-1/2 h-11 -translate-y-1/2 rounded-lg bg-(--f-front)`} />
      <div ref={scroll} role="listbox" aria-label={field.label} tabIndex={0} onScroll={paint} onKeyDown={keys} style={{ height: ROW * 5, paddingBlock: ROW * 2 }} className={`${folder.folder} relative snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-2xl text-[25px] font-medium tracking-[-0.022em] outline-none [scrollbar-width:none] sm:text-[28px]`}>
        {field.options.map((o, i) => (
          <div key={o.value} role="option" aria-selected={i === field.index} onClick={() => { if (i === now()) close(i, "pointer"); else scroll.current!.scrollTo({ top: i * ROW, behavior: still ? "instant" : "smooth" }); }} style={{ height: ROW }} className="flex cursor-pointer snap-center items-center justify-center px-5 whitespace-nowrap text-(--f-ink) tabular-nums">{o.text}</div>
        ))}
      </div>
    </motion.div>
  );
}
function WheelBlank({ field, open, setOpen }: { field: Field; open: boolean; setOpen: (o: boolean) => void }) {
  const fill = useFill(), chip = useRef<HTMLButtonElement>(null);
  return (
    <span className={`relative inline-block ${open ? "z-30" : ""}`}>
      <Chip ref={chip} field={field} fill={fill} lit={open} onPointerEnter={fill.onPointerEnter} onPointerLeave={fill.onPointerLeave} aria-haspopup="listbox" aria-expanded={open} aria-label={`${field.label}: ${field.options[field.index].text}`} onClick={() => setOpen(true)} onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); } }} />
      <AnimatePresence>{open && <Drum field={field} close={(i, how) => { field.pick(i, how); setOpen(false); if (how === "key") chip.current?.focus(); }} />}</AnimatePresence>
    </span>
  );
}
export function Wheel({ book }: { book: Booking }) {
  const [open, setOpen] = useState<string | null>(null);
  return <Whole book={book} dim={!!open} blank={(f) => <WheelBlank key={f.id} field={f} open={open === f.id} setOpen={(o) => setOpen((c) => (o ? f.id : c === f.id ? null : c))} />} />;
}

// 4. Tray — one tray under the sentence for all four blanks. It slides the way you're going,
// points at the blank it belongs to, and moves on to the next one when you've chosen.
const ORDER = ["topic", "length", "day", "time"] as const;
export function Tray({ book }: { book: Booking }) {
  const [open, setOpen] = useState<(typeof ORDER)[number] | null>(null);
  const [dir, setDir] = useState(1);
  const root = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const chips = useRef<Record<string, HTMLButtonElement | null>>({});
  const height = useMotionValue(0), notch = useMotionValue(40);
  const spring = useSpring(), still = useReducedMotion(), id = useId();
  const go = (to: typeof open) => { if (to && open) setDir(ORDER.indexOf(to) > ORDER.indexOf(open) ? 1 : -1); setOpen(to); };
  useAway(!!open, root, () => setOpen(null));
  useLayoutEffect(() => {
    const t = still ? { duration: 0 } : spring(0.38);
    const runs = [animate(height, open ? inner.current!.offsetHeight : 0, t)];
    if (open) {
      const a = chips.current[open]!.getBoundingClientRect(), r = root.current!.getBoundingClientRect();
      const x = a.left - r.left + a.width / 2 - 8;
      if (height.get() < 4) notch.set(x); else runs.push(animate(notch, x, t));
    }
    return () => runs.forEach((a) => a.stop());
  }, [open, book.fields.day.index, book.fields.topic.index, book.fields.time.index]); // eslint-disable-line react-hooks/exhaustive-deps
  const field = open ? book.fields[open] : null;
  return (
    <div ref={root} onKeyDown={(e) => { if (e.key === "Escape" && open) { chips.current[open]?.focus(); setOpen(null); } }}>
      <Sentence book={book} blank={(f) => <TrayChip key={f.id} field={f} on={open === f.id} id={id} bind={(el) => { chips.current[f.id] = el; }} toggle={() => go(open === f.id ? null : (f.id as typeof ORDER[number]))} />} />
      <motion.div id={id} style={{ height }} className="relative overflow-hidden">
        <div ref={inner} className="absolute inset-x-0 top-0 pt-3 pb-1">
          <motion.span aria-hidden="true" style={{ x: notch }} className="absolute top-[7px] left-0 size-4 rotate-45 rounded-[3px] bg-card" />
          <div className="relative overflow-hidden rounded-2xl bg-card">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              {field && (
                <motion.div key={field.id} role="radiogroup" aria-label={field.label} custom={dir}
                  variants={{ from: (d: number) => (still ? { opacity: 0 } : { x: d * 36, opacity: 0 }), here: { x: 0, opacity: 1 }, gone: (d: number) => (still ? { opacity: 0 } : { x: d * -36, opacity: 0 }) }} initial="from" animate="here" exit="gone" transition={spring(0.34)} className="flex w-full flex-wrap gap-1 p-2">
                  {field.options.map((o, i) => (
                    <TrayOption key={o.value} text={o.text} on={i === field.index} pick={(how) => {
                      field.pick(i, how);
                      const next = ORDER[ORDER.indexOf(field.id as typeof ORDER[number]) + 1] ?? null;
                      go(next);
                      if (how === "key") chips.current[next ?? field.id]?.focus();
                    }} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
      <Actions book={book} />
    </div>
  );
}
function TrayChip({ field, on, id, bind, toggle }: { field: Field; on: boolean; id: string; bind: (el: HTMLButtonElement | null) => void; toggle: () => void }) {
  const fill = useFill();
  return <Chip ref={bind} field={field} fill={fill} lit={on} onPointerEnter={fill.onPointerEnter} onPointerLeave={fill.onPointerLeave} aria-expanded={on} aria-controls={id} aria-label={`${field.label}: ${field.options[field.index].text}`} onClick={toggle}><Caret open={on} /></Chip>;
}
function TrayOption({ text, on, pick }: { text: string; on: boolean; pick: (how: "pointer" | "key") => void }) {
  const fill = useFill();
  return (
    <button type="button" role="radio" aria-checked={on} onClick={(e) => pick(e.detail ? "pointer" : "key")} onPointerEnter={fill.onPointerEnter} onPointerLeave={fill.onPointerLeave}
      className={`${folder.folder} relative h-11 cursor-pointer overflow-hidden rounded-lg px-3 text-[15px] font-medium tabular-nums transition-[scale] duration-150 ease-out active:scale-[0.97] sm:h-10 ${ring} focus-visible:-outline-offset-2 ${on ? "bg-foreground text-background" : "text-foreground hover:text-(--f-ink)"}`}>
      <span ref={fill.ref} aria-hidden="true" className={`absolute inset-0 transition-[clip-path] duration-[calc(260ms*var(--k))] ease-(--ease-smooth-out) [clip-path:circle(0%_at_50%_50%)] motion-reduce:transition-none ${on ? "" : "bg-(--f-front)"}`} />
      <span className="relative">{text}</span>
    </button>
  );
}
