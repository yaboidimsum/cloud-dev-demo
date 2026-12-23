"use client";

import experience from "@/data/experience.json";
import type { Demo, DemoProps } from "../types";
import { Drawer, Flip, Grow, List, Now, Sheet, Widgets } from "./education/variants";

// Rebuilt from the original prototype (/proto/education): round one's directions, then round two's
// four ways to reach the back of a pass.
const schools = experience.education.slice(0, 2);
const VIEWS = { Now, Widgets, List, Flip, Grow, Drawer, Sheet };

function View({ variant }: DemoProps) {
  const V = VIEWS[variant as keyof typeof VIEWS];
  return <V schools={schools} />;
}

export const education: Demo = {
  notes: {
    Now: { status: "Rejected", text: "The timeline row Education had: the descriptions were cut off." },
    List: { status: "Rejected", text: "A Settings list. Clear, but an app screen more than a portfolio." },
    Flip: { status: "Rejected", text: "The first pass: a 2D squash-and-swap flip onto a back the same size, which cut the description off." },
    Grow: { status: "Kept", text: "The pass grows to fit its back. It shipped turning over like the card on /card, on the same spring." },
    Drawer: { status: "Rejected", text: "Details slide out from under the pass: the degree twice, and the page moves." },
    Sheet: { status: "Rejected", text: "A sheet over the page: out of place for two passes." },
  },
  variants: ["Now", "Widgets", "List", "Flip", "Grow", "Drawer", "Sheet"],
  controls: [],
  View,
};
