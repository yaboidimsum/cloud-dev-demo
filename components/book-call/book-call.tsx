"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import folder from "@/components/folder/folder.module.css";
import { fillClass, useFill } from "./blank";
import { homeTime, HOME_ZONE, requestLinks, useBooking, type Booking, type Field } from "./booking";
import { Flow, Piece } from "./flow";
import { MenuBlank } from "./menu-blank";
import { Roll } from "./roll";
import { WheelBlank } from "./wheel-blank";

const TOUCH = "(pointer: coarse)";
const watchTouch = (changed: () => void) => {
  const query = matchMedia(TOUCH);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/**
 * "Let's talk about an iOS app for 30 minutes tomorrow at 10:00." Each blue word is a choice: a
 * wheel under a finger, a menu under a mouse. The finished sentence opens as an invite.
 */
export default function BookCall() {
  // Dates, the time zone and the pointer are the visitor's, so the server only keeps the space.
  const touch = useSyncExternalStore<boolean | null>(
    watchTouch,
    () => matchMedia(TOUCH).matches,
    () => null,
  );
  return touch === null ? <Space /> : <Request touch={touch} />;
}

const sentence = "text-[25px] leading-[1.65] font-medium tracking-[-0.022em] text-foreground sm:text-[30px]";
const HINT = "Opens Google Calendar with me as a guest. I’ll confirm from there.";

/** The section's exact height at any width: the opening sentence, laid out but not shown. */
function Space() {
  // Padding, caret and all, as wide as a Blank.
  const blank = (text: string) => <span className="inline-block pr-[1.02em] pl-[0.32em] leading-[1.38] whitespace-nowrap">{text}</span>;
  return (
    <div aria-hidden="true" className="invisible">
      <div className={sentence}>
        Let’s talk about {blank("an iOS app")} for {blank("30 minutes")} {blank("tomorrow")} at {blank("10:00")}.
      </div>
      <div className="mt-7 flex flex-wrap gap-2 text-[15px] font-medium">
        <span className="h-11 px-5 pr-[2.6rem]">Send an invite</span>
        <span className="h-11 px-4 max-[379px]:px-0">Email me instead</span>
      </div>
      <p className="mt-3 text-[13px] text-pretty">{HINT}</p>
    </div>
  );
}

function Request({ touch }: { touch: boolean }) {
  const [zone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone || HOME_ZONE);
  const booking = useBooking(zone);
  const [wheel, setWheel] = useState<string | null>(null);
  const { topic, length, day, time } = booking.fields;

  // Picks made on the keyboard don't animate, and time only follows the day.
  const still = useReducedMotion();
  const texts = [topic, length, day, time].map((field) => field.options[field.index].text);
  const shown = useRef(texts);
  const typed = [topic, length, day].some((field, i) => field.how === "key" && texts[i] !== shown.current[i]);
  useEffect(() => {
    shown.current = texts;
  });

  const blank = (field: Field) =>
    touch ? (
      <WheelBlank
        field={field}
        open={wheel === field.id}
        // Opening one wheel can close another first, so only the open one may clear it.
        setOpen={(open) => setWheel((now) => (open ? field.id : now === field.id ? null : now))}
      />
    ) : (
      <MenuBlank field={field} />
    );
  // The rest of the sentence steps back while a wheel is open.
  const plain = `transition-opacity duration-200 ease-out ${wheel ? "opacity-35" : ""}`;

  return (
    <div className="in-data-ghost:invisible">
      {/* A div: the menus and wheels inside it can't go in a paragraph. */}
      <Flow layoutKey={texts.join("|")} instant={typed || !!still} className={sentence}>
        <span className={plain}>Let’s talk about</span> <Piece id="topic">{blank(topic)}</Piece>{" "}
        <Piece id="for">
          <span className={plain}>for</span>
        </Piece>{" "}
        <Piece id="length">{blank(length)}</Piece>{" "}
        <Piece id="on" gone={booking.dayIsNear}>
          <span className={plain}>on</span>
        </Piece>{" "}
        <Piece id="day">{blank(day)}</Piece>{" "}
        <Piece id="at">
          <span className={plain}>at</span>
        </Piece>{" "}
        <Piece id="time">
          {blank(time)}
          <span className={plain}>.</span>
        </Piece>
      </Flow>
      <Send booking={booking} />
    </div>
  );
}

function Send({ booking }: { booking: Booking }) {
  const { calendar, email } = requestLinks(booking);
  const { ref: fill, ...hover } = useFill();
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!opened) return;
    const timer = setTimeout(() => setOpened(false), 2600);
    return () => clearTimeout(timer);
  }, [opened]);

  const home = homeTime(booking);
  const { direction, how } = booking.fields.time;
  const label =
    "relative col-start-1 row-start-1 inline-flex items-center gap-1.5 justify-self-center transition-[color,opacity,filter,translate] duration-200 ease-out [@media(hover:hover)]:group-hover:text-(--f-ink)";

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={calendar}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpened(true)}
          {...hover}
          className={`${folder.folder} group relative inline-grid h-11 touch-manipulation items-center overflow-hidden rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-[scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]`}
        >
          <span ref={fill} aria-hidden="true" className={`${fillClass} bg-(--f-back)`} />
          <span className={`${label} ${opened ? "-translate-y-2 opacity-0 blur-[2px] motion-reduce:translate-none" : ""}`}>
            Send an invite
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-[translate] duration-200 ease-out motion-safe:[@media(hover:hover)]:group-hover:translate-x-0.5 motion-safe:[@media(hover:hover)]:group-hover:-translate-y-0.5"
            />
            <span className="sr-only"> (opens Google Calendar in a new tab)</span>
          </span>
          <span
            aria-live="polite"
            className={`${label} ${opened ? "" : "translate-y-2 opacity-0 blur-[2px] motion-reduce:translate-none"}`}
          >
            {opened && (
              <>
                <Check aria-hidden="true" className="size-4" />
                Opened
              </>
            )}
          </span>
        </a>
        <a
          href={email}
          className="inline-flex h-11 touch-manipulation items-center rounded-full px-4 text-[15px] max-[379px]:px-0 font-medium text-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]"
        >
          Email me instead
        </a>
      </div>
      <p className="mt-3 text-[13px] text-pretty text-muted-foreground">
        {home ? (
          <>
            Your time. That’s <Roll text={home.time} direction={direction} instant={how === "key"} />
            {home.day} for me in Jakarta.
          </>
        ) : (
          HINT
        )}
      </p>
    </div>
  );
}
