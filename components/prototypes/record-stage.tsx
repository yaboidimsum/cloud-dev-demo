"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Prototype } from "@/lib/prototypes";
import "./picker.css";

type Props = Pick<Prototype, "kept" | "rejected" | "live" | "title"> & { shot: string };

/**
 * A prototype whose versions haven't been rebuilt here yet: the same picker as the live ones, over the
 * record. The kept version is what shipped; each rejected one is its name and why it lost.
 */
export function RecordStage({ kept, rejected, live, title, shot }: Props) {
  const versions = [kept.name, ...rejected.map((r) => r.name)];
  const [index, setIndex] = useState(0);
  const pick = useCallback(
    (i: number) => {
      if (i < 0 || i >= versions.length) return;
      setIndex(i);
      const url = new URL(location.href);
      url.searchParams.set("v", String(i + 1));
      history.replaceState(null, "", url);
    },
    [versions.length],
  );
  useEffect(() => {
    const v = parseInt(new URLSearchParams(location.search).get("v") ?? "", 10);
    if (v >= 1 && v <= versions.length) setIndex(v - 1);
  }, [versions.length]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= versions.length) pick(n - 1);
      else if (e.key === "ArrowRight") pick((index + 1) % versions.length);
      else if (e.key === "ArrowLeft") pick((index - 1 + versions.length) % versions.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, pick, versions.length]);

  const r = index > 0 ? rejected[index - 1] : null;
  return (
    <div className="rounded-2xl border border-border bg-muted/25 p-3 sm:p-4">
      <Picker versions={versions} index={index} onPick={pick} />
      {/* Two lines, always: the frame below doesn't move as the note changes. The full reasons are under the stage. */}
      <p className="mt-3 mb-3 line-clamp-2 h-10 px-1 text-sm leading-5" aria-live="polite">
        <span className="font-semibold text-foreground">
          {index + 1}. {versions[index]}
        </span>{" "}
        <span className="text-muted-foreground">
          {r ? (
            <>
              <span className="font-medium text-foreground">Rejected</span>: {r.why}
            </>
          ) : (
            <>
              <span className="font-medium text-green-700 dark:text-green-400">Kept</span>: {kept.detail.split(/(?<=\.)\s/)[0]}
            </>
          )}
        </span>
      </p>
      {/* One frame for every version, so switching never moves the page. */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-background">
        {r ? (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div className="max-w-[46ch]">
              <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Version {index + 1} · rejected</p>
              <p className="mt-2 text-2xl font-medium text-balance text-foreground">{r.name}</p>
              <p className="mt-3 text-sm text-pretty text-muted-foreground">{r.why}</p>
              <p className="mt-5 text-xs text-pretty text-muted-foreground/80">This version isn&rsquo;t rebuilt here yet; its code is being brought back.</p>
            </div>
          </div>
        ) : (
          <Image src={shot} alt={`${kept.name}, as it shipped in ${title}`} fill sizes="(min-width: 768px) 672px, 100vw" className="object-cover object-top" priority />
        )}
      </div>
      <p className="mt-3 px-1 text-xs text-pretty text-muted-foreground">
        The kept version is shown as it shipped.{" "}
        <Link href={live.href} className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground">
          See it live
        </Link>
        .
      </p>
    </div>
  );
}

function Picker({ versions, index, onPick }: { versions: string[]; index: number; onPick: (i: number) => void }) {
  const nav = useRef<HTMLElement>(null);
  const highlight = useRef<HTMLSpanElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  useLayoutEffect(() => {
    const move = () => {
      const el = items.current[index];
      if (!el || !highlight.current) return;
      highlight.current.style.width = `${el.offsetWidth}px`;
      highlight.current.style.transform = `translateX(${el.offsetLeft}px)`;
    };
    move();
    addEventListener("resize", move);
    return () => removeEventListener("resize", move);
  }, [index, versions]);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => nav.current?.setAttribute("data-ready", "")));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <nav ref={nav} className="proto-picker" data-position="stage" aria-label="Prototype versions">
      <span ref={highlight} className="proto-picker-highlight" aria-hidden="true" />
      {versions.map((v, i) => (
        <button
          key={v}
          ref={(el) => void (items.current[i] = el)}
          type="button"
          className="proto-picker-item"
          data-active={i === index ? "" : undefined}
          aria-current={i === index ? "true" : undefined}
          onClick={() => onPick(i)}
        >
          {v}
        </button>
      ))}
    </nav>
  );
}
