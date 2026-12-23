"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { Bookmark, Fish, FishOff, Home, LayoutGrid, Moon, Palette, Search, Sun, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { setEffectsOn, useEffectsOn } from "@/components/background-effects";
import { useTheme } from "@/context/theme-context";

export type Mode = "magnify" | "tiles" | "lens";
export type Tune = { size: number; reach: number; settle: number; hop: number; speed: number };
/** What each variant starts at. `reach` is in icons: how far from the pointer the swelling stops. */
export const DEFAULTS: Record<Mode, Tune> = {
  magnify: { size: 1.6, reach: 2.5, settle: 0.22, hop: 0, speed: 1 },
  tiles: { size: 1.9, reach: 3, settle: 0.22, hop: 18, speed: 1 },
  lens: { size: 1.35, reach: 1, settle: 0.28, hop: 0, speed: 1 },
};

const bell = (d: number) => (d < 1 ? Math.cos((d * Math.PI) / 2) ** 2 : 0);

type Item = { id: string; label: string; icon: LucideIcon; tile: string; press: () => void; name?: string; pressed?: boolean };

export function Dock({ mode, tune }: { mode: Mode; tune: Tune }) {
  const still = useReducedMotion();
  const { theme, setTheme } = useTheme();
  const effectsOn = useEffectsOn();
  const [current, setCurrent] = useState("home");
  const nav = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  /** 0 at rest, 1 with the pointer in the dock. The only thing that is animated: the rest follows the pointer. */
  const near = useMotionValue(0);
  const drop = useMotionValue(0);
  const pointer = useRef(0);
  const slots = useRef<{ el: HTMLElement; left: number; width: number; grows: boolean }[]>([]);
  const settings = useRef(tune);
  useEffect(() => { settings.current = tune; });

  const measure = () => {
    slots.current = [...nav.current!.querySelectorAll<HTMLElement>("[data-slot]")].map((el) => ({
      el, left: el.offsetLeft, width: el.offsetWidth, grows: el.dataset.slot !== "line",
    }));
  };

  const draw = () => {
    const all = slots.current;
    if (!all.length) return;
    const on = near.get();
    const x = pointer.current;
    const { size, reach } = settings.current;
    const slot = all[0].width;
    const swell = all.map((s) => (s.grows ? (size - 1) * on * bell(Math.abs(x - s.left - s.width / 2) / (reach * slot)) : 0));
    // A narrow window has no room to spread into.
    const spread = all.reduce((sum, s, i) => sum + s.width * swell[i], 0);
    const fit = mode === "lens" ? 0 : Math.min(1, Math.max(0, (innerWidth - 32 - nav.current!.offsetWidth) / (spread || 1)));
    // How much the dock has grown to the left of a point. Whatever is under the pointer stays under it,
    // because everything is measured from the icons' places at rest, and never from where they've moved to.
    const grown = (p: number) =>
      all.reduce((sum, s, i) => sum + s.width * swell[i] * fit * Math.min(1, Math.max(0, (p - s.left) / s.width)), 0);
    const back = grown(x);
    all.forEach((s, i) => {
      const scale = 1 + swell[i] * (mode === "lens" ? 1 : fit);
      s.el.style.transform = `translateX(${grown(s.left + s.width / 2) - back}px)`;
      const grow = s.el.querySelector<HTMLElement>("[data-grow]");
      if (grow) grow.style.transform = `scale(${scale})`;
      const label = s.el.querySelector<HTMLElement>("[data-label]");
      if (label && mode !== "lens") label.style.translate = `-50% ${-(scale - 1) * s.el.offsetHeight}px`;
    });
    bar.current!.style.left = `${-back}px`;
    bar.current!.style.right = `${back - spread * fit}px`;
    if (lens.current) {
      const fast = Math.min(0.22, Math.abs(drop.getVelocity()) / 5000);
      lens.current.style.opacity = String(on);
      lens.current.style.transform = `translateX(${drop.get()}px) scale(${(0.86 + 0.14 * on) * (1 + fast)}, ${(0.86 + 0.14 * on) * (1 - fast / 2)})`;
    }
  };
  const latest = useRef(draw);
  useEffect(() => { latest.current = draw; });
  useEffect(() => {
    const stop = [near.on("change", () => latest.current()), drop.on("change", () => latest.current())];
    return () => stop.forEach((s) => s());
  }, [near, drop]);

  const go = (to: number) =>
    animate(near, to, { type: "spring", visualDuration: settings.current.settle / settings.current.speed, bounce: 0, velocity: near.getVelocity() });
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || still) return;
    if (near.get() < 0.01) measure();
    pointer.current = e.clientX - nav.current!.getBoundingClientRect().left;
    if (mode === "lens") {
      // Pulled to the nearest icon, but still leaning towards the pointer.
      const icons = slots.current.filter((s) => s.grows);
      const mid = (s: { left: number; width: number }) => s.left + s.width / 2;
      const nearest = icons.reduce((a, b) => (Math.abs(mid(b) - pointer.current) < Math.abs(mid(a) - pointer.current) ? b : a));
      const to = mid(nearest) + Math.max(-10, Math.min(10, (pointer.current - mid(nearest)) * 0.3));
      if (near.get() < 0.01) drop.jump(to);
      else animate(drop, to, { type: "spring", visualDuration: 0.16 / settings.current.speed, bounce: 0.15, velocity: drop.getVelocity() });
    }
    latest.current();
  };

  const nextTheme = theme === "light" ? "dark" : "light";
  const page = (id: string, label: string, icon: LucideIcon, tile: string): Item => ({ id, label, icon, tile, press: () => setCurrent(id) });
  const items: Item[] = [
    page("home", "Home", Home, "from-[#5cd0ee] to-[#00a3c9]"),
    page("projects", "Projects", LayoutGrid, "from-[#6ea8ff] to-[#2f6ff0]"),
    page("art", "Art", Palette, "from-[#ff93b4] to-[#ee4a7f]"),
    page("resources", "Resources", Bookmark, "from-[#ffbe5c] to-[#f38a1c]"),
    {
      id: "search", label: "Search ⌘K", name: "Search", icon: Search, tile: "from-[#b4bac4] to-[#7d8592]",
      press: () => document.querySelector<HTMLElement>("[data-dock] button")?.click(),
    },
    {
      id: "theme", label: nextTheme === "dark" ? "Dark mode" : "Light mode", name: `Switch to ${nextTheme} mode`, icon: theme === "light" ? Moon : Sun,
      tile: theme === "light" ? "from-[#5b5f8d] to-[#2b2d52]" : "from-[#ffd35c] to-[#f5a30f]", press: () => setTheme(nextTheme),
    },
    {
      id: "effects", label: effectsOn ? "Turn off effects" : "Turn on effects", name: "Background effects", icon: effectsOn ? Fish : FishOff,
      tile: effectsOn ? "from-[#5fdcc4] to-[#17a68d]" : "from-[#b4bac4] to-[#7d8592]", press: () => setEffectsOn(!effectsOn), pressed: effectsOn,
    },
  ];

  const tiles = mode === "tiles";
  return (
    <div data-proto-dock className="relative mx-auto w-fit">
      <nav
        ref={nav}
        aria-label="Primary"
        className={`relative flex items-center select-none ${tiles ? "px-1.5 pt-1.5 pb-2.5" : "px-0.5 py-1"}`}
        onPointerEnter={(e) => { if (e.pointerType === "mouse" && !still) { move(e); go(1); } }}
        onPointerMove={move}
        onPointerLeave={() => go(0)}
      >
        <span
          ref={bar}
          aria-hidden="true"
          className={`absolute inset-0 ${tiles
            ? "rounded-[18px] bg-white/55 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.55),0_0_0_1px_rgb(0_0_0/0.07),0_8px_28px_-6px_rgb(0_0_0/0.22)] backdrop-blur-xl backdrop-saturate-150 dark:bg-white/12 dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]"
            : "rounded-full bg-[var(--tabs-bar-bg)] shadow-[var(--elevation-raised)]"}`}
        />
        {mode === "lens" && (
          <span
            ref={lens}
            aria-hidden="true"
            className="pointer-events-none absolute top-1 -left-[26px] h-11 w-[52px] rounded-full bg-white/90 opacity-0 shadow-[inset_0_0_0_1px_rgb(255_255_255),inset_0_-6px_10px_-6px_rgb(0_0_0/0.12),0_0_0_1px_rgb(0_0_0/0.05),0_4px_12px_-2px_rgb(0_0_0/0.2)] dark:bg-white/16 dark:shadow-[inset_0_1px_1px_rgb(255_255_255/0.35),inset_0_0_0_1px_rgb(255_255_255/0.12),0_4px_12px_-2px_rgb(0_0_0/0.6)]"
          />
        )}
        {items.map((item, i) => (
          <Fragment2 key={item.id} line={i === 5} tiles={tiles}>
            <Slot item={item} mode={mode} tune={tune} active={current === item.id} />
          </Fragment2>
        ))}
      </nav>
    </div>
  );
}

