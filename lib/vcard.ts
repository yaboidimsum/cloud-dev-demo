import type { CardContact } from "@/data/contact";

// RFC 2426 caps lines at 75 octets; continuations start with a space.
const fold = (line: string) => line.replace(/(.{74})(?=.)/g, "$1\r\n ");

// A vCard 3.0 response for a card contact. `photo` is a base64 PNG.
export function vcardResponse(contact: CardContact, filename: string, photo?: string) {
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${contact.familyName};${contact.givenName};;;`,
    `FN:${contact.givenName} ${contact.familyName}`,
    `NICKNAME:${contact.nickname}`,
    contact.title && `TITLE:${contact.title}`,
    contact.organization && `ORG:${contact.organization}`,
    `EMAIL;TYPE=INTERNET:${contact.email}`,
    ...contact.links.flatMap(({ label, href }, index) => [
      `item${index + 1}.URL:${href}`,
      `item${index + 1}.X-ABLabel:${label}`,
    ]),
    photo && `PHOTO;ENCODING=b;TYPE=PNG:${photo}`,
    "END:VCARD",
    "",
  ]
    .filter((line): line is string => typeof line === "string")
    .map(fold)
    .join("\r\n");

  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `inline; filename="${filename}"`,
    },
  });
}
