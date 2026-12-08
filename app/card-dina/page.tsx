import type { Metadata } from "next";
import { ContactCardPage } from "@/components/nfc-card/contact-card-page";
import { DinaPortrait } from "@/components/nfc-card/portrait-dina";
import { dina } from "@/data/contact-dina";

export const metadata: Metadata = {
  title: "Dina | Contact card",
  description: `${dina.givenName} ${dina.familyName}, ${dina.title}.`,
  // Someone else's card on this site: reachable by link and QR, kept out of search.
  robots: { index: false, follow: false },
};

export default function DinaContactCard() {
  return (
    <ContactCardPage
      contact={dina}
      portrait={<DinaPortrait className="block size-full" />}
      vcardHref="/card-dina/contact.vcf"
    />
  );
}
