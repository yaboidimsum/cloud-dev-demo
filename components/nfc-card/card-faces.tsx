import localFont from "next/font/local";
import qr from "@/data/card-qr.json";
import { contact } from "@/data/contact";
import { cn } from "@/lib/utils";
import { ContactlessBeam } from "./contactless-beam";
import { Portrait } from "./portrait";
import { SwiftMark } from "./swift-mark";

const grotesk = localFont({
  src: "../../app/fonts/SchibstedGroteskVariable-latin.woff2",
  weight: "400 900",
  display: "swap",
});

const QUIET_ZONE = 4;
const qrSide = qr.size + QUIET_ZONE * 2;

// The nickname is the tail of the family name, so it is lit inside that word.
const nickname = contact.nickname.toLowerCase();
const familyStem = contact.familyName.slice(0, -nickname.length);

const linkDetail =(label: string) =>
  contact.links.find((link) => link.label === label)?.detail ?? "";

const backRows = [
  ["Email", contact.email],
  ["LinkedIn", `in/${linkDetail("LinkedIn")}`],
  ["Instagram", `@${linkDetail("Instagram")}`],
  ["Web", linkDetail("Portfolio")],
];

// The inset ring gives the white card an edge against the near-white page.
const face = cn(
  "relative size-full rounded-[3.7cqw] bg-white p-[6.4cqw] text-[#161616] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]",
  grotesk.className,
);

export function CardFront() {
  return (
    <div className={cn(face, "flex flex-col justify-between")}>
      {/* Cropped off the top-left corner, clear of the name. */}
      <SwiftMark className="pointer-events-none absolute top-[-14cqw] left-[-12cqw] w-[50cqw] text-[#161616] opacity-[0.1]" />
      <div className="relative flex items-start justify-between">
        <p className="text-[3cqw]/[1.3] font-medium text-[#6b6b6b]">
          {contact.organization}
        </p>
        <ContactlessBeam className="h-[6cqw]" />
      </div>
      <div className="relative flex items-end justify-between gap-[4cqw]">
        <div className="min-w-0">
          <h1 className="text-[9.4cqw]/[0.95] font-extrabold tracking-[-0.035em] text-[#8a8a8a]">
            {contact.givenName.split(" ")[0]}
            <br />
            {familyStem}
            <span className="text-[#161616]">{nickname}</span>
          </h1>
          <p className="mt-[2cqw] text-[3.4cqw]/[1.3] text-[#6b6b6b]">
            {contact.title}
          </p>
        </div>
        <div className="size-[22cqw] shrink-0 overflow-hidden rounded-[2cqw] outline-1 -outline-offset-1 outline-black/10">
          <Portrait className="block size-full" />
        </div>
      </div>
    </div>
  );
}

export function CardBack() {
  return (
    <div className={cn(face, "flex items-center gap-[6cqw]")}>
      <dl className="min-w-0 flex-1 space-y-[2cqw]">
        {backRows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[2.8cqw]/[1.2] text-[#8a8a8a]">
              {label}
            </dt>
            <dd className="mt-[0.4cqw] truncate text-[3.2cqw]/[1.25] font-medium">
              {value}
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
