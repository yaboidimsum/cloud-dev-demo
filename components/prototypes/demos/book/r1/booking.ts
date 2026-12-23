"use client";

import { useState, useSyncExternalStore } from "react";
import { contact } from "@/data/contact";

// ASSUMED hours, to be replaced with the real ones.
export const HOURS = { zone: "Asia/Jakarta", offset: 7, from: 10, to: 17, days: 30 };
export const LENGTHS = [15, 30, 45];

const never = () => () => {};
/** Dates and time zones only exist in the browser; the server renders an empty box. */
export const useMounted = () => useSyncExternalStore(never, () => true, () => false);

export type Day = { key: string; date: Date; slots: Date[] };
const keyOf = (d: Date, zone: string) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Weekday slots from tomorrow on, grouped by the day they fall on where the visitor is. */
export function openDays(zone: string): Day[] {
  const [y, m, d] = keyOf(new Date(), HOURS.zone).split("-").map(Number);
  const days = new Map<string, Day>();
  for (let i = 1; i <= HOURS.days; i++) {
    const weekday = new Date(Date.UTC(y, m - 1, d + i)).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    for (let half = HOURS.from * 2; half < HOURS.to * 2; half++) {
      const slot = new Date(Date.UTC(y, m - 1, d + i, 0, half * 30) - HOURS.offset * 3600_000);
      const key = keyOf(slot, zone);
      const [ky, km, kd] = key.split("-").map(Number);
      if (!days.has(key)) days.set(key, { key, date: new Date(Date.UTC(ky, km - 1, kd)), slots: [] });
      days.get(key)!.slots.push(slot);
    }
  }
  return [...days.values()];
}
export const time = (d: Date, zone: string) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(d);
export const dayName = (d: Date, o: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(d);

export function useBooking() {
  const [zone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone || HOURS.zone);
  const [days] = useState(() => openDays(zone));
  const [length, setLength] = useState(30);
  const [key, setKey] = useState(days[0].key);
  const [slot, setSlot] = useState<Date | null>(null);
  const day = days.find((d) => d.key === key) ?? days[0];
  return { zone, days, day, length, slot, setLength, setSlot, setDay: (k: string) => { setKey(k); setSlot(null); } };
}

export function requestLinks(slot: Date, length: number, zone: string, about = "Call with Awan") {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const end = new Date(slot.getTime() + length * 60_000);
  const when = `${dayName(new Date(`${keyOf(slot, zone)}T00:00:00Z`), { weekday: "long", day: "numeric", month: "long" })}, ${time(slot, zone)}–${time(end, zone)} (${zone})`;
  return {
    when,
    calendar: `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: about, dates: `${stamp(slot)}/${stamp(end)}`, add: contact.email })}`,
    email: `mailto:${contact.email}?subject=${encodeURIComponent(about)}&body=${encodeURIComponent(`Hi Awan,\n\nCould we talk on ${when}?\n\n`)}`,
  };
}
