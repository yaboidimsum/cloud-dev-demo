import type { Metadata } from "next";
import { Portrait } from "@/components/nfc-card/portrait";
import { PrintSheet, printSize } from "@/components/nfc-card/print-sheet";
import { contact } from "@/data/contact";

export const metadata: Metadata = {
  title: "Card print sheet",
  robots: { index: false, follow: false },
};

// ?side=front|back, ?size=business (90 × 55 mm, default) | id1 (the NFC card).
export default async function CardPrint({
  searchParams,
}: {
  searchParams: Promise<{ side?: string; size?: string }>;
}) {
  const { side, size } = await searchParams;
  return (
    <PrintSheet
      contact={contact}
      portrait={<Portrait className="block size-full" />}
      side={side}
      size={printSize(size)}
    />
  );
}
