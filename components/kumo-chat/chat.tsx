"use client";

// The chat with Kumo inside ⌘K.
import { ArrowUp, ArrowUpRight, Calendar, Code, FileText, Gamepad2, Globe, Mail, MessageCircle, PenLine, Shapes, Smartphone, SquarePen, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { DialogClose } from "@ui-sdk/react/dialog";
import { Trash2, X, ArrowLeft } from "lucide-react";
import { CommandItem, CommandItemIcon, CommandItemText } from "@ui-sdk/react/command";
import Kumo from "@/components/notch/kumo";
import "./chat.css";
import { FIRST, TOPICS } from "@/components/notch/answers";
import type { Chat, Kind, KumoState, LinkTo, TopicId } from "./store";

export const icon = `relative grid size-9 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg text-muted-foreground transition-[color,background-color,scale] duration-150 before:absolute before:-inset-1 hover:bg-muted hover:text-foreground active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-ring`;
export const row = "min-h-11 gap-3 rounded-lg px-2.5 text-sm text-foreground data-[highlighted]:bg-muted [&_mark]:rounded-[2px] [&_mark]:bg-foreground/10 [&_mark]:text-foreground";
export const titleOf = (chat: Chat) => chat.turns[0].q;
const KINDS: Record<Kind, LucideIcon> = {
  page: FileText, mobile: Smartphone, web: Globe, game: Gamepad2, "software-engineer": Code, mail: Mail, call: Calendar, file: FileText, out: Globe, writing: PenLine, art: Shapes,
};

export function when(at: number) {
  const then = new Date(at);
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 864e5);
  if (days === 0) return then.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (days === 1) return "Yesterday";
  if (days < 7) return then.toLocaleDateString("en-GB", { weekday: "long" });
  return then.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** A few saved chats, then a row that brings in the rest. */
export function ChatRows({ chats, all, few = 3, current }: { chats: Chat[]; all: boolean; few?: number; current?: string }) {
  return (
    <>
      {(all ? chats : chats.slice(0, few)).map((c) => (
        <CommandItem key={c.id} value={`chat:${c.id}`} className={row}>
          <CommandItemIcon className="text-muted-foreground">{c.id === current ? <Kumo className="size-4" /> : <MessageCircle />}</CommandItemIcon>
          <CommandItemText className="line-clamp-1 min-w-0 flex-1 wrap-anywhere">{titleOf(c)}</CommandItemText>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{when(c.at)}</span>
        </CommandItem>
      ))}
      {!all && chats.length > few && (
        <CommandItem value="more" className={row}>
          <CommandItemIcon className="text-center text-base leading-none text-muted-foreground">…</CommandItemIcon>
          <CommandItemText className="min-w-0 flex-1">{`Show all ${chats.length} chats`}</CommandItemText>
        </CommandItem>
      )}
    </>
  );
}

// ── How a reply arrives ──
/** Words share at most 600ms, so a long answer doesn't keep you waiting for its end. */
function timing(text: string) {
  const n = text.split(" ").length;
  const gap = Math.min(28, 600 / n);
  return { gap, end: (n - 1) * gap + 380 * 0.55 };
}

// ── The conversation ──
export function Turns({ chat, kumo, onAsk, onLeave, className = "" }: { chat?: Chat; kumo: KumoState; onAsk: (q: string) => void; onLeave: () => void; className?: string }) {
  const list = useRef<HTMLDivElement>(null);
  const last = chat?.turns.at(-1);
  const thinking = !!last && kumo.thinking === last.id;
  const live = thinking || kumo.fresh === last?.id;
  // A new question goes to the top and stays there as its answer arrives. An old chat opens at its end.
  useEffect(() => {
    const box = list.current!;
    const newest = box.querySelector<HTMLElement>("ol > li:last-child");
    box.scrollTop = !newest ? 0 : live ? newest.offsetTop - 16 : box.scrollHeight;
  }, [last?.id, live]);
  if (!chat || !last)
    return (
      <div ref={list} className={`grid place-items-center overflow-y-auto overscroll-contain px-6 py-8 text-center ${className}`}>
        <div>
          <Kumo lively className="mx-auto size-12" />
          <p className="mt-4 font-semibold">Ask about Awan</p>
          <p className="mx-auto mt-1 max-w-[34ch] text-sm text-pretty text-muted-foreground">
            Kumo answers with words Awan wrote. Chats are saved only in this browser.
          </p>
          <Chips ids={["work", "hire", "games", "places"]} onAsk={onAsk} className="mt-5 justify-center" />
        </div>
      </div>
    );
  return (
    <div ref={list} tabIndex={0} role="group" aria-label="Conversation" className={`relative overflow-y-auto overscroll-contain outline-none [container-type:size] focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] ${className}`}>
      <p role="status" className="sr-only">{thinking ? "Kumo is thinking" : kumo.fresh === last.id ? last.say : ""}</p>
      <ol className="space-y-6 p-4">
        {chat.turns.map((t) => <TurnItem key={t.id} turn={t} kumo={kumo} last={t === last} live={live} onAsk={onAsk} onLeave={onLeave} />)}
      </ol>
    </div>
  );
}

function TurnItem({ turn: t, kumo, last, live, onAsk, onLeave }: { turn: Chat["turns"][number]; kumo: KumoState; last: boolean; live: boolean; onAsk: (q: string) => void; onLeave: () => void }) {
  const busy = kumo.thinking === t.id;
  const fresh = kumo.fresh === t.id;
  const { gap, end } = timing(t.say);
  const at = (ms: number) => ({ "--delay": `${Math.round(ms)}ms` }) as CSSProperties;
  return (
    <li className={`space-y-4 text-[15px] leading-normal ${live && last ? "min-h-[calc(100cqh-2rem)]" : ""}`}>
      <p className={`ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-foreground/8 px-3.5 py-2 text-pretty wrap-anywhere ${busy ? "ask-in" : ""}`}>{t.q}</p>
      <div className="flex gap-3">
        <Kumo doing={busy ? "thinking" : undefined} lively={last} className="mt-0.5 size-5" />
        {busy ? (
          <p className="shimmer w-fit">Thinking</p>
        ) : (
          <div className="min-w-0 flex-1">
            <p className="text-pretty wrap-anywhere">
              {fresh
                ? t.say.split(" ").map((w, i) => (
                    <span key={i}>
                      <span className="reply-in inline-block" style={at(i * gap)}>{w}</span>{" "}
                    </span>
                  ))
                : t.say}
            </p>
            {t.links.length > 0 && (
              <ul className="mt-2.5 space-y-px overflow-hidden rounded-xl border border-border">
                {t.links.map((l, i) => (
                  <li key={l.href + l.title} className={`border-border not-first:border-t ${fresh ? "reply-in" : ""}`} style={at(end + i * 60)}>
                    <LinkRow link={l} onLeave={onLeave} />
                  </li>
                ))}
              </ul>
            )}
            {last && t.next.length > 0 && <Chips ids={t.next} onAsk={onAsk} className={`mt-3 ${fresh ? "reply-in" : ""}`} style={at(end + t.links.length * 60 + 60)} />}
          </div>
        )}
      </div>
    </li>
  );
}

function LinkRow({ link, onLeave }: { link: LinkTo; onLeave: () => void }) {
  const Icon = KINDS[link.kind] ?? FileText;
  const outside = link.href.startsWith("http");
  // A section of the page you're already on.
  const href = link.href.startsWith("/#") && typeof document !== "undefined" && document.getElementById(link.href.slice(2)) ? link.href.slice(1) : link.href;
  const inner = (
    <>
      <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate">{link.title}</span>
      {outside && <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
      {outside && <span className="sr-only"> (opens in new tab)</span>}
    </>
  );
  const look = "flex min-h-11 touch-manipulation items-center gap-3 px-3 text-sm font-medium transition-colors duration-150 hover:bg-muted active:bg-foreground/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
  return (
    <>
      {outside || link.href.startsWith("mailto:") ? (
        <a href={link.href} {...(outside && { target: "_blank", rel: "noopener noreferrer" })} className={look}>{inner}</a>
      ) : (
        <Link href={href} onClick={onLeave} className={look}>{inner}</Link>
      )}
    </>
  );
}

export function Chips({ ids = FIRST, onAsk, className = "", style }: { ids?: TopicId[]; onAsk: (q: string) => void; className?: string; style?: CSSProperties }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} style={style}>
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onAsk(TOPICS[id].question)}
          className="relative h-9 cursor-pointer touch-manipulation rounded-full bg-foreground/6 px-3.5 text-[13px] font-medium transition-[background-color,scale] duration-150 before:absolute before:inset-x-0 before:-inset-y-1 hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]"
        >
          {TOPICS[id].label}
        </button>
      ))}
    </div>
  );
}

