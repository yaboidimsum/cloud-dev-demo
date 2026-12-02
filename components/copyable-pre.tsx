"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

interface CopyablePreProps extends React.HTMLAttributes<HTMLPreElement> {
  language?: string;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (
    React.isValidElement<{ children?: React.ReactNode }>(node) &&
    node.props.children
  ) {
    return extractText(node.props.children);
  }
  return "";
}

export default function CopyablePre({
  children,
  className = "",
  ...props
}: CopyablePreProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(extractText(children).trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy code: ", err);
    }
  };

  return (
    <div className="group relative my-4 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-zinc-200 bg-[#f8f9fa] text-zinc-900 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-950 dark:text-zinc-100">
      <pre
        className={`hljs overflow-x-auto whitespace-pre-wrap break-words p-4 font-mono text-[13px] leading-relaxed ${className}`}
        {...props}
      >
        {children}
      </pre>
      <div className="absolute right-3 top-3 z-10 opacity-100 transition-opacity duration-150 focus-within:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
        <button
          type="button"
          onClick={handleCopy}
          title="Copy code"
          aria-label="Copy code"
          className="relative inline-grid h-8 cursor-pointer place-items-center whitespace-nowrap rounded-md bg-white/95 px-2.5 text-xs font-medium text-zinc-600 shadow-[var(--elevation-raised)] transition-[color,background-color,transform] duration-150 ease-out hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.96] before:absolute before:-inset-1.5 dark:bg-zinc-900/95 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <span
            aria-hidden={!copied}
            className={`inline-flex items-center gap-1.5 [grid-area:1/1] transition-opacity duration-150 ${
              copied ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Check
              className="h-3.5 w-3.5 text-green-600 dark:text-green-400"
              aria-hidden="true"
            />
            <span className="text-green-600 dark:text-green-400">Copied</span>
          </span>
          <span
            aria-hidden={copied}
            className={`inline-flex items-center gap-1.5 [grid-area:1/1] transition-opacity duration-150 ${
              copied ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy</span>
          </span>
        </button>
      </div>
    </div>
  );
}
