"use client";

import { useState } from "react";
import { Car, TrainFront } from "lucide-react";
import { Navigate, PickRow } from "./controls";
import { GoogleMap } from "./map";
import { heading, sub } from "./spklu";
import { MEET, duration, leaveBy, routeMap } from "./trip";

/** Where everyone gets in the car, and when each person has to leave. */
export function Meet() {
  const [at, setAt] = useState(0);
  const picked = MEET.travellers[at];
  return (
    <section aria-labelledby="meet">
      <div className="flex items-start justify-between gap-3">
        <h2 id="meet" className={heading}>Meeting up. {MEET.name}, {MEET.time}</h2>
        <div className="-mt-2 -mr-3">
          <Navigate to={MEET.to} label={MEET.name} compact />
        </div>
      </div>
      <p className={sub}>
        Wait at the station&rsquo;s drop-off area. Revo Mall is the station&rsquo;s listed parking, but it may still be closed this early.
      </p>
      <GoogleMap src={routeMap(picked.from, MEET.to, picked.by)} title={`Route to ${MEET.name}, ${picked.who}`} className="mt-4" />
      <ul className="mt-2 space-y-1">
        {MEET.travellers.map((t, i) => {
          const Icon = t.by === "train" ? TrainFront : Car;
          return (
            <PickRow
              key={t.who}
              icon={<Icon className="size-4 text-muted-foreground" />}
              title={t.who}
              detail={`${t.how}, ${duration(t.min)}`}
              note={t.note}
              active={i === at}
              onPick={() => setAt(i)}
              action={
                <span className="shrink-0 px-2 text-right text-xs text-muted-foreground">
                  Leave at
                  <span className="block text-sm font-medium tabular-nums text-foreground">
                    {leaveBy(MEET.time, t.min + (t.wait ?? 0))}
                  </span>
                </span>
              }
            />
          );
        })}
      </ul>
      <p className="mt-3 max-w-[65ch] text-xs text-pretty text-muted-foreground">
        Check the LRT timetable the night before. Trains run less often on weekends.
      </p>
    </section>
  );
}
