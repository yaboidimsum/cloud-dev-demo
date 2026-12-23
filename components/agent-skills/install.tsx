"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { installText, type AgentSkill, type InstallMode } from "@/lib/agent-skills";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ModeSwitch({ mode, onChange }: { mode: InstallMode; onChange: (m: InstallMode) => void }) {
  return (
    <div className="flex items-center gap-3">
      <span id="install-as" className="text-sm text-muted-foreground">
        Install with
      </span>
      <SegmentedControl
        aria-labelledby="install-as"
        value={mode}
        onValueChange={(v) => v && onChange(v as InstallMode)}
        className="w-auto border-0 bg-muted p-1"
      >
        <SegmentedControlIndicator className="left-0 translate-x-(--segmented-control-indicator-left) rounded-md border-0 bg-card shadow-[var(--elevation-raised)] transition-[translate,width] duration-200 ease-[cubic-bezier(0.77,0,0.175,1)] not-data-visible:invisible data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
        {(["command", "prompt"] as const).map((m) => (
          <SegmentedControlItem
            key={m}
            value={m}
            className="min-h-9 flex-none cursor-pointer rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 data-[checked]:text-foreground"
          >
            {m === "command" ? "Command" : "AI prompt"}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const swap = "inline-flex items-center gap-1.5 [grid-area:1/1] transition-[opacity,scale,filter] duration-150 ease-[var(--ease-smooth-out)] motion-reduce:transition-opacity";
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async () => {
        // A refused write (no permission, insecure context) shows no false "Copied".
        const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
        if (!ok) return;
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
      }}
      className={`relative inline-grid h-8 shrink-0 cursor-pointer place-items-center rounded-md bg-card px-2.5 text-xs font-medium text-muted-foreground shadow-[var(--elevation-raised)] transition-[color,scale] duration-150 ease-[var(--ease-smooth-out)] select-none hover:text-foreground active:scale-[0.96] before:absolute before:-inset-1.5 ${focusRing}`}
    >
      <span aria-hidden={!copied} className={`${swap} ${copied ? "opacity-100" : "scale-50 opacity-0 blur-[2px]"}`}>
        <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-400" aria-hidden="true" />
        Copied
      </span>
      <span aria-hidden={copied} className={`${swap} ${copied ? "scale-50 opacity-0 blur-[2px]" : "opacity-100"}`}>
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        Copy
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}

export function InstallBox({ skill, mode }: { skill: AgentSkill; mode: InstallMode }) {
  const text = installText(skill, mode);
  return (
    <div className="flex items-start gap-2 rounded-lg bg-muted/70 py-1.5 pr-1.5 pl-3">
      {mode === "command" ? (
        <code className="min-w-0 flex-1 overflow-x-auto py-1.5 font-mono text-[13px] whitespace-nowrap text-foreground [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [scrollbar-width:none]">
          <span className="text-muted-foreground select-none">$ </span>
          {text}
        </code>
      ) : (
        <p className="min-w-0 flex-1 py-1.5 text-[13px] leading-relaxed text-pretty text-foreground">{text}</p>
      )}
      <CopyButton
        text={text}
        label={`Copy ${mode === "command" ? "install command" : "AI prompt"} for ${skill.name}`}
      />
    </div>
  );
}

export function SourceLink({ source }: { source: string }) {
  return (
    <a
      href={`https://github.com/${source}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-w-0 items-center gap-0.5 font-mono text-xs text-muted-foreground transition-colors duration-150 hover:text-foreground"
    >
      <span className="truncate">{source}</span>
      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="sr-only"> on GitHub (opens in new tab)</span>
    </a>
  );
}

// react-tweet renders a fixed-width card; let it fill whatever column it lands in.
export function TweetFrame({ children }: { children: ReactNode }) {
  return <div className="[&_.react-tweet-theme]:my-0 [&_.react-tweet-theme]:max-w-full [&_.react-tweet-theme]:min-w-0">{children}</div>;
}
