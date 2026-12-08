import { readFile } from "node:fs/promises";
import path from "node:path";
import { contact } from "@/data/contact";
import { vcardResponse } from "@/lib/vcard";

export const dynamic = "force-static";

export async function GET() {
  const photo = await readFile(
    path.join(process.cwd(), "public/favicon_io/apple-touch-icon.png"),
    "base64",
  );
  return vcardResponse(contact, "awan.vcf", photo);
}
