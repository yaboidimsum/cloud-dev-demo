import type { ReactNode } from "react";
import { CardBack, CardFront } from "@/components/nfc-card/card-faces";
import type { CardContact } from "@/data/contact";

// Print sizes, trim in mm. "business" is the 90 × 55 mm business card; "id1" is ISO/IEC 7810
// ID-1 (CR80), the size NFC cards are made in.
const SIZES = {
  business: { w: 90, h: 55 },
  id1: { w: 85.6, h: 53.98 },
} as const;
const BLEED = 3; // mm

export type PrintSize = keyof typeof SIZES;

export const printSize = (value?: string): PrintSize => (value === "id1" ? "id1" : "business");

// One side per page, so each exports to its own PDF. The page is the trim plus bleed, which is
// what card printers ask for.
export function PrintSheet({
  contact,
  portrait,
  side,
  size,
}: {
  contact: CardContact;
  portrait: ReactNode;
  side?: string;
  size: PrintSize;
}) {
  const { w, h } = SIZES[size];
  const pageW = w + BLEED * 2;
  const pageH = h + BLEED * 2;
  const printCss = `
@page { size: ${pageW}mm ${pageH}mm; margin: 0; }
html, body { background: #fff !important; }
body * { visibility: hidden; }
#print-sheet, #print-sheet * { visibility: visible; }
#print-sheet {
  position: absolute; top: 0; left: 0; z-index: 2147483647;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
`;

  return (
    <>
      <style>{printCss}</style>
      <div
        id="print-sheet"
        className="overflow-hidden bg-white"
        style={{ width: `${pageW}mm`, height: `${pageH}mm`, padding: `${BLEED}mm` }}
      >
        {/* Corners are cut by the printer, so the face prints square. */}
        <div className="@container size-full [&>div]:rounded-none [&>div]:shadow-none">
          {side === "back" ? (
            <CardBack contact={contact} />
          ) : (
            <CardFront contact={contact} portrait={portrait} />
          )}
        </div>
      </div>
    </>
  );
}
