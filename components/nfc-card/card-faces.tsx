import localFont from "next/font/local";
import qr from "@/data/card-qr.json";
import { contact } from "@/data/contact";
import { cn } from "@/lib/utils";
import { ContactlessBeam } from "./contactless-beam";
import { KumoMark } from "./kumo-mark";
import styles from "./nfc-card.module.css";

const grotesk = localFont({
  src: "../../app/fonts/SchibstedGroteskVariable-latin.woff2",
  weight: "400 900",
  display: "swap",
});

const QUIET_ZONE = 4;
const qrSide = qr.size + QUIET_ZONE * 2;

// The nickname is the tail of the family name, so the two are set as one word.
const nickname = contact.nickname.toLowerCase();
const familyStem = contact.familyName.slice(0, -nickname.length);

const face = cn(
  "relative size-full bg-[#161616] p-[6.4cqw] text-[#8d8c88]",
  styles.grain,
  grotesk.className,
);

export function CardFront() {
  return (
    <div className={cn(face, "flex flex-col justify-between")}>
      <div className="flex items-center justify-between">
        <KumoMark className="size-[11cqw]" />
        <ContactlessBeam className="h-[7cqw]" />
      </div>
      <div>
        <h1 className="text-[6cqw]/[1.15] font-medium tracking-[-0.015em]">
          {contact.givenName} {familyStem}
          <span className="text-white">{nickname}</span>
        </h1>
        <p className="mt-[1.2cqw] text-[3.7cqw]/[1.3]">{contact.title}</p>
      </div>
    </div>
  );
}

export function CardBack() {
  return (
    <div className={cn(face, "flex items-center gap-[6cqw]")}>
      <svg
        viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${qrSide} ${qrSide}`}
        className="size-[50cqw] shrink-0 rounded-[1.6cqw] bg-white text-black"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`QR code for ${qr.url}`}
      >
        <path d={qr.path} fill="currentColor" />
      </svg>
      <p className="text-balance text-[4.4cqw]/[1.35] text-white">
        Scan this if your phone can’t read NFC.
      </p>
    </div>
  );
}
