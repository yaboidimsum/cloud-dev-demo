import { readFile } from "node:fs/promises";
import path from "node:path";
import { contact } from "@/data/contact";

export const dynamic = "force-static";

// RFC 2426 caps lines at 75 octets; continuations start with a space.
const fold = (line: string) => line.replace(/(.{74})(?=.)/g, "$1\r\n ");

export async function GET() {
  const photo = await readFile(
    path.join(process.cwd(), "public/favicon_io/apple-touch-icon.png"),
    "base64",
  );

  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${contact.familyName};${contact.givenName};;;`,
    `FN:${contact.givenName} ${contact.familyName}`,
    `NICKNAME:${contact.nickname}`,
    `TITLE:${contact.title}`,
    `ORG:${contact.organization}`,
    `EMAIL;TYPE=INTERNET:${contact.email}`,
    ...contact.links.flatMap(({ label, href }, index) => [
      `item${index + 1}.URL:${href}`,
      `item${index + 1}.X-ABLabel:${label}`,
    ]),
    `PHOTO;ENCODING=b;TYPE=PNG:${photo}`,
    "END:VCARD",
    "",
  ]
    .map(fold)
    .join("\r\n");

  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'inline; filename="awan.vcf"',
    },
  });
}
