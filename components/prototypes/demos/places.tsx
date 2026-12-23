"use client";

import { Folders } from "@/components/previously-at/folders";
import { places } from "@/data/places";
import type { Demo, DemoProps } from "../types";
import { Icons, List, Wallet } from "./places/variants";

// Rebuilt from the original prototype (/proto/places, round two). Folders is the production component.
const VIEWS = { Folders, Wallet, List, Icons };

function View({ variant }: DemoProps) {
  const V = VIEWS[variant as keyof typeof VIEWS];
  return <V places={places} />;
}

export const placesDemo: Demo = {
  notes: { Folders: { status: "Kept", text: "A macOS folder per place, in the company's hue; the role rises out of it on a sheet." } },
  variants: ["Folders", "Wallet", "List", "Icons"],
  controls: [],
  View,
};
