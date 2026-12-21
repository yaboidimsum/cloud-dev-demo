import type { Metadata } from "next";
import Comparison from "./comparison";

const title = "Context-aware hover";
const description = "A plain hover and a context-aware one, side by side, under the same cursor.";

// Made for one LinkedIn post: reachable by link, not listed anywhere on the site.
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false },
  openGraph: { title, description, images: "/open-graph.png" },
};

export default function Page() {
  return <Comparison />;
}
