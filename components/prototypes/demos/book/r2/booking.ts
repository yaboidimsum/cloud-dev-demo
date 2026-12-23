"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { contact } from "@/data/contact";

// ASSUMED hours, to be replaced with the real ones.
export const HOURS = { zone: "Asia/Jakarta", offset: 7, from: 10, to: 17, days: 14 };
export const LENGTHS = [15, 30, 45];

const never = () => () => {};
/** Dates and time zones only exist in the browser; the server renders an empty box. */
export const useMounted = () => useSyncExternalStore(never, () => true, () => false);

export type Day = { key: string; date: Date; slots: Date[] };
export const keyOf = (d: Date, zone: string) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Weekday slots from tomorrow on, grouped by the day they fall on where the visitor is. */
export function openDays(zone: string): Day[] {
  const [y, m, d] = keyOf(new Date(), HOURS.zone).split("-").map(Number);
  const days = new Map<string, Day>();
  for (let i = 1; i <= HOURS.days; i++) {
    const weekday = new Date(Date.UTC(y, m - 1, d + i)).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    const date = new Date(Date.UTC(y, m - 1, d + i)).toISOString().slice(5, 10);
    if (date === "12-25" || date === "01-01") continue;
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

export type Option = { value: string; text: string };
export type How = "pointer" | "key";
export type Field = { id: string; label: string; options: Option[]; index: number; dir: number; how: How; pick: (i: number, how?: How) => void };
export const TOPICS = ["an iOS app", "a design system", "a website", "a role on your team", "something else"];

/** The four blanks. Each remembers which way it last moved, so the words can roll that way. */
export function useBooking(zone: string) {
  const days = useMemo(() => openDays(zone), [zone]);
  const [at, setAt] = useState({ topic: 0, length: 1, day: 0, clock: 0 });
  const [last, setLast] = useState<Record<string, { dir: number; how: How }>>({});
  const near: Record<string, string> = { [keyOf(new Date(), zone)]: "today", [keyOf(new Date(Date.now() + 86_400_000), zone)]: "tomorrow" };
  const day = days[Math.min(at.day, days.length - 1)];
  // Changing the day keeps the hour, or the nearest one that's open.
  const minutes = (d: Date) => { const [h, m] = time(d, zone).split(":").map(Number); return h * 60 + m; };
  const wanted = at.clock || minutes(day.slots[0]);
  const slotAt = day.slots.reduce((best, s, i) => (Math.abs(minutes(s) - wanted) < Math.abs(minutes(day.slots[best]) - wanted) ? i : best), 0);
  const slot = day.slots[slotAt];
  const length = LENGTHS[at.length];
  const field = (id: string, label: string, options: Option[], index: number, set: (i: number) => void): Field => ({
    id, label, options, index, dir: last[id]?.dir ?? 1, how: last[id]?.how ?? "pointer",
    pick: (i, how = "pointer") => {
      const next = Math.min(options.length - 1, Math.max(0, i));
      if (next === index) return;
      setLast((l) => ({ ...l, [id]: { dir: Math.sign(next - index), how } }));
      set(next);
    },
  });
  const isNear = day.key in near;
  return {
    zone, slot, length, topic: TOPICS[at.topic], isNear,
    fields: {
      topic: field("topic", "Topic", TOPICS.map((t) => ({ value: t, text: t })), at.topic, (topic) => setAt((a) => ({ ...a, topic }))),
      length: field("length", "Length", LENGTHS.map((n) => ({ value: `${n}`, text: `${n} minutes` })), at.length, (length) => setAt((a) => ({ ...a, length }))),
      day: field("day", "Day", days.map((d) => ({ value: d.key, text: near[d.key] ?? dayName(d.date).replace(",", "") })), Math.min(at.day, days.length - 1), (d) => setAt((a) => ({ ...a, day: d }))),
      time: field("time", "Time", day.slots.map((s) => ({ value: `${+s}`, text: time(s, zone) })), slotAt, (i) => setAt((a) => ({ ...a, clock: minutes(day.slots[i]) || 1440 }))),
    },
  };
}
export type Booking = ReturnType<typeof useBooking>;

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
