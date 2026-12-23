"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown, ListFilter, Search, X } from "lucide-react";
import { Drawer } from "vaul";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";

export type FilterOption = { key: string; label: string };

/** An optional second filter: a dropdown beside the search on wide screens, a second group in the sheet. */
export type FilterFacet = {
  label: string;
  options: readonly FilterOption[]; // the first option is the "all" choice
  value: string;
  onValueChange: (value: string) => void;
  countFor: (key: string) => number;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Wide screens get the segmented control; below the breakpoint the same choice moves into a
// bottom sheet next to the search field. Literal class strings so Tailwind sees them.
const BREAKPOINT = {
  sm: { segmented: "max-sm:hidden", trigger: "sm:hidden" },
  md: { segmented: "max-md:hidden", trigger: "md:hidden" },
} as const;

export default function FilterBar({
  label,
  noun,
  options,
  value,
  onValueChange,
  countFor,
  shown,
  query,
  onQueryChange,
  searchPlaceholder,
  segmentedFrom = "sm",
  secondary,
}: {
  label: string;
  noun: [singular: string, plural: string];
  options: readonly FilterOption[];
  value: string;
  onValueChange: (value: string) => void;
  countFor: (key: string) => number;
  shown: number;
  query: string;
  onQueryChange: (query: string) => void;
  searchPlaceholder: string;
  segmentedFrom?: keyof typeof BREAKPOINT;
  secondary?: FilterFacet;
}) {
  const [open, setOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const active = options.find((o) => o.key === value);
  const things = shown === 1 ? noun[0] : noun[1];
  const at = BREAKPOINT[segmentedFrom];
  const secondaryActive = secondary && secondary.value !== secondary.options[0]?.key;
  const activeCount = (value === "all" ? 0 : 1) + (secondaryActive ? 1 : 0);
  const triggerLabel =
    activeCount === 0
      ? "Filter"
      : activeCount === 2
        ? "2 filters"
        : value !== "all" && active
          ? active.label
          : secondary?.options.find((o) => o.key === secondary.value)?.label ?? "Filter";

  return (
    <div className="mb-8 flex flex-col gap-3">
      <SegmentedControl
        aria-label={label}
        value={value}
        onValueChange={(next) => next && onValueChange(next)}
        // Arrow-key moves snap; only pointer changes slide (keyboard actions never animate).
        onKeyDown={(e) => (e.currentTarget.dataset.keyboard = "")}
        onPointerDown={(e) => delete e.currentTarget.dataset.keyboard}
        className={`w-auto self-start border-0 bg-muted p-1 ${at.segmented}`}
      >
        <SegmentedControlIndicator className="left-0 translate-x-(--segmented-control-indicator-left) rounded-md border-0 bg-card shadow-[var(--elevation-raised)] transition-[translate,width] duration-200 ease-[cubic-bezier(0.77,0,0.175,1)] not-data-visible:invisible in-data-keyboard:transition-none data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
        {options.map((o) => (
          <SegmentedControlItem
            key={o.key}
            value={o.key}
            className="min-h-10 flex-none cursor-pointer gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 data-[checked]:text-foreground"
          >
            {o.label}
            <span className="min-w-[2ch] text-start text-xs font-normal tabular-nums text-muted-foreground">
              <Count value={countFor(o.key)} />
            </span>
          </SegmentedControlItem>
        ))}
      </SegmentedControl>

      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={`Search ${noun[1]}`}
            enterKeyHint="search"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="h-11 w-full rounded-md bg-card pr-11 pl-9 text-ellipsis text-base text-foreground shadow-[var(--elevation-raised)] placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-fine:h-10 pointer-fine:text-sm [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                onQueryChange("");
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-0 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-muted-foreground transition-[color,scale] duration-150 ease-[var(--ease-smooth-out)] hover:text-foreground active:scale-[0.96] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {secondary && <FacetSelect facet={secondary} className={at.segmented} />}

        <Drawer.Root open={open} onOpenChange={setOpen}>
          <Drawer.Trigger
            className={`inline-flex h-11 min-w-32 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-card px-3 text-sm font-medium text-foreground shadow-[var(--elevation-raised)] transition-transform duration-150 ease-[var(--ease-smooth-out)] active:scale-[0.96] ${at.trigger} ${focusRing}`}
          >
            <ListFilter aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
            {triggerLabel}
            <span className="sr-only">, {secondary ? "filters" : label.toLowerCase()}</span>
          </Drawer.Trigger>
          <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 z-50 bg-black/30" />
            <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-[1.75rem] border-t border-border bg-card px-3 pt-2.5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] shadow-2xl outline-none dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]">
              <div aria-hidden="true" className="mx-auto h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/30" />
              <Drawer.Title className="px-3 pt-4 text-lg font-medium text-foreground">
                {secondary ? "Filters" : label}
              </Drawer.Title>
              <Drawer.Description className="px-3 pt-1 pb-2 text-sm text-muted-foreground">
                Counts include your search.
              </Drawer.Description>
              <div className="min-h-0 overflow-y-auto overscroll-contain">
                {secondary && <SheetGroupLabel>{label}</SheetGroupLabel>}
                <SheetRadios label={label} options={options} value={value} onValueChange={onValueChange} countFor={countFor} />
                {secondary && (
                  <>
                    <SheetGroupLabel>{secondary.label}</SheetGroupLabel>
                    <SheetRadios
                      label={secondary.label}
                      options={secondary.options}
                      value={secondary.value}
                      onValueChange={secondary.onValueChange}
                      countFor={secondary.countFor}
                    />
                  </>
                )}
              </div>
              <div data-vaul-no-drag="" className="mt-3 grid grid-cols-2 gap-2 px-1">
                <button
                  type="button"
                  onClick={() => {
                    onValueChange("all");
                    if (secondary) secondary.onValueChange(secondary.options[0].key);
                  }}
                  disabled={activeCount === 0}
                  className={`min-h-12 cursor-pointer rounded-xl bg-muted text-sm font-medium text-foreground transition-[scale,opacity] duration-150 ease-[var(--ease-smooth-out)] active:scale-[0.96] disabled:cursor-default disabled:opacity-50 disabled:active:scale-100 ${focusRing}`}
                >
                  Reset
                </button>
                <Drawer.Close
                  className={`min-h-12 cursor-pointer rounded-xl bg-foreground text-sm font-medium text-background transition-transform duration-150 ease-[var(--ease-smooth-out)] active:scale-[0.96] ${focusRing}`}
                >
                  Show {shown} {things}
                </Drawer.Close>
              </div>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      </div>

      <p className="sr-only" aria-live="polite">
        {shown} {things} shown
      </p>
    </div>
  );
}

