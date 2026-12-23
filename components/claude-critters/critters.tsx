"use client";

import { useEffect, useRef, useState } from "react";
import Cheer from "./cheer";
import { Critter } from "./critter";
import Engine, { type Member } from "./engine";
import { ASIDES, DOOR, pick, SPOTS } from "./lines";
import { look, LOOKS } from "./looks";
import { SUMMON } from "./summon";

// Who's wearing what (this tab) and which of the 22 looks you've met (for good).
const DRESSED = "claude-critters-dressed";
const MET = "claude-critters-met";
const read = <T,>(store: Storage, key: string, empty: T): T => {
  try {
    return JSON.parse(store.getItem(key) ?? "") as T;
  } catch {
    return empty;
  }
};

/** A section's own lines first, in order; once they're all said, the site-wide ones in between. */
const sectionLine = (spot: string, n: number) => {
  const own = SPOTS.find((s) => s.id === spot)!.lines;
  return n < own.length ? own[n] : n % 2 ? pick(ASIDES) : own[n % own.length];
};

/**
 * The intro's easter egg: one Claude per section of Home, each in one of 22 looks. Tap one and it
 * changes into a look you haven't met; each time they go home, two of them change for next time.
 */
export default function Critters() {
  const [dressed, setDressed] = useState<Record<string, string>>({});
  const [met, setMet] = useState<string[]>([]);
  const [out, setOut] = useState(false);
  const outNow = useRef(false);
  const spoke = useRef(new Set<string>());
  const metNow = useRef(met);
  metNow.current = met;

  useEffect(() => {
    setDressed(read(sessionStorage, DRESSED, {}));
    setMet(read(localStorage, MET, []));
  }, []);
  const meet = (ids: string[]) =>
    setMet((m) => {
      const all = [...new Set([...m, ...ids])];
      localStorage.setItem(MET, JSON.stringify(all));
      return all;
    });
  const dress = (patch: Record<string, string>) =>
    setDressed((d) => {
      const all = { ...d, ...patch };
      sessionStorage.setItem(DRESSED, JSON.stringify(all));
      return all;
    });
  /** A look nobody's wearing, one you haven't met if there's one left. */
  const unmet = (not: string[]) => {
    const free = LOOKS.filter((l) => !not.includes(l.id));
    const fresh = free.filter((l) => !metNow.current.includes(l.id));
    return pick(fresh.length ? fresh : free);
  };

  const roster: Member[] = SPOTS.map((s) => ({ key: s.id, spot: s.id, look: look(dressed[s.id] ?? s.id) }));
  const wearing = roster.map((m) => m.look.id);

  // Out: everyone you can see counts as met. Home again: two of them change for next time.
  useEffect(() => {
    const toggle = () => {
      if (outNow.current) {
        const swap: Record<string, string> = {};
        const taken = [...wearing];
        for (const spot of [...SPOTS].sort(() => Math.random() - 0.5).slice(0, 2)) {
          const l = unmet(taken);
          swap[spot.id] = l.id;
          taken.push(l.id);
        }
        dress(swap);
      } else meet(wearing);
      outNow.current = !outNow.current;
      setOut(outNow.current);
    };
    addEventListener(SUMMON, toggle);
    return () => removeEventListener(SUMMON, toggle);
  });

  return (
    <>
      <Engine
        roster={roster}
        store="claude-critters"
        // A look's own line the first time it's out, then its section's.
        line={(m, n) => {
          // The intro's Claude points out the door first, once a visit.
          if (m.spot === "top" && !spoke.current.has("door")) {
            spoke.current.add("door");
            return DOOR;
          }
          if (m.look.id !== m.spot && !spoke.current.has(m.look.id)) {
            spoke.current.add(m.look.id);
            return m.look.line;
          }
          return sectionLine(m.spot, n);
        }}
        tap={(m) => {
          const l = unmet(wearing);
          dress({ [m.spot]: l.id });
          meet([l.id]);
          spoke.current.add(l.id);
          const all = new Set([...metNow.current, l.id]).size === LOOKS.length;
          return all ? "That’s all 22 of us. Thanks for meeting everyone." : l.line;
        }}
      />
      <Cheer />
      {out && (
        // Beside the notch there's only room from md up. Narrower, it hangs under the notch instead,
        // small enough to fit the gap between the notch and Home's header.
        <p
          aria-live="polite"
          className="pointer-events-none fixed top-4 left-4 z-30 flex h-9 items-center gap-2 rounded-full bg-background/90 pr-3.5 pl-2.5 text-[13px] font-medium text-foreground tabular-nums shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_4px_12px_-4px_rgb(0_0_0/0.18)] backdrop-blur transition-[opacity,scale] duration-200 ease-out starting:scale-95 starting:opacity-0 max-md:top-[calc(env(safe-area-inset-top,0px)+40px)] max-md:left-1/2 max-md:h-[22px] max-md:-translate-x-1/2 max-md:gap-1.5 max-md:pr-2.5 max-md:pl-2 max-md:text-[12px] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]"
        >
          <Critter size={20} walking={false} blinking={false} flip={false} />
          Met {met.length} of {LOOKS.length}
        </p>
      )}
    </>
  );
}
