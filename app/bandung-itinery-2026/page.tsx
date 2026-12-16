import type { Metadata } from "next";
import { Timeline } from "./timeline";

const description = "Three days in Bandung in a BYD Atto 1 Dynamic, with the nearest charger for every stop.";

export const metadata: Metadata = {
  title: "Bandung itinerary 2026",
  description,
  // The image is opengraph-image.png in this folder.
  openGraph: {
    title: "Bandung, three days by EV",
    description,
    url: "/bandung-itinery-2026",
    type: "website",
  },
  // A personal plan: reachable by link, kept out of search.
  robots: { index: false, follow: false },
};

const SOURCES = [
  ["Charger directory", "https://omavinfast.com/dealer-vinfast/bandung/customer/charging-ev/bandung/"],
  ["Toll rest areas with an SPKLU, Kompas, 11 Dec 2026", "https://otomotif.kompas.com/read/2026/12/11/071200415/daftar-rest-area-tol-trans-jawa-yang-punya-spklu-bisa-untuk-libur-nataru"],
  ["LRT Bekasi Line", "https://en.wikipedia.org/wiki/Bekasi_Line"],
  ["LRT station parking", "https://finance.detik.com/infrastruktur/d-6897886/daftar-lengkap-tempat-parkir-stasiun-lrt-jabodebek"],
  ["Atto 1 specs, BYD Indonesia", "https://www.byd.com/id/car/atto1"],
  ["Flood and landslide report, 15 Dec 2026", "https://jabar.idntimes.com/news/jawa-barat/banjir-dan-longsor-melanda-cimahi-kbb-puluhan-rumah-terendam-00-nqtvm-fk9wl9"],
  ["Strobilus hours", "https://www.kabaralam.com/wisata-alam/59315086032/strobilus-kafe-dan-resto-estetik-di-tengah-hutan-pinus-lembang"],
];

export default function BandungItineraryPage() {
  return (
    <div className="pt-8 pb-16">
      <h1 className="text-3xl font-medium text-balance text-foreground">Bandung, three days by EV</h1>
      <p className="mt-2 mb-8 max-w-[60ch] text-sm text-pretty text-muted-foreground">
        From Cibubur to Ciwalk by way of Bekasi Barat, and back to Ciwalk every night. Fast charging is on the toll road
        and in the city. Up in Ciwidey, Pangalengan and Lembang it is slow, so charge on the way home.
      </p>
      <Timeline />

      <section aria-labelledby="notes" className="mt-16 border-t border-border pt-6 text-sm text-muted-foreground">
        <h2 id="notes" className="mb-3 text-base font-semibold text-foreground">Before you go</h2>
        <ul className="max-w-[65ch] list-disc space-y-2 pl-5 text-pretty">
          <li>Check each charger in PLN Mobile first. This list doesn&rsquo;t know if one is broken or busy.</li>
          <li>
            How many kWh to buy, how to pay in PLN Mobile, and how to save battery on the climb to Pangalengan:{" "}
            <a href="https://share.gemini.google/ad9L38aATfjP" target="_blank" rel="noopener noreferrer" className="text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground">
              Gemini conversation, in Indonesian
            </a>
            .
          </li>
          <li>
            One guide claims 50 kW fast charging at PLN Lembang and in Soreang. The directory says 22 kW,
            so this plan assumes slow.
          </li>
          <li>Drive times are from a weekday afternoon and evening. Weekends and school holidays are slower; the maps show live traffic.</li>
          <li>I couldn&rsquo;t confirm late opening hours for the three city fast chargers. If one is closed, try the next: Braga, Surapati or Bandung Utara.</li>
          <li>Battery figures are estimates that assume you get well under the official range.</li>
        </ul>
        <p className="mt-5 mb-1 text-xs">Sources</p>
        <ul className="text-xs">
          {SOURCES.map(([label, href]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline decoration-border underline-offset-4 transition-colors duration-150 hover:text-foreground sm:min-h-8">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
