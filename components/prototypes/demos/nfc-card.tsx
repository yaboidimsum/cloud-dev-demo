"use client";

import Image from "next/image";
import localFont from "next/font/local";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { CardFront } from "@/components/nfc-card/card-faces";
import { ContactlessBeam } from "@/components/nfc-card/contactless-beam";
import { Portrait } from "@/components/nfc-card/portrait";
import { contact } from "@/data/contact";
import type { Demo, DemoProps, Values } from "../types";

const grotesk = localFont({ src: "../../../app/fonts/SchibstedGroteskVariable-latin.woff2", weight: "400 900", display: "swap" });

// The four card directions from plans/nfc-card-decision.md, plus the white card that later
// replaced Engraved. Tap or throw the card to turn it.

function Grain({ amount }: { amount: number }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full mix-blend-overlay" style={{ opacity: amount }}>
      <filter id="proto-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#proto-grain)" />
    </svg>
  );
}

function Engraved({ v }: { v: Values }) {
  return (
    <div className={`relative size-full overflow-hidden bg-[#161616] p-[6.4cqw] text-white ${grotesk.className}`} style={{ borderRadius: `${v.radius}cqw` }}>
      <Grain amount={+v.grain} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: `linear-gradient(105deg, transparent 25%, rgb(255 255 255 / ${v.sheen}) 50%, transparent 75%)` }}
      />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <Image src="/kumo.svg" alt="" width={64} height={64} className="size-[11cqw]" />
          <ContactlessBeam className="h-[6cqw] text-white/70" />
        </div>
        <p className="text-[6cqw]/[1.1] font-medium text-[#8a8a8a]">
          Dimas Prihady Sety<span className="text-white">awan</span>
        </p>
      </div>
    </div>
  );
}

function Sky({ v }: { v: Values }) {
  return (
    <div className={`relative size-full overflow-hidden bg-[#7cc8f0] p-[6.4cqw] text-[#0b2b40] ${grotesk.className}`} style={{ borderRadius: `${v.radius}cqw` }}>
      <Image src="/kumo.svg" alt="" width={256} height={256} className="absolute -right-[8cqw] -bottom-[14cqw] size-[60cqw]" />
      <p className="relative text-[7cqw]/[1.05] font-extrabold">
        Dimas Prihady
        <br />
        Setyawan
      </p>
    </div>
  );
}

function Letterpress({ v }: { v: Values }) {
  return (
    <div className="relative grid size-full place-items-center overflow-hidden bg-[#e4e1dc] text-center text-[#3b3936]" style={{ borderRadius: `${v.radius}cqw`, fontFamily: '"Big Caslon", "Libre Caslon Text", Georgia, serif' }}>
      <div>
        <p className="text-[6.4cqw] tracking-[0.04em] [text-shadow:0_1px_0_rgb(255_255_255/0.6)]">Dimas Prihady Setyawan</p>
        <p className="mt-[2cqw] text-[3cqw] tracking-[0.2em] uppercase">iOS &amp; Design Engineer</p>
      </div>
    </div>
  );
}

function Grid({ v }: { v: Values }) {
  return (
    <div className={`relative grid size-full grid-cols-4 grid-rows-3 overflow-hidden bg-white text-[#161616] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] ${grotesk.className}`} style={{ borderRadius: `${v.radius}cqw` }}>
      <p className="col-span-4 row-span-2 self-end px-[5cqw] text-[13cqw]/[0.9] font-extrabold tracking-[-0.04em]">AWAN</p>
      <p className="col-span-2 border-t border-black/10 px-[5cqw] pt-[2cqw] text-[3cqw]">Dimas Prihady Setyawan</p>
      <p className="col-span-2 border-t border-l border-black/10 px-[3cqw] pt-[2cqw] text-[3cqw] text-[#6b6b6b]">iOS &amp; Design Engineer</p>
    </div>
  );
}