function Fragment2({ line, tiles, children }: { line: boolean; tiles: boolean; children: React.ReactNode }) {
  return (
    <>
      {line && <span data-slot="line" aria-hidden="true" className="relative grid w-[9px] shrink-0 place-items-center"><span className={`w-px bg-foreground/15 ${tiles ? "h-9" : "h-5"}`} /></span>}
      {children}
    </>
  );
}

function Slot({ item, mode, tune, active }: { item: Item; mode: Mode; tune: Tune; active: boolean }) {
  const y = useMotionValue(0);
  const still = useReducedMotion();
  const tiles = mode === "tiles";
  const Icon = item.icon;
  return (
    <button
      type="button"
      data-slot="icon"
      aria-label={item.name ?? item.label}
      aria-current={active ? "page" : undefined}
      aria-pressed={item.pressed}
      onClick={() => {
        item.press();
        // The jump an app makes as it opens. From wherever it is, if it's already in the air.
        if (tune.hop && !still)
          animate(y, [null, -tune.hop, 0, -tune.hop * 0.28, 0], { duration: 0.68 / tune.speed, times: [0, 0.3, 0.62, 0.81, 1], ease: ["easeOut", "easeIn", "easeOut", "easeIn"] });
      }}
      className="group relative flex h-11 w-12 shrink-0 touch-manipulation cursor-pointer items-end justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-[380px]:w-10"
    >
      {/* As wide as the slot, so growing leaves no gap for the pointer to fall through. */}
      <span data-grow className={`grid h-11 w-full place-items-center ${mode === "lens" ? "origin-center" : "origin-bottom"}`}>
        <motion.span style={{ y }} className="grid place-items-center">
          {tiles ? (
            <span className={`grid size-11 place-items-center rounded-[10px] bg-linear-to-b text-white shadow-[inset_0_0.5px_0.5px_rgb(255_255_255/0.6),inset_0_0_0_0.5px_rgb(0_0_0/0.1),0_1px_3px_rgb(0_0_0/0.2)] transition-[filter] duration-100 group-active:brightness-75 max-[380px]:size-9 ${item.tile}`}>
              <Icon className="size-[21px]" strokeWidth={2.1} aria-hidden="true" />
            </span>
          ) : (
            <Icon
              className={`size-[18px] transition-[color,scale] duration-150 ease-out group-active:scale-[0.94] ${active ? "text-[var(--tabs-text-active)]" : "text-[var(--tabs-text-muted)] group-hover:text-[var(--tabs-text-active)]"}`}
              aria-hidden="true"
            />
          )}
        </motion.span>
      </span>
      <span aria-hidden="true" className={`absolute size-1 rounded-full bg-foreground transition-opacity duration-150 ${tiles ? "-bottom-[7px]" : "bottom-1"} ${active ? "opacity-100" : "opacity-0"}`} />
      <span
        data-label
        aria-hidden="true"
        style={{ translate: "-50% 0" }}
        className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
      >
        {item.label}
      </span>
    </button>
  );
}
