"use client";

import { useEffect, useState } from "react";

// The build's CSS parser doesn't know ::highlight() yet, so the one rule it needs goes in at runtime.
const STYLE = `::highlight(built-with) { background-color: oklch(0.9 0.13 95 / 0.7); color: inherit; }
.dark ::highlight(built-with) { background-color: oklch(0.5 0.12 95 / 0.55); }`;

/** What to look for on the page: "Unity 6 (URP)" is Unity, "Apple Core Haptics" stays whole. */
const word = (tool: string) => {
  const bare = tool.replace(/\s*\(.*?\)/g, "");
  return bare.startsWith("Apple ") ? bare : bare.split(/\s+/)[0];
};

/** Every mention of a word in the page's main content, outside this list. */
function mentions(w: string) {
  const main = document.querySelector("main");
  if (!main) return [];
  const re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  const found: Range[] = [];
  const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest("[data-built-with], script, style, [aria-hidden=true]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    for (const m of (n.textContent ?? "").matchAll(re)) {
      const r = document.createRange();
      r.setStart(n, m.index);
      r.setEnd(n, m.index + m[0].length);
      found.push(r);
    }
  return found;
}

/**
 * "Built with", one tool at a time: pointing at a tool lights it and every mention of it on the page,
 * and a button says how many there are and goes to the first.
 */
export function BuiltWith({ stack }: { stack: string[] }) {
  const [lit, setLit] = useState<{ i: number; n: number; first: Range } | null>(null);
  useEffect(() => {
    if (document.getElementById("built-with-style")) return;
    const s = document.createElement("style");
    s.id = "built-with-style";
    s.textContent = STYLE;
    document.head.appendChild(s);
  }, []);
  const show = (i: number, el: HTMLElement) => {
    if (!("highlights" in CSS)) return;
    const found = mentions(word(stack[i]));
    const own = document.createRange();
    own.selectNodeContents(el);
    CSS.highlights.set("built-with", new Highlight(own, ...found));
    setLit(found.length ? { i, n: found.length, first: found[0] } : null);
  };
  const hide = () => {
    if ("highlights" in CSS) CSS.highlights.delete("built-with");
    setLit(null);
  };
  return (
    <span data-built-with onPointerLeave={hide} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hide()}>
      {stack.map((tool, i) => (
        <span key={tool} className="relative">
          <span
            tabIndex={0}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") show(i, e.currentTarget);
            }}
            onFocus={(e) => show(i, e.currentTarget)}
            className="cursor-help rounded-[3px] outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
          >
            {tool}
          </span>
          {lit?.i === i && (
            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                const r = lit.first.getBoundingClientRect();
                scrollTo({ top: r.top + scrollY - innerHeight * 0.3, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
              }}
              className="absolute top-[calc(100%+4px)] left-1/2 z-10 origin-top -translate-x-1/2 cursor-pointer rounded-full bg-zinc-950 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-white tabular-nums shadow-lg transition-[opacity,scale] duration-150 ease-out starting:scale-95 starting:opacity-0 before:absolute before:-inset-y-2 before:inset-x-0 active:scale-[0.97] dark:bg-zinc-100 dark:text-zinc-950"
            >
              {lit.n} {lit.n === 1 ? "mention" : "mentions"} ↓
            </button>
          )}
          {i < stack.length - 1 && ", "}
        </span>
      ))}
    </span>
  );
}
