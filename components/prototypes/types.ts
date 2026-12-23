import type { ComponentType } from "react";

export type Values = Record<string, number | string>;

type Shared = {
  key: string;
  label: string;
  /** Only shown (and only meaningful) for these variants. */
  only?: string[];
};

export type Control =
  | (Shared & { type: "range"; min: number; max: number; step: number; value: number; unit?: string })
  | (Shared & { type: "select"; options: string[]; value: string });

export type DemoProps<D = unknown> = {
  variant: string;
  values: Values;
  /** Bumps on replay (R) and on every variant switch; key animated parts on it. */
  run: number;
  data: D;
};

export type Note = { status: "Kept" | "Rejected" | "Later"; text: string };

export type Demo<D = unknown> = {
  /** What the decision record says about each variant, where picker names differ from it. */
  notes?: Record<string, Note>;
  /** Variant names, in picker order. A function when a control (a "part") swaps the set. */
  variants: string[] | ((values: Values) => string[]);
  controls: Control[];
  /** Show the replay button. */
  motion?: boolean;
  /** The picker sits top-center unless the demo needs the top of the screen. */
  View: ComponentType<DemoProps<D>>;
};
