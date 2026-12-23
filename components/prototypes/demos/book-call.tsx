"use client";

import BookCall from "@/components/book-call/book-call";
import type { Demo, DemoProps } from "../types";
import { Calendar, Letter, Week } from "./book/r1/variants";
import { HOURS, useBooking, useMounted, type Booking } from "./book/r2/booking";
import { Scrub, Tray } from "./book/r2/variants";
import { FlowBookCall } from "./book/r3/sentence";

// Rebuilt from the original prototypes: /proto/book (rounds one and two) and /proto/book-flow (round three).
function Booked({ V }: { V: (p: { book: Booking }) => React.ReactNode }) {
  return <V book={useBooking(Intl.DateTimeFormat().resolvedOptions().timeZone || HOURS.zone)} />;
}

/** Round two reads the visitor's time zone, so it renders after mount. */
function Round2({ V }: { V: (p: { book: Booking }) => React.ReactNode }) {
  const mounted = useMounted();
  return mounted ? <Booked V={V} /> : <div className="h-[250px]" />;
}

function View({ variant }: DemoProps) {
  switch (variant) {
    case "Sentence":
      return <BookCall />;
    case "Calendar":
      return <Calendar />;
    case "Week":
      return <Week />;
    case "Letter":
      return <Letter />;
    case "Scrub":
      return <Round2 V={Scrub} />;
    case "Tray":
      return <Round2 V={Tray} />;
    case "Wrap":
      return <FlowBookCall mode="wrap" />;
    default:
      return <FlowBookCall mode="fixed" />;
  }
}

export const bookCall: Demo = {
  notes: {
    Sentence: { status: "Kept", text: "As it shipped: a menu under a mouse, a wheel under a finger, and the line glides to its new breaks." },
    Calendar: { status: "Rejected", text: "Round one. A month and that day's times: about 1,100px tall on phones." },
    Week: { status: "Rejected", text: "Round one. Five days, three times each: few choices and one length." },
    Letter: { status: "Rejected", text: "Round one. Just the email address: no call gets scheduled." },
    Scrub: { status: "Rejected", text: "Round two. Drag the word sideways: the options are invisible, and the drag isn't obvious." },
    Tray: { status: "Rejected", text: "Round two. One tray under the sentence that moves on by itself: it pushes the buttons down." },
    Wrap: { status: "Rejected", text: "Round three. Words fade out at the end of one line and in at the start of the next: gone for 0.1s." },
    "Fixed lines": { status: "Rejected", text: "Round three. Each part on its own line, so nothing re-wraps: four lines on phones, not three." },
  },
  variants: ["Sentence", "Calendar", "Week", "Letter", "Scrub", "Tray", "Wrap", "Fixed lines"],
  controls: [],
  View,
};