function SheetGroupLabel({ children }: { children: React.ReactNode }) {
  return <p className="px-3 pt-4 pb-1 text-xs font-medium text-muted-foreground">{children}</p>;
}

function SheetRadios({
  label,
  options,
  value,
  onValueChange,
  countFor,
}: {
  label: string;
  options: readonly FilterOption[];
  value: string;
  onValueChange: (value: string) => void;
  countFor: (key: string) => number;
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => next && onValueChange(String(next))}
      className="flex flex-col gap-0 divide-y divide-border"
    >
      {options.map((o) => (
        <label
          key={o.key}
          className="flex min-h-13 cursor-pointer touch-manipulation items-center gap-3 px-3 text-base text-foreground select-none active:bg-muted/60"
        >
          <Radio value={o.key}>
            <RadioIndicator />
          </Radio>
          <span className="min-w-0 flex-1 truncate">{o.label}</span>
          <span className="text-sm tabular-nums text-muted-foreground">{countFor(o.key)}</span>
        </label>
      ))}
    </RadioGroup>
  );
}

function FacetSelect({ facet, className }: { facet: FilterFacet; className: string }) {
  return (
    <Select
      items={facet.options.map((o) => ({ value: o.key, label: o.label }))}
      value={facet.value}
      onValueChange={(next) => next && facet.onValueChange(String(next))}
    >
      <SelectLabel className="sr-only">{facet.label}</SelectLabel>
      <SelectTrigger
        className={`inline-flex h-10 w-48 shrink-0 cursor-pointer items-center justify-between gap-2 rounded-md border-0 bg-card px-3 text-sm font-medium text-foreground shadow-[var(--elevation-raised)] transition-transform duration-150 ease-[var(--ease-smooth-out)] active:scale-[0.96] ${focusRing} ${className}`}
      >
        <span className="min-w-0 truncate">
          <SelectValue />
        </span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
      </SelectTrigger>
      {/* Scales from the trigger; the exit is quicker than the entrance. */}
      <SelectContent className="z-50 max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-lg border-0 bg-card p-1 shadow-[var(--elevation-raised)] transition-[opacity,scale] duration-150 ease-[var(--ease-smooth-out)] data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[ending-style]:duration-100 data-[starting-style]:scale-[0.96] data-[starting-style]:opacity-0 motion-reduce:transition-opacity">
        {facet.options.map((o) => {
          const count = facet.countFor(o.key);
          return (
            <SelectItem
              key={o.key}
              value={o.key}
              disabled={count === 0 && o.key !== facet.value}
              className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-foreground outline-none select-none data-[disabled]:cursor-default data-[disabled]:opacity-50 data-[highlighted]:bg-muted"
            >
              <span className="grid w-4 shrink-0 place-items-center">
                <SelectItemIndicator>
                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                </SelectItemIndicator>
              </span>
              <span className="min-w-0 flex-1 truncate">{o.label}</span>
              <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

/** A count that rolls in from the way it changed: up from below when it grew, down from above when it shrank. */
function Count({ value }: { value: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const was = useRef(value);
  useLayoutEffect(() => {
    const from = was.current;
    was.current = value;
    if (from === value || !el.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.current.animate([{ transform: `translateY(${value > from ? 60 : -60}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], {
      duration: 220,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    });
  }, [value]);
  return (
    <span ref={el} className="inline-block">
      {value}
    </span>
  );
}
