import type { Metadata } from "next";
import { ContactCardPage } from "@/components/nfc-card/contact-card-page";
import { Portrait } from "@/components/nfc-card/portrait";
import { contact } from "@/data/contact";

export const metadata: Metadata = {
  title: "Awan | Contact card",
  description: `${contact.givenName} ${contact.familyName}, ${contact.title}.`,
};

export default function ContactCard() {
  return (
    <ContactCardPage
      contact={contact}
      portrait={<Portrait className="block size-full" />}
      vcardHref="/card/contact.vcf"
    />
  );
}
