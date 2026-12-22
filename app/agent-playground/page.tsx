import type { Metadata } from "next";
import Playground from "@/components/agent-playground/playground";
import { eventToday } from "@/components/agent-playground/today";

// The door next to Awan's name on Home leads here, once the Claudes are out. Not for search.
export const metadata: Metadata = { title: "Agent playground", robots: { index: false, follow: false } };
// Rendered again every hour, so the house is dressed for the right day without waiting for the browser.
export const revalidate = 3600;

export default function Page() {
  return (
    <>
      <header className="mb-8">
        <h1 className="text-3xl font-medium text-balance text-foreground">Agent playground</h1>
        <p className="mt-2 max-w-[60ch] text-pretty text-muted-foreground">
          The house the Claudes from Home go back to: a kitchen, a bedroom, a game room and a roof to play on. Tap one to see what it’s up to.
        </p>
      </header>
      <Playground event={eventToday()} />
    </>
  );
}
