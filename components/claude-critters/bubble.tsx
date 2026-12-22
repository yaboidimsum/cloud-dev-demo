"use client";

import { useEffect, useState } from "react";

export const THINK = 700; // the spinner, before the words
export const STREAM = 45; // between words

const SPIN = ["·", "✢", "✳", "✶", "✻", "✽"];
const VERBS = ["Recalling", "Reminiscing", "Remembering", "Pondering", "Noodling"];

/** Claude Code's voice: a spinner while it thinks, then the words stream in. */
export function Bubble({ line, out, origin }: { line: string; out: boolean; origin: string }) {
  const words = line.split(" ");
  const [shown, setShown] = useState(-1); // -1 while thinking
  const [spin, setSpin] = useState(0);
  const [verb] = useState(() => VERBS[Math.floor(Math.random() * VERBS.length)]);
  useEffect(() => {
    const turn = setInterval(() => setSpin((s) => s + 1), 120);
    let flow: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      clearInterval(turn);
      let n = 0;
      setShown(0);
      flow = setInterval(() => {
        n += 1;
        setShown(n);
        if (n >= words.length) clearInterval(flow);
      }, STREAM);
    }, THINK);
    return () => {
      clearInterval(turn);
      clearTimeout(start);
      clearInterval(flow);
    };
  }, [words.length]);
  const thinking = shown < 0;
  return (
    <div
      data-out={out || undefined}
      style={{ transformOrigin: origin }}
      className="w-max max-w-full rounded-[10px] bg-zinc-950 px-3 py-2.5 font-mono text-[12.5px] leading-[1.55] text-zinc-100 shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_8px_24px_-6px_rgb(0_0_0/0.45)] transition-[opacity,scale] duration-200 ease-out starting:scale-90 starting:opacity-0 data-out:scale-95 data-out:opacity-0 data-out:duration-150 motion-reduce:transition-opacity"
    >
      <p className="flex gap-2">
        <span aria-hidden="true" className="w-[1ch] shrink-0 text-[#d97757]">
          {thinking ? SPIN[spin % SPIN.length] : "✻"}
        </span>
        {/* The whole line and the verb share one cell from the start, so the bubble is as wide as the
            wider of the two and never grows or shrinks while it thinks and streams. */}
        <span className="relative grid min-w-0 text-pretty">
          <span className="sr-only">{line}</span>
          <span aria-hidden="true" className="[grid-area:1/1]">
            {words.map((w, i) => (
              <span key={i} className={`transition-opacity duration-150 ${i < shown ? "opacity-100" : "opacity-0"}`}>
                {w}{" "}
              </span>
            ))}
          </span>
          <span aria-hidden="true" className={`[grid-area:1/1] whitespace-nowrap text-[#d97757] ${thinking ? "" : "invisible"}`}>
            {verb}…
          </span>
        </span>
      </p>
    </div>
  );
}
