const block = "motion-safe:animate-pulse dither-block rounded-md bg-muted";

// Same breakpoints as FilterBar: segmented control from `segmentedFrom` up, Filter button below.
const BREAKPOINT = {
  sm: { segmented: "max-sm:hidden", trigger: "sm:hidden" },
  md: { segmented: "max-md:hidden", trigger: "md:hidden" },
} as const;

// Mirrors components/filter-bar.tsx box for box: 48px segmented row (40px items, 2px gaps, 4px inset),
// 12px gap, 40px search row, 32px below.
export default function FilterBarSkeleton({
  chips,
  segmentedFrom = "sm",
  secondary = false,
}: {
  chips: number[];
  segmentedFrom?: keyof typeof BREAKPOINT;
  secondary?: boolean;
}) {
  const at = BREAKPOINT[segmentedFrom];
  return (
    <div className="mb-8 flex flex-col gap-3">
      <div className={`flex gap-0.5 self-start p-1 ${at.segmented}`}>
        {chips.map((w, i) => (
          <div key={i} className={`h-10 ${block}`} style={{ width: w }} />
        ))}
      </div>
      <div className="flex gap-2">
        <div className={`h-10 min-w-0 flex-1 ${block}`} />
        {secondary && <div className={`h-10 w-48 shrink-0 ${block} ${at.segmented}`} />}
        <div className={`h-10 w-32 shrink-0 ${block} ${at.trigger}`} />
      </div>
    </div>
  );
}
