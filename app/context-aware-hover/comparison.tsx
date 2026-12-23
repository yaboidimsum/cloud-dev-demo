"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { SharedCursor } from "./shared-cursor";
import { TracedCover } from "./traced-cover";

const SPEEDS = [
  { rate: 1, label: "1×", name: "Full speed" },
  { rate: 0.5, label: "½×", name: "Half speed" },
  { rate: 0.25, label: "¼×", name: "Quarter speed" },
];
// Shapes for screen recordings. "fill" is the whole window.
const FRAMES = { fill: 0, "4:5": 4 / 5, "1:1": 1, "16:9": 16 / 9 };
type Frame = keyof typeof FRAMES;

const SIDES = [
  { aware: false, name: "Plain", detail: "Always in the middle" },
  { aware: true, name: "Context-aware", detail: "Where the cursor crossed the edge" },
];

const chip =
  "inline-flex h-9 cursor-pointer items-center rounded-full px-3.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground aria-pressed:bg-secondary aria-pressed:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * Plain and context-aware hover under one cursor.
 * Keys for recording: H hides the controls, F changes the shape, R restarts the cursor.
 */
export default function Comparison() {
  const [cursor] = useState(() => new SharedCursor());
  const [rate, setRate] = useState(1);
  const [frame, setFrame] = useState<Frame>("fill");
  const [bare, setBare] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const side = useRef<number | null>(null);

  const slow = (next: number) => {
    cursor.rate = next;
    setRate(next);
  };

  useEffect(() => {
    const resized = new ResizeObserver(() => cursor.play(500));
    resized.observe(stageRef.current!);
    return () => {
      resized.disconnect();
      cursor.stop();
    };
  }, [cursor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === "h") setBare((b) => !b);
      if (key === "r") {
        cursor.lift();
        cursor.play(300);
      }
      if (key === "f") {
        const frames = Object.keys(FRAMES) as Frame[];
        setFrame((f) => frames[(frames.indexOf(f) + 1) % frames.length]);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [cursor]);

  // Whichever half the pointer is over, both panels get its place in that half.
  const drive = (e: PointerEvent) => {
    const stage = stageRef.current!;
    const box = stage.getBoundingClientRect();
    const half = e.clientX < box.left + box.width / 2 ? 0 : 1;
    if (side.current !== null && side.current !== half) cursor.lift();
    side.current = half;
    const panel = stage.querySelectorAll("[data-panel]")[half].getBoundingClientRect();
    cursor.drive({ x: e.clientX - panel.left, y: e.clientY - panel.top });
  };
  const release = useCallback(() => {
    side.current = null;
    cursor.drive(null);
  }, [cursor]);

  const ratio = FRAMES[frame];
  return (
    // Covers the page, background included, so a recording has nothing else in it.
    <div className="fixed inset-0 z-[60] flex flex-col bg-background pt-[env(safe-area-inset-top,0px)]">
      {bare && <style>{"nextjs-portal{display:none}"}</style>}
      <div className="grid min-h-0 flex-1 place-items-center [container-type:size]">
        <div
          ref={stageRef}
          onPointerMove={drive}
          onPointerDown={drive}
          onPointerLeave={release}
          onPointerCancel={release}
          onPointerUp={(e) => e.pointerType !== "mouse" && release()}
          className="cursor-none touch-none select-none [container-type:size]"
          style={
            ratio ? { width: `min(100cqw, 100cqh * ${ratio})`, aspectRatio: ratio } : { width: "100%", height: "100%" }
          }
        >
          <div className="flex size-full flex-col p-[5cqmin]">
            <h1 className="text-center text-[length:max(24px,5.2cqmin)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-foreground">
              Where does your hover start?
            </h1>
            <div className="mt-[4cqmin] grid min-h-0 flex-1 grid-cols-2">
              {SIDES.map(({ aware, name, detail }) => (
                <section
                  key={name}
                  className={`flex min-w-0 flex-col ${aware ? "border-l border-border pl-[3cqmin]" : "pr-[3cqmin]"}`}
                >
                  <h2
                    className={`text-center text-[length:max(15px,2.9cqmin)] font-semibold tracking-[-0.015em] ${aware ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {name}
                  </h2>
                  <p className="mt-[0.4cqmin] text-center text-[length:max(12px,2.2cqmin)] text-balance max-sm:min-h-[2lh] text-muted-foreground">
                    {detail}
                  </p>
                  <TracedCover cursor={cursor} aware={aware} rate={rate} />
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
      {!bare && (
        <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
          <Link href="/" className={chip}>
            Awan
          </Link>
          <div role="group" aria-label="Speed" className="flex gap-1">
            {SPEEDS.map((s) => (
              <button
                key={s.rate}
                type="button"
                aria-label={s.name}
                aria-pressed={rate === s.rate}
                onClick={() => slow(s.rate)}
                className={chip}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
