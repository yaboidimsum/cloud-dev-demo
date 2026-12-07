import type { Metadata } from "next";
import { CardBack, CardFront } from "@/components/nfc-card/card-faces";

// Print sheet for the physical card: ISO/IEC 7810 ID-1 (CR80), the size NFC cards
// are made in. One side per page so each exports to its own PDF; the page is the
// trim plus bleed, which is what card printers ask for.
const TRIM_W = 85.6; // mm
const TRIM_H = 53.98; // mm
const BLEED = 3; // mm

export const metadata: Metadata = {
  title: "Card print sheet",
  robots: { index: false, follow: false },
};

const printCss = `
@page { size: ${TRIM_W + BLEED * 2}mm ${TRIM_H + BLEED * 2}mm; margin: 0; }
html, body { background: #fff !important; }
body * { visibility: hidden; }
#print-sheet, #print-sheet * { visibility: visible; }
#print-sheet {
  position: absolute; top: 0; left: 0; z-index: 2147483647;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
`;

export default async function CardPrint({
  searchParams,
}: {
  searchParams: Promise<{ side?: string }>;
}) {
  const { side } = await searchParams;
  const Face = side === "back" ? CardBack : CardFront;

  return (
    <>
      <style>{printCss}</style>
      <div
        id="print-sheet"
        className="overflow-hidden bg-white"
        style={{
          width: `${TRIM_W + BLEED * 2}mm`,
          height: `${TRIM_H + BLEED * 2}mm`,
          padding: `${BLEED}mm`,
        }}
      >
        {/* Corners are die-cut by the printer, so the face prints square. */}
        <div className="@container size-full [&>div]:rounded-none [&>div]:shadow-none">
          <Face />
        </div>
      </div>
    </>
  );
}
