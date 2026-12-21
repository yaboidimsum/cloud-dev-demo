"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark, Fish, FishOff, Home, LayoutGrid, Moon, Palette, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { setEffectsOn, useEffectsOn } from "@/components/background-effects";
import CommandPalette from "@/components/command-palette";
import { useTheme } from "@/context/theme-context";
import type { IndexEntry } from "@/lib/search-index";

const NAV_ITEMS = [
  { name: "Home", href: "/", icon: Home },
  { name: "Projects", href: "/projects", icon: LayoutGrid },
  { name: "Art", href: "/art", icon: Palette },
  { name: "Resources", href: "/resources", icon: Bookmark },
] as const;

const itemClass =
  "t-tab group relative flex h-11 w-11 items-center justify-center rounded-full active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Mouse hover waits 300ms so passing over the dock doesn't flash every label; once one
// label has shown, neighbours show instantly until the pointer has been off the dock for
// 300ms. Keyboard focus shows it immediately. Touch never sees it (labels are aria-label).
// Esc hides labels until the pointer or focus leaves the dock (WCAG 1.4.13).
function Tooltip({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 transition-opacity duration-150 group-focus-visible:opacity-100 in-data-tips-hidden:hidden [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:delay-300 in-data-tips-warm:duration-0 [@media(hover:hover)]:in-data-tips-warm:group-hover:delay-0"
    >
      {children}
    </span>
  );
}

export default function BottomNavDock({ searchIndex }: { searchIndex: IndexEntry[] }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [tipsHidden, setTipsHidden] = useState(false);
  const [tipsWarm, setTipsWarm] = useState(false);
  const [modKey, setModKey] = useState("⌘");
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setModKey("Ctrl ");
  }, []);
  const warmTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const warmAfter = (ms: number, warm: boolean) => {
    clearTimeout(warmTimer.current);
    warmTimer.current = setTimeout(() => setTipsWarm(warm), ms);
  };
  const effectsOn = useEffectsOn();

  // Pages that fill the screen on their own.
  if (pathname === "/card" || pathname === "/context-aware-hover") return null;

  const nextTheme = theme === "light" ? "dark" : "light";
  const ThemeIcon = theme === "light" ? Moon : Sun;

  return (
    <div
      data-dock
      className="peer fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-1/2 z-50 -translate-x-1/2 sm:bottom-8"
    >
      <nav
        aria-label="Primary"
        className="t-tabs flex items-center shadow-[var(--elevation-raised)]"
        data-tips-hidden={tipsHidden || undefined}
        data-tips-warm={tipsWarm || undefined}
        onKeyDown={(e) => e.key === "Escape" && setTipsHidden(true)}
        onPointerEnter={(e) => e.pointerType === "mouse" && !tipsWarm && warmAfter(300, true)}
        onPointerLeave={() => {
          setTipsHidden(false);
          warmAfter(300, false);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setTipsHidden(false);
        }}
      >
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
              <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />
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
          <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          <Tooltip>{`Search ${modKey}K`}</Tooltip>
        </CommandPalette>

        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

        <button
          type="button"
          onClick={() => setTheme(nextTheme)}
          aria-label={`Switch to ${nextTheme} mode`}
          className={`${itemClass} cursor-pointer`}
        >
          <ThemeIcon className="h-[18px] w-[18px]" aria-hidden="true" />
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
          {effectsOn ? (
            <Fish className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <FishOff className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
          <Tooltip>{effectsOn ? "Turn off effects" : "Turn on effects"}</Tooltip>
        </button>
      </nav>
    </div>
  );
}
