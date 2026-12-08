import type { Metadata } from "next";
import { DinaPortrait } from "@/components/nfc-card/portrait-dina";
import { PrintSheet, printSize } from "@/components/nfc-card/print-sheet";
import { dina } from "@/data/contact-dina";

export const metadata: Metadata = {
  title: "Card print sheet",
  robots: { index: false, follow: false },
};

// ?side=front|back, ?size=business (90 × 55 mm, default) | id1 (the NFC card).
export default async function DinaCardPrint({
  searchParams,
}: {
  searchParams: Promise<{ side?: string; size?: string }>;
}) {
  const { side, size } = await searchParams;
  return (
    <PrintSheet
      contact={dina}
      portrait={<DinaPortrait className="block size-full" />}
      side={side}
      size={printSize(size)}
    />
  );
}
