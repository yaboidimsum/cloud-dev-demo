"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Peek } from "./peek";

export const SUMMON = "claude:summon";

let out = false;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
/** The critters say whether they're out, so the icon can show it's pressed. */
export function setOut(value: boolean) {
  out = value;
  listeners.forEach((f) => f());
}

/** Whether the Claudes are out right now. */
export const useOut = () => useSyncExternalStore(subscribe, () => out, () => false);
/** The same, read once, outside React. */
export const isOut = () => out;

/** The intro's Claude icon, as a toggle: it lets the Claudes out, and sends them home again. Until someone has, it hints. */
export function Summon({ children }: { children: ReactNode }) {
  const pressed = useOut();
  return (
    <Peek out={pressed}>
      <button
        type="button"
        aria-label="Claude. Let Claude walk around the page"
        aria-pressed={pressed}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          dispatchEvent(new CustomEvent(SUMMON, { detail: { x: r.left + scrollX, y: r.top + scrollY } }));
        }}
        className="relative cursor-pointer rounded-[0.3em] text-inherit transition-[scale] duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none before:absolute before:-inset-x-1 before:-inset-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {children}
      </button>
    </Peek>
  );
}
