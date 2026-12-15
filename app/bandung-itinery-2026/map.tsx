"use client";

import { useState } from "react";
import { MapPin, Zap } from "lucide-react";
import { focusRing } from "./controls";
import { chargerMap, isFast, pinMap, type Place } from "./trip";

// `key` swaps the iframe instead of its src, which would add a Back-button step per map.
export function GoogleMap({ src, title, className }: { src: string; title: string; className: string }) {
  return (
    <div className={`h-[340px] overflow-hidden rounded-lg bg-muted outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 ${className}`}>
      <iframe
        key={src}
        src={src}
        title={title}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="block size-full border-0"
      />
    </div>
  );
}

/** The map for a stop: its own pin, or the live route to one of its chargers. */
function mapFor(place: Place, charger: number | null) {
  const near = charger === null ? undefined : place.chargers[charger];
  return near
    ? { src: chargerMap(place, near.charger), title: `Route from ${place.name} to ${near.charger.name}` }
    : { src: pinMap(place), title: `Map of ${place.name}` };
}

function MapTabs({
  place,
  charger,
  onPick,
}: {
  place: Place;
  charger: number | null;
  onPick: (i: number | null) => void;
}) {
  const tab = (active: boolean) =>
    `inline-flex min-h-11 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-[background-color,color,scale] duration-150 ease-out select-none active:scale-[0.96] ${focusRing} ${
      active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
    }`;
  return (
    <div role="group" aria-label={`Map of ${place.name}`} className="-mx-1 flex gap-1 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none]">
      <button type="button" aria-pressed={charger === null} onClick={() => onPick(null)} className={tab(charger === null)}>
        <MapPin className="size-4" aria-hidden="true" /> Stop
      </button>
      {place.chargers.map(({ charger: c, km }, i) => (
        <button key={c.name} type="button" aria-pressed={charger === i} onClick={() => onPick(i)} className={tab(charger === i)}>
          <Zap className={`size-4 ${isFast(c) ? "fill-current" : ""}`} aria-hidden="true" />
          <span className="whitespace-nowrap tabular-nums">
            {c.kw} kW, {km} km
          </span>
        </button>
      ))}
    </div>
  );
}

export function StopMap({ place }: { place: Place }) {
  const [charger, setCharger] = useState<number | null>(null);
  return (
    <div>
      <MapTabs place={place} charger={charger} onPick={setCharger} />
      <GoogleMap {...mapFor(place, charger)} className="mt-1" />
    </div>
  );
}