export function Composer({ onAsk, onBack, placeholder, focus, className, ref }: { onAsk: (q: string) => void; onBack?: () => void; placeholder: string; focus: boolean; className: string; ref?: Ref<HTMLInputElement> }) {
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const q = text.trim();
  useEffect(() => {
    if (focus && matchMedia("(pointer: fine)").matches) input.current!.focus({ preventScroll: true });
  }, [focus]);
  return (
    <form
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!q) return;
        onAsk(q);
        setText("");
      }}
    >
      <label className="block">
        <span className="sr-only">Ask Kumo</span>
        <input
          ref={(el) => {
            input.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !text && onBack) {
              e.preventDefault();
              onBack();
            }
          }}
          placeholder={placeholder}
          maxLength={300}
          autoComplete="off"
          enterKeyHint="send"
          data-1p-ignore
          className="h-13 w-full bg-transparent pr-12 text-base text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground"
        />
      </label>
      <button
        type="submit"
        aria-label="Ask"
        disabled={!q}
        className="absolute top-1 right-0 grid size-11 cursor-pointer touch-manipulation place-items-center rounded-full transition-[opacity,scale] duration-150 focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.94] disabled:pointer-events-none disabled:scale-90 disabled:opacity-0"
      >
        <span className="grid size-7 place-items-center rounded-full bg-foreground text-background"><ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.5} /></span>
      </button>
    </form>
  );
}

