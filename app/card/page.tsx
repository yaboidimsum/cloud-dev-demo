import type { Metadata } from "next";
import { CardBack, CardFront } from "@/components/nfc-card/card-faces";
import {
  FlipCard,
  FlipCardBody,
  FlipCardToggle,
} from "@/components/nfc-card/flip-card";
import { Button } from "@/components/ui/button";
import { contact } from "@/data/contact";

export const metadata: Metadata = {
  title: "Awan | Contact card",
  description: `${contact.givenName} ${contact.familyName}, ${contact.title}.`,
};

const actionClass =
  "h-12 touch-manipulation rounded-lg text-base transition-[color,background-color,border-color,box-shadow,scale] active:scale-[0.96]";

export default function ContactCard() {
  const links = [
    ...contact.links,
    {
      label: "Email",
      detail: contact.email,
      href: `mailto:${contact.email}`,
    },
  ];

  return (
    <div className="-mx-8 overflow-x-clip px-4 pt-6 pb-6 md:mx-0 md:overflow-x-visible md:px-0 md:pt-24">
      <div className="mx-auto grid max-w-md gap-6 md:max-w-none md:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] md:gap-12">
        <FlipCard>
          <div className="space-y-6">
            <FlipCardBody front={<CardFront />} back={<CardBack />} />
            <div className="relative grid grid-cols-[1fr_auto] gap-2">
              <Button asChild className={actionClass}>
                <a href="/card/contact.vcf">Save contact</a>
              </Button>
              <FlipCardToggle className={actionClass}>QR code</FlipCardToggle>
            </div>
          </div>
        </FlipCard>

        <ul className="divide-y">
          {links.map(({ label, detail, href }) => (
            <li key={label}>
              <a
                href={href}
                className="group flex min-h-13 touch-manipulation items-center justify-between gap-4 rounded-sm transition-opacity duration-150 ease-out active:opacity-60"
              >
                <span className="font-medium">{label}</span>
                <span className="truncate text-[15px] text-muted-foreground transition-colors duration-150 ease-out group-hover:text-foreground">
                  {detail}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
