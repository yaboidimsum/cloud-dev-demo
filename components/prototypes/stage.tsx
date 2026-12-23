"use client";

import { Harness } from "./harness";
import type { ProtoData } from "./data";
import type { Demo } from "./types";
import type { Prototype } from "@/lib/prototypes";
import { agentSkills } from "./demos/agent-skills";
import { artCard, artStage } from "./demos/art";
import { cardEcho } from "./demos/card-echo";
import { cardMark } from "./demos/card-mark";
import { dither } from "./demos/dither";
import { dockLens } from "./demos/dock-lens";
import { education } from "./demos/education";
import { placesDemo } from "./demos/places";
import { bookCall } from "./demos/book-call";
import { emailSentence } from "./demos/email-sentence";
import { selectedWork } from "./demos/selected-work";
import { homeIntro } from "./demos/home-intro";
import { nfcCard } from "./demos/nfc-card";
import { projectImages } from "./demos/project-images";
import { sharks } from "./demos/sharks";
import { typeface } from "./demos/typeface";
import { uiSdk } from "./demos/ui-sdk";

export const DEMOS: Record<string, Demo<ProtoData>> = {
  "art-card": artCard as Demo<ProtoData>,
  "art-stage": artStage as Demo<ProtoData>,
  "dither-loading": dither,
  "agent-skills": agentSkills,
  "ui-sdk-features": uiSdk,
  typeface,
  "project-images": projectImages as Demo<ProtoData>,
  "ascii-sharks": sharks,
  "card-echo": cardEcho as Demo<ProtoData>,
  "card-mark": cardMark as Demo<ProtoData>,
  "nfc-card": nfcCard as Demo<ProtoData>,
  "education-passes": education as Demo<ProtoData>,
  "dock-lens": dockLens as Demo<ProtoData>,
  "previously-at": placesDemo as Demo<ProtoData>,
  "book-call": bookCall as Demo<ProtoData>,
  "email-sentence": emailSentence as Demo<ProtoData>,
  "selected-work": selectedWork,
  "home-intro": homeIntro as Demo<ProtoData>,
};

export function PrototypeStage({
  slug,
  data,
  record,
}: {
  slug: string;
  data: ProtoData;
  record: Pick<Prototype, "kept" | "rejected">;
}) {
  return <Harness demo={DEMOS[slug]} data={data} record={record} />;
}

/** The version that was kept, by the demo's own notes or by its name in the decision record. */
export function keptVariant(demo: Demo<ProtoData>, kept: string) {
  const values = Object.fromEntries(demo.controls.map((c) => [c.key, c.value]));
  const names = typeof demo.variants === "function" ? demo.variants(values) : demo.variants;
  const byNote = names.find((n) => demo.notes?.[n]?.status === "Kept");
  return { values, variant: byNote ?? names.find((n) => kept.toLowerCase().includes(n.toLowerCase())) ?? names[0] };
}
