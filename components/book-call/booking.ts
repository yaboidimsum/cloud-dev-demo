"use client";

import { useMemo, useState } from "react";
import { contact } from "@/data/contact";

// There's no calendar behind this: slots come from these hours, and picking one opens an invite
// with Awan as a guest. Jakarta has no daylight saving, so the offset is fixed.
export const HOME_ZONE = "Asia/Jakarta";
const HOME_OFFSET = 7; // hours ahead of UTC
const HOURS = { from: 10, to: 17 }; // weekdays, in Jakarta; the last slot starts half an hour before `to`
const DAYS_AHEAD = 14;
const DAYS_OFF = ["12-25", "01-01"]; // month-day

const LENGTHS = [15, 30, 45];
const TOPICS = ["an iOS app", "a design system", "a website", "a role on your team", "something else"];
const HOUR = 3_600_000;

type Day = { key: string; date: Date; slots: Date[] };
/** How a value was changed. Keyboard changes don't animate. */
export type How = "pointer" | "key";
export type Field = {
  id: string;
  label: string;
  options: { value: string; text: string }[];
  index: number;
  /** Which way it last moved: 1 later or longer, -1 earlier or shorter. */
  direction: number;
  how: How;
  pick: (index: number, how?: How) => void;
};

/** "2026-12-22": the calendar day a moment falls on, in a time zone. */
const dayKey = (at: Date, zone: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);

export const clock = (at: Date, zone: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(at);

const minutes = (at: Date, zone: string) => {
  const [h, m] = clock(at, zone).split(":").map(Number);
  return h * 60 + m;
};

/** Open half hours from tomorrow on (in Jakarta), grouped by the day they fall on for the visitor. */
function openDays(zone: string): Day[] {
  const [year, month, today] = dayKey(new Date(), HOME_ZONE).split("-").map(Number);
  const days = new Map<string, Day>();
  for (let ahead = 1; ahead <= DAYS_AHEAD; ahead++) {
    const date = new Date(Date.UTC(year, month - 1, today + ahead));
    const weekend = date.getUTCDay() % 6 === 0;
    if (weekend || DAYS_OFF.includes(date.toISOString().slice(5, 10))) continue;
    for (let hour = HOURS.from; hour < HOURS.to; hour += 0.5) {
      const slot = new Date(date.getTime() + (hour - HOME_OFFSET) * HOUR);
      const key = dayKey(slot, zone);
      if (!days.has(key)) days.set(key, { key, date: new Date(`${key}T00:00:00Z`), slots: [] });
      days.get(key)!.slots.push(slot);
    }
  }
  return [...days.values()];
}

/** The sentence's four blanks and the slot they add up to. */
export function useBooking(zone: string) {
  const days = useMemo(() => openDays(zone), [zone]);
  const [topic, setTopic] = useState(0);
  const [length, setLength] = useState(1);
  const [dayIndex, setDayIndex] = useState(0);
  const [wanted, setWanted] = useState<number | null>(null); // minutes into the day
  const [moves, setMoves] = useState<Record<string, { direction: number; how: How }>>({});

  const day = days[dayIndex];
  // Another day keeps the hour that was picked, or the nearest one that's open.
  const target = wanted ?? minutes(day.slots[0], zone);
  const away = (slot: Date) => Math.abs(minutes(slot, zone) - target);
  const slotIndex = day.slots.reduce((best, slot, i) => (away(slot) < away(day.slots[best]) ? i : best), 0);

  const now = Date.now();
  const near: Record<string, string> = {
    [dayKey(new Date(now), zone)]: "today",
    [dayKey(new Date(now + 24 * HOUR), zone)]: "tomorrow",
  };
  const dayText = (d: Day) =>
    near[d.key] ??
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" })
      .format(d.date)
      .replace(",", "");

  const field = (
    id: string,
    label: string,
    options: Field["options"],
    index: number,
    set: (index: number) => void,
  ): Field => ({
    id,
    label,
    options,
    index,
    direction: moves[id]?.direction ?? 1,
    how: moves[id]?.how ?? "pointer",
    pick: (next, how = "pointer") => {
      if (next === index || !options[next]) return;
      setMoves((m) => ({ ...m, [id]: { direction: Math.sign(next - index), how } }));
      set(next);
    },
  });

  return {
    zone,
    slot: day.slots[slotIndex],
    length: LENGTHS[length],
    topic: TOPICS[topic],
    /** "today" and "tomorrow" read without an "on". */
    dayIsNear: day.key in near,
    fields: {
      topic: field("topic", "Topic", TOPICS.map((text) => ({ value: text, text })), topic, setTopic),
      length: field("length", "Length", LENGTHS.map((n) => ({ value: `${n}`, text: `${n} minutes` })), length, setLength),
      day: field("day", "Day", days.map((d) => ({ value: d.key, text: dayText(d) })), dayIndex, setDayIndex),
      time: field("time", "Time", day.slots.map((s) => ({ value: s.toISOString(), text: clock(s, zone) })), slotIndex, (i) =>
        setWanted(minutes(day.slots[i], zone)),
      ),
    },
  };
}
export type Booking = ReturnType<typeof useBooking>;

/** A Google Calendar invite and an email, both filled in with the sentence. */
export function requestLinks({ slot, length, zone, topic }: Booking) {
  const end = new Date(slot.getTime() + length * 60_000);
  const stamp = (at: Date) => at.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const title = `Call with Awan about ${topic}`;
  const date = new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "long", day: "numeric", month: "long" }).format(slot);
  const when = `${date}, ${clock(slot, zone)}–${clock(end, zone)} (${zone.replaceAll("_", " ")})`;
  return {
    calendar: `https://calendar.google.com/calendar/render?${new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${stamp(slot)}/${stamp(end)}`,
      add: contact.email,
    })}`,
    email: `mailto:${contact.email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(
      `Hi Awan,\n\nCould we talk about ${topic} on ${when}?\n\n`,
    )}`,
  };
}

/** When the slot is in Jakarta, for visitors somewhere else. Null at home. */
export function homeTime({ slot, zone }: Booking) {
  if (zone === HOME_ZONE || clock(slot, zone) === clock(slot, HOME_ZONE)) return null;
  const there = dayKey(slot, HOME_ZONE);
  const here = dayKey(slot, zone);
  return { time: clock(slot, HOME_ZONE), day: there > here ? " the next day" : there < here ? " the day before" : "" };
}
