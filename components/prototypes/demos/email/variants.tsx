"use client";

import { Check, ChevronRight, ChevronUp, Copy, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { contact } from "@/data/contact";

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
type Props = { openSheet: () => void };

/** 1. Now: the address itself, underlined, with a small arrow. */
export function Now({ openSheet }: Props) {
  return (
    <button type="button" onClick={openSheet} className={`group mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-medium text-foreground ${ring}`}>
      <span className="underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 group-hover:decoration-foreground">{contact.email}</span>
      <ChevronUp aria-hidden="true" className="size-3.5 text-muted-foreground" />
      <span className="sr-only">, contact options</span>
    </button>
  );
}

/** 2. Buttons: a clear first step, and the quick one for people who just want the address. */
export function Buttons({ openSheet }: Props) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  const swap = "flex items-center gap-1.5 [grid-area:1/1] transition-[opacity,scale,filter] duration-150 ease-out";
  const out = "scale-75 opacity-0 blur-[2px] motion-reduce:scale-100 motion-reduce:blur-none";
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={openSheet}
        className={`inline-flex h-10 items-center gap-2 rounded-full bg-foreground pr-4 pl-3.5 text-sm font-medium text-background transition-[scale] duration-150 ease-out active:scale-[0.97] ${ring}`}
      >
        <Mail aria-hidden="true" className="size-4" />
        Say hello
      </button>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(contact.email).catch(() => {});
          setCopied(true);
        }}
        className={`inline-grid h-10 items-center rounded-full bg-muted px-4 text-sm font-medium text-foreground transition-[scale,background-color] duration-150 ease-out hover:bg-muted/70 active:scale-[0.97] ${ring}`}
      >
        <span aria-hidden={copied} className={`${swap} ${copied ? out : ""}`}>
          <Copy aria-hidden="true" className="size-4" />
          Copy email
        </span>
        <span aria-hidden={!copied} className={`${swap} justify-center ${copied ? "" : out}`}>
          <Check aria-hidden="true" className="size-4" />
          Copied
        </span>
        <span className="sr-only" role="status">
          {copied ? "Email copied" : ""}
        </span>
      </button>
    </div>
  );
}

/** 3. Contact card: an iOS Contacts row — who, how, and a chevron. */
export function Card({ openSheet }: Props) {
  return (
    <button
      type="button"
      onClick={openSheet}
      className={`mt-5 flex w-full max-w-sm items-center gap-3 rounded-[16px] bg-white p-2.5 pr-3.5 text-left shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_3px_rgb(0_0_0/0.06)] transition-[scale,box-shadow] duration-150 ease-out hover:shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_4px_12px_-4px_rgb(0_0_0/0.12)] active:scale-[0.98] dark:bg-zinc-900 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.09)] ${ring}`}
    >
      <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-white shadow-[var(--elevation-raised)] dark:bg-zinc-950">
        <Image src="/kumo.svg" alt="" width={44} height={44} className="size-full object-contain" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-foreground">Get in touch</span>
        <span className="block truncate text-[13px] text-muted-foreground">Email · LinkedIn · Résumé</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );
}

/** 4. Sentence: one more line of the intro, the words doing the linking. */
export function Sentence({ openSheet }: Props) {
  const link = `cursor-pointer text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground ${ring}`;
  return (
    <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.7] text-pretty text-muted-foreground">
      Say hello{" "}
      <button type="button" onClick={openSheet} className={`inline ${link}`}>
        by email
      </button>
      , or{" "}
      <Link href="#book-heading" className={link}>
        book a call
      </Link>
      .
    </p>
  );
}
