import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CopyButton } from "@/components/agent-skills/install";
import { versionCount, type Prototype } from "@/lib/prototypes";

export const protoDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });

export function Meta({ p }: { p: Prototype }) {
  return (
    <p className="text-xs tabular-nums text-muted-foreground">
      <time dateTime={p.date}>{protoDate(p.date)}</time> · {versionCount(p)} versions ·{" "}
      <span className="font-mono">{p.proto}</span>
    </p>
  );
}

const label = "mb-1 text-xs font-medium text-muted-foreground";

// What the prototype decided: kept, rejected and why, what it taught, and the post about it.
export function Breakdown({ p }: { p: Prototype }) {
  return (
    <div className="grid gap-5">
      <div>
        <h2 className={label}>Kept</h2>
        <p className="max-w-[65ch] text-sm text-pretty text-foreground">
          <span className="font-semibold">{p.kept.name}.</span> {p.kept.detail}
        </p>
      </div>
      <div>
        <h2 className={label}>Rejected</h2>
        <ul className="max-w-[65ch] space-y-1.5 text-sm text-pretty text-muted-foreground">
          {p.rejected.map((r) => (
            <li key={r.name}>
              <span className="font-medium text-foreground">{r.name}.</span> {r.why}
            </li>
          ))}
        </ul>
      </div>
      {p.later && (
        <div>
          <h2 className={label}>Later</h2>
          <p className="max-w-[65ch] text-sm text-pretty text-foreground">{p.later}</p>
        </div>
      )}
      <div>
        <h2 className={label}>Learned</h2>
        <p className="max-w-[65ch] text-sm text-pretty text-foreground">{p.lesson}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5">
        <Link
          href={p.live.href}
          className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          See it live: {p.live.label}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        {p.post && (
        <details className="group w-full">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 select-none hover:text-foreground [&::-webkit-details-marker]:hidden">
            LinkedIn post · {p.post.format}
            <span aria-hidden="true" className="transition-transform duration-150 group-open:rotate-90 motion-reduce:transition-none">
              ›
            </span>
          </summary>
          <div className="mt-2 flex items-start gap-2 rounded-lg bg-muted/70 py-1.5 pr-1.5 pl-3">
            <p className="min-w-0 flex-1 py-1.5 text-[13px] leading-relaxed whitespace-pre-line text-foreground">{p.post.text}</p>
            <CopyButton text={p.post.text} label={`Copy LinkedIn post about ${p.title}`} />
          </div>
        </details>
        )}
      </div>
    </div>
  );
}
