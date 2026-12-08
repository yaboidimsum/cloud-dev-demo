import type { ReactNode } from "react";
import localFont from "next/font/local";
import type { CardContact } from "@/data/contact";
import { cn } from "@/lib/utils";
import { ContactlessBeam } from "./contactless-beam";
import styles from "./nfc-card.module.css";
import { SwiftMark } from "./swift-mark";

const grotesk = localFont({
  src: "../../app/fonts/SchibstedGroteskVariable-latin.woff2",
  weight: "400 900",
  display: "swap",
});

const QUIET_ZONE = 4;

const lit = (text: string) => <span className="text-[#161616]">{text}</span>;

// Given name over family name, in grey, with the nickname lit in full ink: inside the family
// name when it ends it (Sety·awan), or as the first word when it is the first name (Dina).
function nameLines({ givenName, cardGivenName, familyName, nickname }: CardContact) {
  const first = cardGivenName ?? givenName.split(" ")[0];
  const nick = nickname.toLowerCase();
  if (familyName.toLowerCase().endsWith(nick)) {
    return [first, <>{familyName.slice(0, -nick.length)}{lit(nick)}</>];
  }
  const [word, ...rest] = first.split(" ");
  if (word.toLowerCase() === nick) {
    return [<>{lit(word)}{rest.length > 0 && ` ${rest.join(" ")}`}</>, familyName];
  }
  return [first, familyName];
}

function backRows({ email, links }: CardContact) {
  const detail = (label: string) => links.find((link) => link.label === label)?.detail;
  const linkedIn = detail("LinkedIn");
  const instagram = detail("Instagram");
  const web = detail("Portfolio");
  return [
    ["Email", email],
    linkedIn && ["LinkedIn", `in/${linkedIn}`],
    instagram && ["Instagram", `@${instagram}`],
    web && ["Web", web],
  ].filter((row): row is string[] => Boolean(row));
}

// The inset ring gives the white card an edge against the near-white page.
const face = cn(
  "relative size-full rounded-[3.7cqw] bg-white p-[6.4cqw] text-[#161616] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]",
  grotesk.className,
);

export function CardFront({
  contact,
  portrait,
}: {
  contact: CardContact;
  portrait: ReactNode;
}) {
  const [line1, line2] = nameLines(contact);
  // Beside the portrait there is room for about 11 characters at full size, so a longer given
  // name ("Dimas Prihady") steps down to stay on two lines.
  const firstLine = contact.cardGivenName ?? contact.givenName.split(" ")[0];
  const nameSize = firstLine.length > 11 ? "text-[8.4cqw]/[1.05]" : "text-[9.4cqw]/[1.05]";
  return (
    <div className={cn(face, "flex flex-col justify-between")}>
      {/* Cropped off the top-left corner, clear of the name. */}
      {contact.swiftMark && (
        <SwiftMark className="pointer-events-none absolute top-[-14cqw] left-[-12cqw] w-[50cqw] text-[#161616] opacity-[0.1]" />
      )}
      <div className="relative flex justify-end">
        <ContactlessBeam className="h-[6cqw]" />
      </div>
      <div className="relative flex items-end justify-between gap-[4cqw]">
        <div className="min-w-0">
          <h1 className={cn(nameSize, "font-extrabold tracking-[-0.035em] text-[#8a8a8a]")}>
            {line1}
            <br />
            {line2}
          </h1>
          {contact.title && (
            <p className="mt-[2cqw] text-[3.4cqw]/[1.3] text-[#6b6b6b]">
              {contact.title}
            </p>
          )}
        </div>
        <div className="size-[22cqw] shrink-0 overflow-hidden rounded-[2cqw] outline-1 -outline-offset-1 outline-black/10">
          {portrait}
        </div>
      </div>
    </div>
  );
}

// Shown by the tap echo after Save contact. The check draws itself when the ring reaches it.
export function SavedFront({ contact }: { contact: CardContact }) {
  return (
    <div className={cn(face, "flex flex-col justify-between")}>
      <div className="flex justify-end">
        <ContactlessBeam className="h-[6cqw]" />
      </div>
      <div>
        <span
          data-echo=""
          className={cn(
            "grid size-[13cqw] place-items-center rounded-full bg-[#161616] text-white",
            styles.savedCheck,
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-[7cqw]"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
          </svg>
        </span>
        <p className="mt-[4cqw] text-[8.4cqw]/[0.95] font-extrabold tracking-[-0.035em]">
          Contact Saved!
        </p>
        <p className="mt-[2cqw] text-[3.4cqw]/[1.3] text-[#6b6b6b]">
          Look for {contact.givenName} {contact.familyName} in Contacts.
        </p>
      </div>
    </div>
  );
}

export function CardBack({ contact }: { contact: CardContact }) {
  const { qr } = contact;
  const qrSide = qr.size + QUIET_ZONE * 2;
  return (
    <div className={cn(face, "flex items-center gap-[6cqw]")}>
      <dl className="min-w-0 flex-1 space-y-[2cqw]">
        {backRows(contact).map(([label, value]) => (
          <div key={label}>
            <dt className="text-[2.8cqw]/[1.2] text-[#8a8a8a]">
              {label}
            </dt>
            {/* A long email breaks before the @ rather than losing its domain. */}
            <dd
              className={cn(
                "mt-[0.4cqw] text-[3.2cqw]/[1.25] font-medium",
                label === "Email" ? "break-words" : "truncate",
              )}
            >
              {label === "Email" ? (
                <>
                  {value.split("@")[0]}
                  <wbr />@{value.split("@")[1]}
                </>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <svg
        viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${qrSide} ${qrSide}`}
        className="size-[34cqw] shrink-0"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`QR code for ${qr.url}`}
      >
        <path d={qr.path} fill="currentColor" />
      </svg>
    </div>
  );
}
