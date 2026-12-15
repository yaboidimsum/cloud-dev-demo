"use client";

import { useId, useState } from "react";
import { ChevronDown, Zap } from "lucide-react";
import { Battery, ChargerRow, Choice, Navigate, focusRing } from "./controls";
import { StopMap } from "./map";
import { Meet } from "./meet";
import { DriveIn, NearHome } from "./spklu";
import { duration, leaveBy, plan, type Choices, type Day, type Stop } from "./trip";
import { useStored } from "./use-stored";
import { ChargeDetails, DAY2, NIGHTS, Warning } from "./shared";

function StopItem({ stop, last }: { stop: Stop; last: boolean }) {
  const { place, leg } = stop;
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <li className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[4rem_minmax(0,1fr)]">
      {leg && (
        <>
          <span aria-hidden="true" />
          <p className="border-l border-dashed border-border py-4 pl-5 text-xs tabular-nums text-muted-foreground">
            Leave by {leaveBy(stop.time, leg.min)}, {leg.km} km, {duration(leg.min)}
          </p>
        </>
      )}
      <p className="text-sm/6 font-medium tabular-nums text-foreground">{stop.time}</p>
      <div className="relative border-l border-border pl-5">
        <span aria-hidden="true" className="absolute top-2 -left-[4.5px] size-2 rounded-full bg-foreground ring-4 ring-background" />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base/6 font-semibold text-balance text-foreground">{place.name}</h3>
            <p className="text-sm text-muted-foreground">{place.area}</p>
          </div>
          <div className="-mt-2.5 -mr-3">
            <Navigate to={place.query} label={place.name} />
          </div>
        </div>
        <p className="mt-2 max-w-[60ch] text-sm text-pretty text-foreground">{place.todo}</p>
        {place.hours && <p className="mt-1 text-xs tabular-nums text-muted-foreground">Open {place.hours}</p>}
        {/* The day's last stop is followed by its charging stop, so it doesn't repeat one here. */}
        {!last && !open && (
          <div className="mt-3 border-t border-border">
            <p className="pt-2.5 text-xs font-medium text-muted-foreground">Nearest SPKLU</p>
            <ul><ChargerRow near={place.chargers[0]} /></ul>
          </div>
        )}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((o) => !o)}
            className={`inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-1 text-left text-sm text-muted-foreground transition-colors duration-150 select-none hover:text-foreground ${focusRing}`}
          >
            {open ? "Hide map" : `Map and all ${place.chargers.length} SPKLU`}
            <ChevronDown aria-hidden="true" className={`size-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
          </button>
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            Battery <Battery pct={stop.battery} />
          </span>
        </div>
        {/* Phones: the open panel takes the full width, over the time column. */}
        <div id={id} hidden={!open} className="relative bg-background pt-1 pb-2 max-sm:-ml-[5.5rem]">
          {open && (
            <>
              <StopMap place={place} />
              <ul className="mt-2 divide-y divide-border">
                {place.chargers.map((n) => <ChargerRow key={n.charger.name} near={n} />)}
              </ul>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

function DaySection({ day, children }: { day: Day; children?: React.ReactNode }) {
  return (
    <section aria-labelledby={`day-${day.n}`}>
      <div className="mb-4 border-b border-border pb-3">
        <h2 id={`day-${day.n}`} className="text-xl font-medium text-balance text-foreground">
          Day {day.n}. {day.title}
        </h2>
        <p className="mt-1 text-sm tabular-nums text-muted-foreground">
          {day.km} km, uses about {Math.round(day.used)}% of the battery
        </p>
      </div>
      {day.warning && <div className="mb-6"><Warning text={day.warning} /></div>}
      {children && <div className="mb-6">{children}</div>}
      <ol>
        {day.stops.map((s, i) => (
          <StopItem key={`${day.n}-${s.id}`} stop={s} last={i === day.stops.length - 1} />
        ))}
        <li className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[4rem_minmax(0,1fr)]">
          <span aria-hidden="true" />
          <div className="relative border-l border-border pt-5 pl-5">
            <span aria-hidden="true" className="absolute top-8 -left-3 grid size-6 place-items-center rounded-full bg-foreground text-background ring-4 ring-background">
              <Zap className="size-3.5 fill-current" />
            </span>
            <ChargeDetails charge={day.charge} />
          </div>
        </li>
      </ol>
    </section>
  );
}

// The whole trip in order: the meeting point, the toll drive in, three days, then every SPKLU near the stay.
// Choices sit in the day they change.
export function Timeline() {
  const [choices, save] = useStored<Choices>("bandung-2026", { night1: "braga", day2: "ciwidey" });
  const days = plan(choices);
  return (
    <div className="space-y-14">
      <Meet />
      <DriveIn />
      <DaySection day={days[0]}>
        <Choice label="Tonight (Day 2 gets the other one)" name="night" options={NIGHTS} value={choices.night1} onChange={(night1) => save({ ...choices, night1 })} />
      </DaySection>
      <DaySection day={days[1]}>
        <Choice label="Daytime" name="day2" options={DAY2} value={choices.day2} onChange={(day2) => save({ ...choices, day2 })} />
      </DaySection>
      <DaySection day={days[2]} />
      <NearHome />
    </div>
  );
}
