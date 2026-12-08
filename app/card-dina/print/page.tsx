import type { Metadata } from "next";
import { DinaPortrait } from "@/components/nfc-card/portrait-dina";
import { PrintSheet, printSize } from "@/components/nfc-card/print-sheet";
import { dina } from "@/data/contact-dina";

export const metadata: Metadata = {
  title: "Card print sheet",
  robots: { index: false, follow: false },
};

// ?side=front|back, ?size=business (90 × 55 mm, default) | id1 (the NFC card),
// ?title= overrides the role for a print run (e.g. Product Researcher).
export default async function DinaCardPrint({
  searchParams,
}: {
  searchParams: Promise<{ side?: string; size?: string; title?: string }>;
}) {
  const { side, size, title } = await searchParams;
  return (
    <PrintSheet
      contact={title ? { ...dina, title } : dina}
      portrait={<DinaPortrait className="block size-full" />}
      side={side}
      size={printSize(size)}
    />
  );
}
