"use client";

// ⌘K: search the site, and ask Kumo. A chat unfolds beside the search (over it on narrow screens).
// Decided in /proto/cmdk; see plans/cmdk-chats-decision.md.
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Command, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandItemIcon, CommandItemText, CommandList } from "@ui-sdk/react/command";
import { Dialog, DialogBackdrop, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog";
import { Bookmark, Code, Contact, FileText, Gamepad2, Globe, Home, LayoutGrid, Mail, Moon, Palette, PenLine, Search, Shapes, Smartphone, type LucideIcon } from "lucide-react";
import Kumo from "@/components/notch/kumo";
import { ChatPane, ChatRows, Undo } from "@/components/kumo-chat/chat";
import { useKumo } from "@/components/kumo-chat/store";
import { useTheme } from "@/context/theme-context";
import { contact } from "@/data/contact";
import type { IndexEntry } from "@/lib/search-index";

type Entry = Omit<IndexEntry, "group"> & { group: IndexEntry["group"] | "Actions" };

const GROUPS = ["Pages", "Projects", "Writing", "Art", "Actions"] as const;
const ACTIONS: Entry[] = [
  { value: "action:copy-email", href: "", title: "Copy email address", group: "Actions", keywords: ["contact", "mail", "hire"] },
  { value: "action:theme", href: "", title: "Switch light / dark", group: "Actions", keywords: ["theme", "dark mode", "appearance"] },
];
const PAGE_ICONS: Record<string, LucideIcon> = { "/": Home, "/projects": LayoutGrid, "/art": Palette, "/blogs": PenLine, "/resources": Bookmark, "/card": Contact };
const CATEGORY_ICONS: Record<string, LucideIcon> = { mobile: Smartphone, game: Gamepad2, web: Globe, "software-engineer": Code };
const CATEGORY_LABEL: Record<string, string> = { mobile: "Mobile", game: "Game", web: "Web", "software-engineer": "Software" };
const row = "min-h-11 gap-3 rounded-lg px-2.5 text-sm text-foreground data-[highlighted]:bg-muted [&_mark]:rounded-[2px] [&_mark]:bg-foreground/10 [&_mark]:text-foreground";

function iconFor(e: Entry): LucideIcon {
  if (e.group === "Pages") return PAGE_ICONS[e.href] ?? FileText;
  if (e.group === "Projects") return CATEGORY_ICONS[e.category ?? ""] ?? Code;
  if (e.group === "Writing") return PenLine;
  if (e.group === "Art") return Shapes;
  return e.value === "action:theme" ? Moon : Mail;
}
function metaFor(e: Entry) {
  if (e.group === "Projects") return [CATEGORY_LABEL[e.category ?? ""], e.year].filter(Boolean).join(" · ");
  if (e.group === "Writing") return e.year;
  return undefined;
}
const has = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());
// Pages win, unless what you typed reads like a question or nothing matches.
const isQuestion = (q: string) => /\?$|^(who|what|where|when|why|how|which|can|could|do|does|did|is|are|was|has|have|tell|show me)\b/i.test(q) || q.split(/\s+/).length > 3;

const WIDE = "(min-width: 72rem)";
function useWide() {
  return useSyncExternalStore(
    (change) => {
      const m = matchMedia(WIDE);
      m.addEventListener("change", change);
      return () => m.removeEventListener("change", change);
    },
    () => matchMedia(WIDE).matches,
    () => false,
  );
}

function Label({ children }: { children: ReactNode }) {
  return <CommandGroupLabel className="px-2.5 pt-3 pb-1 text-xs font-medium text-muted-foreground">{children}</CommandGroupLabel>;
}
function Row({ value, icon, meta, children }: { value: string; icon: ReactNode; meta?: string; children: string }) {
  return (
    <CommandItem value={value} className={row}>
      <CommandItemIcon className="text-muted-foreground">{icon}</CommandItemIcon>
      <CommandItemText className="line-clamp-2 min-w-0 flex-1 wrap-anywhere">{children}</CommandItemText>
      {meta && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{meta}</span>}
    </CommandItem>
  );
}
function Results({ found }: { found: Entry[] }) {
  return GROUPS.map((group) => {
    const entries = found.filter((e) => e.group === group);
    if (!entries.length) return null;
    return (
      <CommandGroup key={group}>
        <Label>{group}</Label>
        {entries.map((e) => {
          const Icon = iconFor(e);
          return (
            <Row key={e.value} value={e.value} icon={<Icon />} meta={metaFor(e)}>
              {e.title}
            </Row>
          );
        })}
      </CommandGroup>
    );
  });
}

