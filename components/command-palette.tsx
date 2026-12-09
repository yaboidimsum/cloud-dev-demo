"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
} from "@ui-sdk/react/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import {
  Bookmark,
  Code,
  Contact,
  FileText,
  Gamepad2,
  Globe,
  Home,
  LayoutGrid,
  Mail,
  Moon,
  Palette,
  PenLine,
  Search,
  Shapes,
  Smartphone,
} from "lucide-react";
import { useTheme } from "@/context/theme-context";
import { contact } from "@/data/contact";
import type { IndexEntry } from "@/lib/search-index";

type Entry = Omit<IndexEntry, "group"> & { group: IndexEntry["group"] | "Actions" };

const GROUPS = ["Pages", "Projects", "Writing", "Art", "Actions"] as const;

const ACTIONS: Entry[] = [
  { value: "action:copy-email", href: "", title: "Copy email address", group: "Actions", keywords: ["contact", "mail", "hire"] },
  { value: "action:theme", href: "", title: "Switch light / dark", group: "Actions", keywords: ["theme", "dark mode", "appearance"] },
];

const PAGE_ICONS: Record<string, ComponentType> = {
  "/": Home,
  "/projects": LayoutGrid,
  "/art": Palette,
  "/blogs": PenLine,
  "/resources": Bookmark,
  "/card": Contact,
};
const CATEGORY_ICONS: Record<string, ComponentType> = {
  mobile: Smartphone,
  game: Gamepad2,
  web: Globe,
  "software-engineer": Code,
};
const CATEGORY_LABEL: Record<string, string> = {
  mobile: "Mobile",
  game: "Game",
  web: "Web",
  "software-engineer": "Software",
};

function iconFor(e: Entry): ComponentType {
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

export default function CommandPalette({
  entries,
  triggerClassName,
  children,
}: {
  entries: IndexEntry[];
  triggerClassName: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const all: Entry[] = [...entries, ...ACTIONS];

  const run = (value: string) => {
    setOpen(false);
    if (value === "action:copy-email") void navigator.clipboard?.writeText(contact.email);
    else if (value === "action:theme") setTheme(theme === "light" ? "dark" : "light");
    else {
      const entry = all.find((e) => e.value === value);
      if (entry) router.push(entry.href);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger shortcut="mod+k" aria-label="Search" className={triggerClassName}>
        {children}
      </DialogTrigger>
      <DialogBackdrop className="bg-black/25 backdrop-blur-[2px] dark:bg-black/50" />
      <DialogContent className="mt-[12dvh] w-[min(36rem,calc(100%-2rem))] gap-0 overflow-hidden rounded-2xl border-border bg-card p-0 shadow-2xl">
        <DialogTitle className="sr-only">Search the site</DialogTitle>
        <Command filter="contains" onAction={run} className="w-full rounded-none border-0 bg-transparent">
          <div className="flex items-center gap-2.5 border-b border-border px-4">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <CommandInput
              aria-label="Search the site"
              placeholder="Search projects, writing, art…"
              enterKeyHint="go"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-13 border-0 px-0 text-base"
            />
          </div>
          <CommandEmpty className="hidden px-4 py-10 text-center text-sm text-muted-foreground data-[empty]:block">
            Nothing matches. Try a tool, like “MapKit” or “Unity”.
          </CommandEmpty>
          <CommandList className="max-h-[min(56dvh,28rem)] p-2">
            {GROUPS.map((group) => (
              <CommandGroup key={group}>
                <CommandGroupLabel className="px-2.5 pt-3 pb-1 text-xs font-medium text-muted-foreground">
                  {group}
                </CommandGroupLabel>
                {all
                  .filter((e) => e.group === group)
                  .map((e) => {
                    const Icon = iconFor(e);
                    const meta = metaFor(e);
                    return (
                      <CommandItem
                        key={e.value}
                        value={e.value}
                        keywords={e.keywords}
                        className="min-h-11 gap-3 rounded-lg px-2.5 text-sm text-foreground data-[highlighted]:bg-muted [&_mark]:rounded-[2px] [&_mark]:bg-foreground/10 [&_mark]:text-foreground"
                      >
                        <CommandItemIcon className="text-muted-foreground">
                          <Icon />
                        </CommandItemIcon>
                        <CommandItemText className="line-clamp-2 min-w-0 flex-1">{e.title}</CommandItemText>
                        {meta && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{meta}</span>}
                      </CommandItem>
                    );
                  })}
              </CommandGroup>
            ))}
          </CommandList>
          <p className="hidden gap-4 border-t border-border px-4 py-2.5 text-xs text-muted-foreground [@media(pointer:fine)]:flex">
            <span>↑ ↓ move</span>
            <span>↵ open</span>
            <span>esc close</span>
          </p>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
