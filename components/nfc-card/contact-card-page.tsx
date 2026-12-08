import type { ReactNode } from "react";
import {
  CardBack,
  CardFront,
  SavedFront,
} from "@/components/nfc-card/card-faces";
import {
  FlipCard,
  FlipCardBody,
  FlipCardToggle,
} from "@/components/nfc-card/flip-card";
import {
  EchoFront,
  SaveContactLink,
  SaveEcho,
} from "@/components/nfc-card/save-echo";
import PressCards from "@/components/press-cards";
import { Button } from "@/components/ui/button";
import type { CardContact } from "@/data/contact";

const actionClass =
  "h-12 touch-manipulation rounded-lg text-base transition-[color,background-color,border-color,box-shadow,scale] active:scale-[0.96]";

// The /card layout: the flip card with Save contact and QR code, and every link beside it.
export function ContactCardPage({
  contact,
  portrait,
  vcardHref,
}: {
  contact: CardContact;
  portrait: ReactNode;
  vcardHref: string;
}) {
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
          <SaveEcho>
            <div className="space-y-6">
              <FlipCardBody
                front={
                  <EchoFront
                    card={<CardFront contact={contact} portrait={portrait} />}
                    saved={<SavedFront contact={contact} />}
                  />
                }
                back={<CardBack contact={contact} />}
              />
              <div className="relative grid grid-cols-[1fr_auto] gap-2">
                <Button asChild className={actionClass}>
                  <SaveContactLink href={vcardHref}>
                    Save contact
                  </SaveContactLink>
                </Button>
                <FlipCardToggle className={actionClass}>QR code</FlipCardToggle>
              </div>
            </div>
          </SaveEcho>
        </FlipCard>

        <div>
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
          <PressCards className="mt-8" />
        </div>
      </div>
    </div>
  );
}
