"use client";

import "./picker.css";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Prototype } from "@/lib/prototypes";
import type { Control, Demo, Note, Values } from "./types";

const initial = (controls: Control[]): Values =>
  Object.fromEntries(controls.map((c) => [c.key, c.value]));

// The decision record names variants its own way ("Scaled for everything"); match the picker's
// short names against it. Demos add notes where the names don't line up.
function noteFor(name: string, record: Pick<Prototype, "kept" | "rejected">): Note | undefined {
  const n = name.toLowerCase();
  if (record.kept.name.toLowerCase().includes(n)) return { status: "Kept", text: record.kept.detail.split(/(?<=\.)\s/)[0] };
  const r = record.rejected.find((x) => x.name.toLowerCase().includes(n));
  return r && { status: "Rejected", text: r.why };
}

const show = (c: Control, v: number | string) =>
  c.type === "range" ? `${+(+v).toFixed(c.step < 0.01 ? 3 : c.step < 1 ? 2 : 0)}${c.unit ?? ""}` : String(v);

// One prototype: the picker (variants), the control panel (numbers), and the stage.
export function Harness<D>({
  demo,
  data,
  record,
}: {
  demo: Demo<D>;
  data: D;
  /** The decision record: what was kept, what was rejected and why. */
  record: Pick<Prototype, "kept" | "rejected">;
}) {
  const [values, setValues] = useState<Values>(() => initial(demo.controls));
  const variants = useMemo(
    () => (typeof demo.variants === "function" ? demo.variants(values) : demo.variants),
    [demo, values],
  );
  const [current, setCurrent] = useState(0);
  const [run, setRun] = useState(0);
  const index = Math.min(current, variants.length - 1);
  const variant = variants[index];

  const pick = useCallback(
    (i: number) => {
      if (i < 0 || i >= variants.length) return;
      setCurrent(i);
      setRun((r) => r + 1);
      const url = new URL(location.href);
      url.searchParams.set("v", String(i + 1));
      history.replaceState(null, "", url);
    },
    [variants.length],
  );

  // Selection survives a reload through ?v=.
  useEffect(() => {
    const v = parseInt(new URLSearchParams(location.search).get("v") ?? "", 10);
    if (v >= 1) setCurrent(v - 1);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= variants.length) pick(n - 1);
      else if (e.key === "ArrowRight") pick((index + 1) % variants.length);
      else if (e.key === "ArrowLeft") pick((index - 1 + variants.length) % variants.length);
      else if (e.key === "r" || e.key === "R") setRun((r) => r + 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [variants.length, index, pick]);

  const set = (c: Control, v: number | string) => {
    setValues((now) => ({ ...now, [c.key]: v }));
    // A control that swaps the variant set starts it from its first variant.
    if (typeof demo.variants === "function" && c.type === "select") setCurrent(0);
  };

  // Controls write CSS variables on the stage root, for demos that style from them.
  const vars = Object.fromEntries(
    demo.controls.map((c) => [`--${c.key}`, c.type === "range" ? `${values[c.key]}${c.unit ?? ""}` : values[c.key]]),
  ) as CSSProperties;

  const visible = demo.controls.filter((c) => !c.only || c.only.includes(variant));
  const note = demo.notes?.[variant] ?? noteFor(variant, record);
  const View = demo.View;

  return (
    // The stage: the picker at its top, what's showing and what became of it, then the prototype itself.
    <div className="rounded-2xl border border-border bg-muted/25 p-3 sm:p-4">
      <Picker variants={variants} index={index} onPick={pick} onReplay={demo.motion ? () => setRun((r) => r + 1) : undefined} />
      <div className="mt-3 mb-3 flex min-h-11 flex-wrap items-baseline gap-x-2 gap-y-1 px-1 text-sm" aria-live="polite">
        <span className="font-semibold text-foreground">
          {index + 1}. {variant}
        </span>
        {note && (
          <span className="text-muted-foreground">
            <span
              className={
                note.status === "Kept"
                  ? "font-medium text-green-700 dark:text-green-400"
                  : "font-medium text-foreground"
              }
            >
              {note.status}
            </span>
            {note.text && <>: {note.text}</>}
          </span>
        )}
      </div>
      <section aria-label={`Prototype, showing ${variant}`} style={vars} className="relative">
        <View key={`${variant}-${run}`} variant={variant} values={values} run={run} data={data} />
      </section>
      {demo.controls.length > 0 && <Panel controls={visible} all={demo.controls} values={values} onChange={set} />}
    </div>
  );
}

function Picker({
  variants,
  index,
  onPick,
  onReplay,
}: {
  variants: string[];
  index: number;
  onPick: (i: number) => void;
  onReplay?: () => void;
}) {
  const nav = useRef<HTMLElement>(null);
  const highlight = useRef<HTMLSpanElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useLayoutEffect(() => {
    const move = () => {
      const el = items.current[index];
      if (!el || !highlight.current) return;
      highlight.current.style.width = `${el.offsetWidth}px`;
      highlight.current.style.transform = `translateX(${el.offsetLeft}px)`;
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
    };
    move();
    addEventListener("resize", move);
    return () => removeEventListener("resize", move);
  }, [index, variants]);

  // Enable the slide only after first paint, so load doesn't animate.
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => nav.current?.setAttribute("data-ready", "")),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <nav ref={nav} className="proto-picker" data-position="stage" aria-label="Prototype variants">
      <span ref={highlight} className="proto-picker-highlight" aria-hidden="true" />
      {variants.map((v, i) => (
        <button
          key={v}
          ref={(el) => {
            items.current[i] = el;
          }}
          type="button"
          className="proto-picker-item"
          data-active={i === index ? "" : undefined}
          aria-current={i === index ? "true" : undefined}
          onClick={() => onPick(i)}
        >
          {v}
        </button>
      ))}
      {onReplay && (
        <>
          <span className="proto-picker-divider" aria-hidden="true" />
          <button type="button" className="proto-picker-item proto-picker-replay" aria-label="Replay animation (R)" onClick={onReplay}>
            ↻
          </button>
        </>
      )}
    </nav>
  );
}

