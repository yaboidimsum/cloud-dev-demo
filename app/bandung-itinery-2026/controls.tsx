"use client";

import { Navigation, Zap } from "lucide-react";
import { atCharger, directions, isFast, type NearCharger } from "./trip";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Native radios styled as one segmented row: arrow keys and screen readers work for free.
export function Choice<T extends string>({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-xs text-muted-foreground">{label}</legend>
      <div className="inline-flex max-w-full rounded-lg bg-muted p-1">
        {options.map((o) => (
          <label
            key={o.value}
            className="relative flex min-h-11 cursor-pointer touch-manipulation items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 select-none has-checked:bg-card has-checked:text-foreground has-checked:shadow-[var(--elevation-raised)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// `compact` drops the word on phones, where a charger row has no room for it.
export function Navigate({ to, label, compact = false }: { to: string; label: string; compact?: boolean }) {
  return (
    <a
      href={directions(to)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Navigate to ${label} in Google Maps (opens in new tab)`}
      className={`inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-[background-color,color,scale] duration-150 ease-out select-none hover:bg-muted hover:text-foreground active:scale-[0.96] ${focusRing} ${compact ? "max-sm:w-11 max-sm:px-0" : ""}`}
    >
      <Navigation className="size-4" aria-hidden="true" />
      <span className={compact ? "max-sm:hidden" : undefined}>Navigate</span>
    </a>
  );
}

// A row that picks what the map above it shows. `action` sits outside the button.
export function PickRow({
  icon,
  title,
  detail,
  note,
  active,
  onPick,
  action,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
  note?: string;
  active: boolean;
  onPick: () => void;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <li className={`flex items-center gap-1 rounded-lg pr-1 transition-colors duration-150 ${active ? "bg-card shadow-[var(--elevation-raised)]" : ""}`}>
      <button
        type="button"
        aria-pressed={active}
        onClick={onPick}
        className={`flex min-h-11 min-w-0 flex-1 cursor-pointer touch-manipulation items-start gap-3 rounded-lg p-3 text-left ${focusRing}`}
      >
        <span aria-hidden="true" className="mt-0.5 shrink-0">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-foreground">{title}</span>
          <span className="block text-xs text-pretty tabular-nums text-muted-foreground">{detail}</span>
          {note && <span className="block text-xs text-pretty text-muted-foreground">{note}</span>}
          {children}
        </span>
      </button>
      {action}
    </li>
  );
}

export function ChargerRow({ near }: { near: NearCharger }) {
  const { charger: c, km } = near;
  return (
    <li className="flex items-center gap-3 py-2.5">
      <Zap
        aria-hidden="true"
        className={`size-4 shrink-0 ${isFast(c) ? "fill-current text-foreground" : "text-muted-foreground"}`}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{c.name}</p>
        <p className="text-xs text-pretty text-muted-foreground">
          <span className="tabular-nums">
            {km} km · {c.kw} kW
          </span>
          <br />
          {c.address}
          <br />
          {atCharger(c)}
        </p>
      </div>
      <Navigate to={c.to} label={c.name} compact />
    </li>
  );
}

// Battery left, as a bar and a number. Turns red below 20%, with the words to match.
export function Battery({ pct }: { pct: number }) {
  const low = pct < 20;
  const shown = Math.max(0, Math.round(pct));
  return (
    <span className="inline-flex items-center gap-2 text-xs tabular-nums">
      <span aria-hidden="true" className="relative h-1.5 w-12 overflow-hidden rounded-full bg-muted">
        <span
          className={`absolute inset-0 origin-left rounded-full ${low ? "bg-red-600 dark:bg-red-400" : "bg-foreground"}`}
          style={{ transform: `scaleX(${shown / 100})` }}
        />
      </span>
      <span className={low ? "font-medium text-red-700 dark:text-red-400" : "text-foreground"}>
        {pct <= 0 ? "Empty, charge first" : low ? `${shown}%, charge first` : `${shown}%`}
      </span>
    </span>
  );
}
