"use client";

import { useEffect, useState } from "react";
import { Bookmark, Fish, FishOff, Home, LayoutGrid, Moon, Palette, Search, Sun, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { setEffectsOn, useEffectsOn } from "@/components/background-effects";
import CommandPalette from "@/components/command-palette";
import { useDockLens } from "@/components/use-dock-lens";
import { useTheme } from "@/context/theme-context";
import type { IndexEntry } from "@/lib/search-index";

const NAV_ITEMS = [
  { name: "Home", href: "/", icon: Home },
  { name: "Projects", href: "/projects", icon: LayoutGrid },
  { name: "Craft", href: "/art", icon: Palette },
  { name: "Resources", href: "/resources", icon: Bookmark },
] as const;

const itemClass =
  "t-tab group relative flex h-11 w-11 items-center justify-center rounded-full select-none [-webkit-touch-callout:none] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Shows at once, with the lens. Touch never sees it (labels are aria-label). Esc hides labels
// until the pointer or focus leaves the dock (WCAG 1.4.13).
function Tooltip({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 group-focus-visible:opacity-100 in-data-tips-hidden:hidden [@media(hover:hover)]:group-hover:opacity-100"
    >
      {children}
    </span>
  );
}

/** The wrapper outlives the icon, so it stays magnified when a click swaps what's inside. */
const Glyph = ({ icon: Icon }: { icon: LucideIcon }) => (
  <span data-magnify>
    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
  </span>
);

export default function BottomNavDock({ searchIndex }: { searchIndex: IndexEntry[] }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [tipsHidden, setTipsHidden] = useState(false);
  const [modKey, setModKey] = useState("⌘");
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setModKey("Ctrl ");
  }, []);
  const { dock, lens, onPointerEnter, onPointerMove, onPointerLeave } = useDockLens();
  const effectsOn = useEffectsOn();

  // Pages that fill the screen on their own.
  if (pathname === "/card" || pathname === "/context-aware-hover") return null;

  const nextTheme = theme === "light" ? "dark" : "light";
  const ThemeIcon = theme === "light" ? Moon : Sun;

  return (
    <div
      data-dock
      className="peer fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-1/2 z-50 -translate-x-1/2 sm:bottom-[calc(2rem+env(safe-area-inset-bottom,0px))]"
    >
      <nav
        ref={dock}
        aria-label="Primary"
        className="t-tabs flex items-center shadow-[var(--elevation-raised)]"
        data-tips-hidden={tipsHidden || undefined}
        onKeyDown={(e) => e.key === "Escape" && setTipsHidden(true)}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          setTipsHidden(false);
          onPointerLeave();
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setTipsHidden(false);
        }}
      >
        <span
          ref={lens}
          aria-hidden="true"
          className="pointer-events-none absolute top-1 -left-[26px] h-11 w-[52px] rounded-full bg-white/90 opacity-0 shadow-[inset_0_0_0_1px_rgb(255_255_255),inset_0_-6px_10px_-6px_rgb(0_0_0/0.12),0_0_0_1px_rgb(0_0_0/0.05),0_4px_12px_-2px_rgb(0_0_0/0.2)] dark:bg-white/16 dark:shadow-[inset_0_1px_1px_rgb(255_255_255/0.35),inset_0_0_0_1px_rgb(255_255_255/0.12),0_4px_12px_-2px_rgb(0_0_0/0.6)]"
        />
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.name}
              className={itemClass}
            >
              <Glyph icon={item.icon} />
              <span
                aria-hidden="true"
                className={`absolute bottom-1 h-1 w-1 rounded-full bg-current transition-opacity duration-150 ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              />
              <Tooltip>{item.name}</Tooltip>
            </Link>
          );
        })}

        <CommandPalette
          entries={searchIndex}
          triggerClassName={`${itemClass} cursor-pointer border-0 bg-transparent p-0 font-normal text-inherit`}
        >
          <Glyph icon={Search} />
          <Tooltip>{`Search ${modKey}K`}</Tooltip>
        </CommandPalette>

        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

        <button
          type="button"
          onClick={() => setTheme(nextTheme)}
          aria-label={`Switch to ${nextTheme} mode`}
          className={`${itemClass} cursor-pointer`}
        >
          <Glyph icon={ThemeIcon} />
          <Tooltip>{nextTheme === "dark" ? "Dark mode" : "Light mode"}</Tooltip>
        </button>

        {/* The sharks and the December snow. The icon shows the current state. */}
        <button
          type="button"
          onClick={() => setEffectsOn(!effectsOn)}
          aria-pressed={effectsOn}
          aria-label="Background effects"
          className={`${itemClass} cursor-pointer`}
        >
          <Glyph icon={effectsOn ? Fish : FishOff} />
          <Tooltip>{effectsOn ? "Turn off effects" : "Turn on effects"}</Tooltip>
        </button>
      </nav>
    </div>
  );
}
