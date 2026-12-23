"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, Download } from "lucide-react";
import Link from "next/link";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
} from "@ui-sdk/react/toast";
import { contact } from "@/data/contact";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const LINKS = contact.links.filter((l) => ["LinkedIn", "GitHub", "Résumé"].includes(l.label));
const swap =
  "flex items-center justify-end gap-1.5 [grid-area:1/1] transition-[opacity,scale,filter] duration-150 ease-[var(--ease-smooth-out)]";
const swapOut = "scale-50 opacity-0 blur-[2px] motion-reduce:scale-100 motion-reduce:blur-none";
const rowClass = `flex min-h-14 w-full items-center justify-between gap-4 rounded-lg px-3 text-left transition-colors duration-150 hover:bg-muted active:bg-muted ${focusRing}`;

/** Fired on window when the email's been copied from the sheet, and when the sheet has finished closing. */
export const COPIED = "contact:copied";
export const CLOSED = "contact:closed";

export default function ContactSheet() {
  const [toaster] = useState(() => createToaster());
  const [copied, setCopied] = useState(false);
  useEffect(() => () => toaster.dismiss(), [toaster]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      dispatchEvent(new CustomEvent(COPIED));
      toaster("Email copied", { id: "copied", description: contact.email, duration: 3500 });
    } catch {
      toaster.error("Couldn't copy", { id: "copied", description: `Select it instead: ${contact.email}` });
    }
  };

  return (
    <>
      <Drawer onOpenChangeComplete={(open) => !open && dispatchEvent(new CustomEvent(CLOSED))}>
        {/* One more line of the intro: the words do the linking, the address waits in the sheet. */}
        <p className="mt-3 max-w-[52ch] text-[17px] leading-[1.7] text-pretty text-muted-foreground">
          Say hello{" "}
          <DrawerTrigger className={`inline h-auto min-h-0 rounded-none border-0 bg-transparent p-0 text-[17px] leading-[1.7] font-normal hover:bg-transparent cursor-pointer text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground ${focusRing}`}>
            by email
          </DrawerTrigger>
          , or{" "}
          <Link href="#book-heading" className={`cursor-pointer text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground ${focusRing}`}>
            book a call
          </Link>
          .
        </p>
        <DrawerBackdrop className="bg-black/30" />
        <DrawerContent className="mx-auto w-full max-w-md gap-0 rounded-t-[1.75rem] border-border bg-card px-3 pt-2.5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] shadow-2xl">
          <div aria-hidden="true" className="mx-auto h-1.5 w-10 rounded-full bg-muted-foreground/30" />
          <DrawerTitle className="px-3 pt-4 text-lg font-medium text-foreground">Get in touch</DrawerTitle>
          <DrawerDescription className="px-3 pt-1 pb-3 text-sm text-pretty text-muted-foreground">
            Open to iOS and design-engineering roles. Email gets the fastest reply.
          </DrawerDescription>
          <div className="divide-y divide-border">
            <button type="button" onClick={copy} className={`cursor-pointer ${rowClass}`}>
              <span className="min-w-0">
                <span className="block text-xs text-muted-foreground">Email</span>
                <span className="block text-sm text-foreground [overflow-wrap:anywhere]">{contact.email}</span>
              </span>
              <span className="grid shrink-0 text-xs text-muted-foreground">
                <span aria-hidden={copied} className={`${swap} ${copied ? swapOut : ""}`}>
                  <Copy aria-hidden="true" className="size-4" />
                  Copy
                </span>
                <span aria-hidden={!copied} className={`${swap} ${copied ? "" : swapOut}`}>
                  <Check aria-hidden="true" className="size-4 text-foreground" />
                  Copied
                </span>
              </span>
            </button>
            {LINKS.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={rowClass}>
                <span className="min-w-0">
                  <span className="block text-xs text-muted-foreground">{l.label}</span>
                  <span className="block truncate text-sm text-foreground">{l.detail}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                <span className="sr-only">(opens in new tab)</span>
              </a>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 px-1">
            <a
              href={`mailto:${contact.email}`}
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-medium text-background transition-[opacity,scale] duration-150 ease-out active:scale-[0.96] ${focusRing}`}
            >
              Write an email
            </a>
            <a
              href="/card/contact.vcf"
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-muted text-sm font-medium text-foreground transition-[scale] duration-150 ease-out active:scale-[0.96] ${focusRing}`}
            >
              <Download aria-hidden="true" className="size-4" />
              Save contact
            </a>
          </div>
          <DrawerClose className="sr-only">Close</DrawerClose>
        </DrawerContent>
      </Drawer>
      <ToastRegion
        toaster={toaster}
        side="bottom"
        align="center"
        className="bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:bottom-28"
      >
        {() => (
          <Toast className="site-toast min-h-12 w-[min(22rem,calc(100vw-2rem))] gap-x-3 rounded-xl border-0 bg-foreground px-4 py-2.5 text-background shadow-xl">
            <div className="min-w-0 flex-1">
              <ToastTitle className="text-sm font-medium" />
              <ToastDescription className="truncate text-xs text-background/70" />
            </div>
            <ToastClose aria-label="Dismiss" className="sr-only">
              Dismiss
            </ToastClose>
          </Toast>
        )}
      </ToastRegion>
    </>
  );
}
