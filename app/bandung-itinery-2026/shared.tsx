import { TriangleAlert, Zap } from "lucide-react";
import { Navigate } from "./controls";
import { duration, type ChargeStop, type DayTwo, type Night } from "./trip";

export const NIGHTS: { value: Night; label: string }[] = [
  { value: "braga", label: "Braga" },
  { value: "dago", label: "Cafe Dago" },
];
export const DAY2: { value: DayTwo; label: string }[] = [
  { value: "ciwidey", label: "Ciwidey" },
  { value: "rafting", label: "Rafting" },
];

export function Warning({ text }: { text: string }) {
  return (
    <p className="flex gap-2.5 rounded-lg bg-amber-100 p-3 text-sm text-pretty text-amber-950 dark:bg-amber-950 dark:text-amber-100">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{text}</span>
    </p>
  );
}

/** The charging stop on the way home: where, how far, whether you need it, and the way back. */
export function ChargeDetails({ charge }: { charge: ChargeStop }) {
  const { charger: c, leg, home } = charge;
  return (
    <div className="rounded-lg bg-card p-4 shadow-[var(--elevation-raised)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Zap aria-hidden="true" className="size-3.5 shrink-0 fill-current" /> SPKLU on the way home
          </p>
          <p className="mt-1 text-base/6 font-semibold text-balance text-foreground">{c.name}</p>
          <p className="text-sm text-muted-foreground">
            {c.address}, {c.kw} kW
          </p>
        </div>
        <div className="-mt-2 -mr-2">
          <Navigate to={c.to} label={c.name} compact />
        </div>
      </div>
      <p className="mt-2 text-sm text-pretty tabular-nums text-foreground">{charge.advice}</p>
      <p className="mt-1 text-xs text-pretty tabular-nums text-muted-foreground">
        {leg.km} km, {duration(leg.min)} from {charge.from.name}. Then {home.km} km, {duration(home.min)} to Ciwalk.
      </p>
    </div>
  );
}
