"use client";

import { useSyncExternalStore } from "react";

// One site-wide switch for the decorative backgrounds (the ASCII sharks and the December snow).
// On until the visitor turns it off from the dock; the choice is stored for later visits.
const KEY = "background-effects";
const listeners = new Set<() => void>();

function readEffectsOn() {
  return localStorage.getItem(KEY) !== "off";
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    removeEventListener("storage", onStorage);
  };
}

export function setEffectsOn(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  listeners.forEach((l) => l());
}

// The server renders "on" (the default), so the dock icon doesn't flip on load for most visitors.
// Both canvases draw only from client effects, so an "off" visitor never sees a frame of them.
export function useEffectsOn() {
  return useSyncExternalStore(subscribe, readEffectsOn, () => true);
}