const FACES: Record<string, (p: { v: Values }) => ReactNode> = {
  Engraved,
  Sky,
  Letterpress,
  Grid,
  Editorial: () => <CardFront contact={contact} portrait={<Portrait className="block size-full" />} />,
};

function Back({ v, dark }: { v: Values; dark: boolean }) {
  return (
    <div
      className={`grid size-full place-items-center ${dark ? "bg-[#161616] text-white/70" : "bg-white text-[#6b6b6b] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"} ${grotesk.className}`}
      style={{ borderRadius: `${v.radius}cqw` }}
    >
      <span className="text-[3.4cqw]">cloudev.netlify.app</span>
    </div>
  );
}

// Turn: a spring you can tap, or drag and throw. Commits past 25% of the width or 500 px/s.
function Turnable({ front, back, v }: { front: ReactNode; back: ReactNode; v: Values }) {
  const box = useRef<HTMLDivElement>(null);
  const angle = useMotionValue(0);
  const turned = useRef(0);
  const spring = useSpring(angle, { stiffness: +v.stiffness, damping: +v.damping });
  const rotateY = useTransform(spring, (a) => `${a}deg`);
  const settle = (to: number) => {
    turned.current = to;
    angle.set(to);
  };
  return (
    <motion.div
      ref={box}
      role="button"
      tabIndex={0}
      aria-label="Turn the card"
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), settle(turned.current + 180))}
      onTap={() => settle(turned.current + 180)}
      onPan={(_, i) => angle.set(turned.current + (i.offset.x / (box.current?.offsetWidth ?? 1)) * 180)}
      onPanEnd={(_, i) => {
        const w = box.current?.offsetWidth ?? 1;
        const go = Math.abs(i.offset.x) > w * 0.25 || Math.abs(i.velocity.x) > 500;
        settle(turned.current + (go ? Math.sign(i.offset.x || i.velocity.x) * 180 : 0));
      }}
      className="relative aspect-[85.6/54] w-full cursor-grab touch-pan-y select-none [perspective:1200px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring active:cursor-grabbing"
    >
      <motion.div style={{ rotateY }} className="relative size-full [transform-style:preserve-3d]">
        <div className="absolute inset-0 [backface-visibility:hidden]">{front}</div>
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">{back}</div>
      </motion.div>
    </motion.div>
  );
}

function View({ variant, values }: DemoProps) {
  const Face = FACES[variant];
  return (
    <div className="grid place-items-center gap-4 rounded-xl border border-border bg-background px-4 py-10">
      <div className="w-full max-w-[23rem] [container-type:inline-size]">
        <Turnable front={<Face v={values} />} back={<Back v={values} dark={variant === "Engraved"} />} v={values} />
      </div>
      <p className="text-xs text-muted-foreground">Tap the card, or drag and throw it.</p>
    </div>
  );
}

export const nfcCard: Demo = {
  notes: { Editorial: { status: "Later", text: "the white card that replaced Engraved on Dec 8, and the one /card shows now." } },
  variants: ["Engraved", "Sky", "Letterpress", "Grid", "Editorial"],
  motion: false,
  controls: [
    { key: "grain", label: "Grain", type: "range", min: 0, max: 0.4, step: 0.01, value: 0.14, only: ["Engraved"] },
    { key: "sheen", label: "Sheen", type: "range", min: 0, max: 0.8, step: 0.05, value: 0.3, only: ["Engraved"] },
    { key: "radius", label: "Corner radius", type: "range", min: 0, max: 8, step: 0.1, value: 3.7, unit: "cqw", only: ["Engraved", "Sky", "Letterpress", "Grid"] },
    { key: "stiffness", label: "Turn stiffness", type: "range", min: 60, max: 400, step: 10, value: 190 },
    { key: "damping", label: "Turn damping", type: "range", min: 8, max: 50, step: 1, value: 27 },
  ],
  View,
};
