import { dina } from "@/data/contact-dina";
import { vcardResponse } from "@/lib/vcard";

export const dynamic = "force-static";

export function GET() {
  return vcardResponse(dina, "dina.vcf");
}
