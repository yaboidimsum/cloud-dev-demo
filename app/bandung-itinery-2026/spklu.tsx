"use client";

import { useState } from "react";
import { Zap } from "lucide-react";
import { Battery, Navigate, PickRow } from "./controls";
import { GoogleMap } from "./map";
import { CAR, DRIVE, DRIVE_BATTERY, HOME, MEET, NEAR_HOME, atCharger, duration, isFast, routeMap, type NearCharger } from "./trip";

function ChargerPick({ near, active, onPick, children }: { near: NearCharger; active: boolean; onPick: () => void; children?: React.ReactNode }) {
  const { charger: c, km } = near;
  return (
    <PickRow
      icon={<Zap className={`size-4 ${isFast(c) ? "fill-current text-foreground" : "text-muted-foreground"}`} />}
      title={c.name}
      detail={`${km} km · ${c.kw} kW · ${c.address}`}
      note={c.note}
      active={active}
      onPick={onPick}
      action={<Navigate to={c.to} label={c.name} compact />}
    >
      {children}
    </PickRow>
  );
}

export const heading = "text-xl font-medium text-balance text-foreground";
export const sub = "mt-1 max-w-[60ch] text-sm text-pretty tabular-nums text-muted-foreground";

/** Meeting point to Ciwalk: the rest areas with an SPKLU on the Bandung-bound side, in driving order. */
export function DriveIn() {
  const [at, setAt] = useState(DRIVE.pick);
  const left = DRIVE_BATTERY;
  const atPick = left.at[DRIVE.pick];
  const minutes = Math.round(Math.max(0, 80 - Math.max(0, atPick)) * 0.6);
  return (
    <section aria-labelledby="drive">
      <h2 id="drive" className={heading}>Getting there. Bekasi Barat to Ciwalk</h2>
      <p className={sub}>
        {DRIVE.fromMeet.km} km, about {duration(DRIVE.fromMeet.min)} without stops, by the Cikampek and Cipularang tolls
      </p>
      <p className="mt-4 max-w-[60ch] text-sm text-pretty tabular-nums text-foreground">
        Leave Cibubur full and stop once, at KM 88A. You get there with about {Math.max(0, Math.round(atPick))}%
        {minutes > 0 && <>, and {minutes} minutes takes you to 80%</>}. You then reach Ciwalk with about {Math.round(left.arrive)}%.
        Without a stop it would be {left.end <= 0 ? "nothing left" : `about ${Math.round(left.end)}%`}.
      </p>
      <GoogleMap
        src={routeMap(MEET.to, DRIVE.stops[at].charger.to)}
        title={`Route from ${MEET.name} to ${DRIVE.stops[at].charger.name}`}
        className="mt-4"
      />
      <ol className="mt-2 space-y-1">
        {DRIVE.stops.map((s, i) => (
          <ChargerPick key={s.charger.name} near={s} active={i === at} onPick={() => setAt(i)}>
            <span className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              Battery on arrival <Battery pct={left.at[i]} />
            </span>
          </ChargerPick>
        ))}
      </ol>
      <p className="mt-3 max-w-[65ch] text-xs text-pretty text-muted-foreground">
        Distances are from Cibubur, on the ground-level toll. Google may send you up the MBZ elevated toll instead: about 10 km longer,
        and it passes over KM 19A and 39A, so you can&rsquo;t charge there. KM 57A, 72A and 88A come after it. Going home, use the
        Jakarta side: KM 125B, 97B, 88B and 72B.
      </p>
    </section>
  );
}

/** Every SPKLU near the stay, fast ones first. */
export function NearHome() {
  const fast = NEAR_HOME.filter((n) => isFast(n.charger));
  const slow = NEAR_HOME.filter((n) => !isFast(n.charger));
  const [picked, setPicked] = useState(fast[0]);
  const list = (rows: NearCharger[]) => (
    <ul className="space-y-1 sm:columns-2 sm:gap-3 [&>li]:break-inside-avoid">
      {rows.map((n) => <ChargerPick key={n.charger.name} near={n} active={n === picked} onPick={() => setPicked(n)} />)}
    </ul>
  );
  return (
    <section aria-labelledby="near-home">
      <h2 id="near-home" className={heading}>All {NEAR_HOME.length} SPKLU near your stay</h2>
      <p className={sub}>Distances by road from Ciwalk. Tap one to see the route.</p>
      <GoogleMap src={routeMap(HOME.origin, picked.charger.to)} title={`Route from Ciwalk to ${picked.charger.name}`} className="mt-4" />
      <h3 className="mt-5 mb-1 text-sm font-semibold text-foreground">Fast (DC)</h3>
      <p className="mb-2 text-xs tabular-nums text-muted-foreground">
        30 to 80% in about 30 minutes. Your car takes up to {CAR.dc} kW, so a 200 kW plug is no quicker than a 60 kW one.
      </p>
      {list(fast)}
      <h3 className="mt-6 mb-1 text-sm font-semibold text-foreground">Slow, for overnight or a long meal</h3>
      <p className="mb-2 text-xs tabular-nums text-muted-foreground">{atCharger(slow[0].charger)}.</p>
      {list(slow)}
    </section>
  );
}