export default function CommandPalette({ entries, triggerClassName, children }: { entries: IndexEntry[]; triggerClassName: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  // The chat that's unfolded: a saved one, "new", or none.
  const [picked, setPicked] = useState<string | null>(null);
  const composer = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const kumo = useKumo(entries);
  const wide = useWide();

  const pool: Entry[] = [...entries, ...ACTIONS];
  const q = query.trim();
  const found = pool.filter((e) => [e.title, ...(e.keywords ?? [])].some((t) => has(t, q)));
  const askFirst = !!q && (isQuestion(q) || !found.length);
  const chats = kumo.chats.filter((c) => c.turns.some((t) => has(t.q, q)));
  const chat = kumo.chats.find((c) => c.id === picked);
  const side = picked !== null;

  const show = (id: string) => {
    setPicked(id);
    if (matchMedia("(pointer: fine)").matches) {
      requestAnimationFrame(() => composer.current?.focus({ preventScroll: true }));
    }
  };
  const fold = () => {
    setPicked(null);
    if (matchMedia("(pointer: fine)").matches) {
      document.querySelector<HTMLInputElement>("[data-slot=dialog-content][data-open] [data-slot=command-input]")?.focus();
    }
  };
  const run = (value: string) => {
    if (value === "new") return show("new");
    if (value === "more") return setAll(true);
    if (value === "ask") {
      show(kumo.ask(null, q));
      return setQuery("");
    }
    if (value.startsWith("chat:")) return show(value.slice(5));
    const entry = pool.find((e) => e.value === value);
    if (!entry) return;
    setOpen(false);
    if (value === "action:copy-email") void navigator.clipboard?.writeText(contact.email);
    else if (value === "action:theme") setTheme(theme === "light" ? "dark" : "light");
    else router.push(entry.href);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next, details) => {
        // Escape folds the chat away first, then closes.
        if (!next && details.reason === "escape-key" && side) {
          details.cancel();
          fold();
          return;
        }
        setOpen(next);
        if (!next) {
          setPicked(null);
          setQuery("");
          setAll(false);
        }
      }}
    >
      <DialogTrigger shortcut="mod+k" aria-label="Search" className={triggerClassName}>
        {children}
      </DialogTrigger>
      <DialogBackdrop className="bg-black/25 backdrop-blur-[2px] dark:bg-black/50" />
      <DialogContent
        initialFocus="[data-slot=command-input]"
        // The two cards carry their own surfaces; this only places them.
        className="mt-[12dvh] w-[min(36rem,calc(100%-2rem))] gap-0 overflow-visible border-0 bg-transparent p-0 shadow-none max-sm:mt-[max(1rem,env(safe-area-inset-top))] min-[72rem]:w-[66.5rem]"
      >
        <DialogTitle className="sr-only">Search the site and chat with Kumo</DialogTitle>
        <div className="relative grid min-[72rem]:grid-cols-[36rem_30rem] min-[72rem]:gap-2">
          <Command
            filter={false}
            query={query}
            onQueryChange={setQuery}
            onAction={run}
            inert={side && !wide}
            style={{ translate: side ? "0" : "var(--center, 0)" }}
            className="unfold-search relative z-10 w-full self-start overflow-hidden rounded-2xl border border-border bg-card shadow-2xl min-[72rem]:[--center:15.25rem]"
          >
            <div className="flex items-center gap-2.5 border-b border-border px-4">
              <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <CommandInput
                aria-label="Search the site or ask Kumo"
                placeholder="Search projects, writing, art…"
                enterKeyHint="go"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="h-13 border-0 px-0 text-base"
              />
            </div>
            <CommandList className="max-h-[min(56dvh,28rem)] p-2">
              {q && !askFirst && <Results found={found} />}
              <CommandGroup>
                <Label>Kumo</Label>
                {q ? <Row value="ask" icon={<Kumo lively />}>{`Ask Kumo “${q}”`}</Row> : <Row value="new" icon={<Kumo lively />}>Ask Kumo about Awan</Row>}
                <ChatRows chats={chats} all={all} current={chat?.id} />
              </CommandGroup>
              {(!q || askFirst) && <Results found={found} />}
            </CommandList>
            <Undo kumo={kumo} />
            <p className="hidden h-9 items-center gap-4 border-t border-border px-4 text-xs text-muted-foreground [@media(pointer:fine)]:flex">
              <span>↑ ↓ move</span>
              <span>↵ open</span>
              <span>esc close</span>
            </p>
          </Command>
          <div
            inert={!side}
            style={{ translate: side ? "0" : "var(--hide)", opacity: side ? 1 : 0, scale: side ? 1 : "var(--small, 1)" }}
            className={`unfold-chat absolute inset-0 z-20 h-[min(70dvh,36rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl [--hide:0_12px] [--small:0.98] min-[72rem]:static min-[72rem]:z-0 min-[72rem]:[--hide:-60%_0] min-[72rem]:[--small:0.96] ${side ? "" : "pointer-events-none"}`}
          >
            <ChatPane
              chat={chat}
              kumo={kumo}
              onAsk={(t) => setPicked(kumo.ask(chat?.id ?? null, t))}
              onBack={fold}
              onDelete={() => {
                kumo.remove([chat!.id]);
                fold();
              }}
              onLeave={() => setOpen(false)}
              composer={composer}
              className="h-full"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
