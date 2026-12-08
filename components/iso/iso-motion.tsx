"use client";

import { useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

// One site-wide choice for the looping isometric scenes. Until the visitor picks, it follows
// the OS setting (prefers-reduced-motion); the button stores an explicit choice that wins
// over it, on every scene and every later visit.
const KEY = "iso-motion";
const REDUCE = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();

export function readIsoPaused() {
  const stored = localStorage.getItem(KEY);
  if (stored === "paused") return true;
  if (stored === "playing") return false;
  return matchMedia(REDUCE).matches;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const media = matchMedia(REDUCE);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  media.addEventListener("change", onChange);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onChange);
    removeEventListener("storage", onStorage);
  };
}

function setIsoPaused(paused: boolean) {
  localStorage.setItem(KEY, paused ? "paused" : "playing");
  listeners.forEach((l) => l());
}

export function useIsoPaused() {
  return useSyncExternalStore(subscribe, readIsoPaused, () => false);
}

export function IsoMotionToggle({ paused }: { paused: boolean }) {
  const label = paused ? "Play animation" : "Pause animation";
  return (
    <button
      type="button"
      onClick={() => setIsoPaused(!paused)}
      aria-label={label}
      title={label}
      className="absolute right-2.5 bottom-2.5 z-10 inline-grid size-8 cursor-pointer place-items-center rounded-md bg-white/90 text-zinc-600 shadow-[var(--elevation-raised)] transition-[color,background-color,scale] duration-150 ease-out before:absolute before:-inset-1.5 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] dark:bg-zinc-900/90 dark:text-zinc-300 dark:hover:text-zinc-50"
    >
      {paused ? (
        <Play className="size-3.5" aria-hidden="true" />
      ) : (
        <Pause className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