export function Undo({ kumo }: { kumo: KumoState }) {
  if (!kumo.removed?.length) return null;
  const n = kumo.removed.length;
  return (
    <p role="status" className="flex min-h-11 shrink-0 items-center justify-between border-t border-border pr-1 pl-4 text-sm text-muted-foreground">
      {n === 1 ? "Chat deleted" : `${n} chats deleted`}
      <button type="button" onClick={kumo.undo} className="h-11 cursor-pointer rounded-lg px-3.5 font-medium text-foreground hover:bg-muted active:bg-foreground/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">Undo</button>
    </p>
  );
}
export const NewIcon = SquarePen;

/** The right side of a split: who you're talking to, the conversation, the field. */
export function ChatPane({ chat, kumo, onAsk, onBack, onDelete, onLeave, composer, focus = false, className = "" }: {
  chat?: Chat; kumo: KumoState; onAsk: (q: string) => void; onBack?: () => void; onDelete: () => void; onLeave: () => void; composer?: Ref<HTMLInputElement>; focus?: boolean; className?: string;
}) {
  return (
    <section aria-label="Chat with Kumo" className={`flex min-h-0 min-w-0 flex-col ${className}`}>
      <div className="flex h-13 shrink-0 items-center gap-1 border-b border-border pr-1.5 pl-4 has-[>button:first-child]:pl-1.5">
        {onBack && <button type="button" aria-label="All chats" onClick={onBack} className={icon}><ArrowLeft aria-hidden="true" className="size-4" /></button>}
        <p className="min-w-0 flex-1 truncate text-sm font-medium">{chat ? titleOf(chat) : "New chat"}</p>
        {chat && <button type="button" aria-label="Delete this chat" onClick={onDelete} className={icon}><Trash2 aria-hidden="true" className="size-4" /></button>}
        <DialogClose aria-label="Close" className={`${icon} relative! inset-auto! border-0 bg-transparent p-0`}><X aria-hidden="true" className="size-4" /></DialogClose>
      </div>
      <Turns chat={chat} kumo={kumo} onAsk={onAsk} onLeave={onLeave} className="min-h-0 flex-1" />
      <Composer key={chat?.id ?? "new"} ref={composer} focus={focus} onAsk={onAsk} onBack={onBack} placeholder={chat ? "Ask something else" : "Ask Kumo about Awan"} className="shrink-0 border-t border-border pr-1.5 pl-4" />
    </section>
  );
}
