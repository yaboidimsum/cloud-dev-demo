"use client";

import { useEffect } from "react";
import type { IndexEntry } from "@/lib/search-index";
import Cursors from "./cursors";
import Toasts from "./toasts";
import { start } from "./world";

/** Kumo's friends: their cursors and their comings and goings. The switch for them is in the notch. */
export default function Friends({ entries }: { entries: IndexEntry[] }) {
  useEffect(() => start(entries, () => location.pathname), [entries]);
  return (
    <>
      <Cursors />
      <Toasts />
    </>
  );
}
