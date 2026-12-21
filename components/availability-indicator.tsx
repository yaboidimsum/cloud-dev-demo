interface AvailabilityIndicatorProps {
  available?: boolean;
}

export default function AvailabilityIndicator({
  available = true,
}: AvailabilityIndicatorProps) {
  return (
    <p className="flex items-baseline gap-2 text-sm text-muted-foreground">
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 -translate-y-px rounded-full ${
          available
            ? "bg-[oklch(0.65_0.15_150)] dark:bg-[oklch(0.72_0.12_150)]"
            : "bg-[oklch(0.62_0.15_25)] dark:bg-[oklch(0.72_0.12_25)]"
        }`}
      />
      {available ? "Open to new roles and freelance work" : "Not taking new work right now"}
    </p>
  );
}