function Panel({
  controls,
  all,
  values,
  onChange,
}: {
  controls: Control[];
  all: Control[];
  values: Values;
  onChange: (c: Control, v: number | string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  // Open by default where there's room beside the content.
  useEffect(() => setOpen(matchMedia("(min-width: 1280px)").matches), []);

  const config = controls.map((c) => `${c.label.toLowerCase()}: ${show(c, values[c.key])}`).join(" · ");
  const reset = () => all.forEach((c) => onChange(c, c.value));

  return (
    <div className="proto-panel" data-collapsed={open ? undefined : ""} role="region" aria-label="Prototype controls">
      <div className="proto-panel-head">
        <button type="button" className="proto-panel-button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          Controls {open ? "−" : "+"}
        </button>
        {open && (
          <span style={{ display: "flex" }}>
            <button type="button" className="proto-panel-button" onClick={reset}>
              Reset
            </button>
            <button
              type="button"
              className="proto-panel-button"
              onClick={async () => {
                const ok = await navigator.clipboard.writeText(config).then(() => true, () => false);
                if (!ok) return;
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </span>
        )}
      </div>
      {open && (
        <div className="proto-panel-rows">
          {controls.map((c) => {
            const id = `proto-${c.key}`;
            return (
              <div key={c.key} className="proto-panel-row">
                <label htmlFor={id} className="proto-panel-label">
                  <span>{c.label}</span>
                  <span className="proto-panel-value">{show(c, values[c.key])}</span>
                </label>
                {c.type === "range" ? (
                  <input
                    id={id}
                    type="range"
                    min={c.min}
                    max={c.max}
                    step={c.step}
                    value={values[c.key]}
                    onChange={(e) => onChange(c, +e.target.value)}
                  />
                ) : (
                  <select id={id} value={values[c.key]} onChange={(e) => onChange(c, e.target.value)}>
                    {c.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                )}
              </div>
            );
          })}
          {controls.length === 0 && <p className="proto-panel-label">Nothing to tune on this variant.</p>}
        </div>
      )}
    </div>
  );
}
