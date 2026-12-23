"use client";

import type { ReactNode } from "react";

/** A tool's name in Home's intro, made into a toggle for its easter egg: SwiftUI's swift, React's highlighting, Codex. */
export function EggButton({ name, label, pressed, onClick, children }: { name: string; label: string; pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      data-egg={name}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="relative cursor-pointer rounded-[0.3em] text-inherit transition-[scale] duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none before:absolute before:-inset-x-1 before:-inset-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {children}
    </button>
  );
}

/** The logo inside an egg's button: where its character comes out of, and goes back into. */
export const logo = (name: string) => document.querySelector(`[data-egg="${name}"] svg`)?.getBoundingClientRect();

/** Whether an egg is out right now, for its button to show as pressed. */
export function createFlag() {
  let value = false;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: boolean) {
      value = next;
      listeners.forEach((f) => f());
    },
    subscribe(f: () => void) {
      listeners.add(f);
      return () => void listeners.delete(f);
    },
  };
}
