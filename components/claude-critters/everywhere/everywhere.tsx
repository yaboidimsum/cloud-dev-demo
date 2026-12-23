"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { IndexEntry } from "@/lib/search-index";
import { Critter } from "../critter";
import { SUMMON, useOut } from "../summon";
import { Troupe } from "./troupe";

// Out or home, for this tab: Home's Claude icon flips it, and it holds from page to page.
const KEY = "claude-critters-everywhere";
// Pages with a life of their own: the cards, the post, the Claudes' own house, the itinerary, the certificate.
const AWAY = ["/card", "/context-aware-hover", "/agent-playground", "/bandung-itinery-2026", "/certificate"];

/** Once the Claudes are out on Home, they're out on every page, until someone sends them home. */
export default function Everywhere({ entries }: { entries: IndexEntry[] }) {
  const path = usePathname();
  const homeOut = useOut();
  const [out, setOut] = useState(false);
  const outNow = useRef(false);
  const ours = useRef(false);
  const write = (v: boolean) => {
    outNow.current = v;
    setOut(v);
    try {
      sessionStorage.setItem(KEY, v ? "1" : "0");
    } catch {}
  };

  useEffect(() => {
    try {
      outNow.current = sessionStorage.getItem(KEY) === "1";
    } catch {}
    setOut(outNow.current);
    // Every press of Home's Claude icon flips it; our own call below doesn't.
    const flip = () => !ours.current && write(!outNow.current);
    addEventListener(SUMMON, flip);
    return () => removeEventListener(SUMMON, flip);
  }, []);

  // Back on Home with them out: Home's own come out to meet you.
  useEffect(() => {
    if (path !== "/" || !out || homeOut) return;
    const t = setTimeout(() => {
      const icon = document.querySelector('button[aria-label^="Claude."]')?.getBoundingClientRect();
      if (!icon) return;
      ours.current = true;
      dispatchEvent(new CustomEvent(SUMMON, { detail: { x: icon.left + scrollX, y: icon.top + scrollY } }));
      ours.current = false;
    }, 600);
    return () => clearTimeout(t);
  }, [path, out, homeOut]);

  if (!out || AWAY.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}-`))) return null;
  return (
    <>
      <Troupe path={path} entries={entries} />
      {path !== "/" && (
        // Where Home's "Met" pill sits. Off Home there's no Claude icon to send them home with.
        <button
          type="button"
          onClick={() => {
            // The engine's own way home, then they're gone from every page.
            ours.current = true;
            dispatchEvent(new CustomEvent(SUMMON, { detail: null }));
            ours.current = false;
            setTimeout(() => write(false), 220);
          }}
          className="fixed top-4 left-4 z-30 flex h-9 cursor-pointer touch-manipulation items-center gap-2 rounded-full bg-background/90 pr-3.5 pl-2.5 text-[13px] font-medium text-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_12px_-4px_rgb(0_0_0/0.18)] backdrop-blur transition-[opacity,scale] duration-150 ease-out before:absolute before:inset-x-0 before:-inset-y-1.5 active:scale-[0.97] starting:scale-95 starting:opacity-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-md:top-[calc(env(safe-area-inset-top,0px)+40px)] max-md:left-1/2 max-md:h-[22px] max-md:-translate-x-1/2 max-md:gap-1.5 max-md:pr-2.5 max-md:pl-2 max-md:text-[12px] max-md:before:-inset-y-3 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]"
        >
          <Critter size={20} walking={false} blinking={false} flip={false} />
          Send the Claudes home
        </button>
      )}
    </>
  );
}
