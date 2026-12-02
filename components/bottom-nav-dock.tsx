"use client";

import {
  Home,
  PencilRuler,
  PaintBucket,
  Sun,
  Moon,
  Bookmark,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useTheme } from "@/context/theme-context";
import type React from "react";

const NAV_ITEMS = [
  { name: "Home", href: "/", icon: Home },
  { name: "Projects", href: "/projects", icon: PencilRuler },
  { name: "Art", href: "/art", icon: PaintBucket },
  { name: "Resources", href: "/resources", icon: Bookmark },
] as const;

export default function BottomNavDock() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  if (pathname === "/card") return null;

  const activeIndex = NAV_ITEMS.findIndex(
    (item) =>
      pathname === item.href ||
      (item.href !== "/" && pathname.startsWith(item.href))
  );

  return (
    <div
      data-dock
      className="peer fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-1/2 z-50 -translate-x-1/2 sm:bottom-8"
    >
      <nav
        aria-label="Primary"
        className="t-tabs flex items-center p-1 shadow-[var(--elevation-raised)]"
      >
        <span
          aria-hidden="true"
          className={cn(
            "t-tabs-pill w-11 sm:w-16",
            activeIndex === -1 && "opacity-0"
          )}
          style={
            activeIndex >= 0
              ? ({
                  transform: `translateX(calc(${activeIndex} * (100% + 4px)))`,
                } as React.CSSProperties)
              : undefined
          }
        />

        {NAV_ITEMS.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.name}
              className={cn(
                "t-tab relative flex h-11 w-11 flex-col items-center justify-center rounded-full text-xs font-medium transition-[color,transform] duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-16",
                !isActive && "text-muted-foreground"
              )}
            >
              <item.icon className="h-4 w-4 sm:mb-0.5" aria-hidden="true" />
              <span className="hidden text-xs leading-none sm:inline">
                {item.name}
              </span>
            </Link>
          );
        })}

        <div
          aria-hidden="true"
          className="z-10 mx-1 h-6 w-[var(--border-hairline)] bg-zinc-200 dark:bg-zinc-800 sm:mx-1.5"
        />

        <button
          type="button"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          className="relative z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-[color,transform] duration-150 ease-out hover:text-zinc-900 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-muted-foreground dark:hover:text-zinc-100"
          title={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
          aria-label={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
        >
          {theme === "light" ? (
            <Moon className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </nav>
    </div>
  );
}
