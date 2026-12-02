"use client";

import { ActivityCalendar } from "react-activity-calendar";
import type { ContributionDay } from "@/lib/github-contributions";

// CSS variables (app/globals.css) so the graph follows the theme class without
// re-rendering, and the server-rendered HTML is already the right colours.
const SCALE = [0, 1, 2, 3, 4].map((i) => `var(--contrib-${i})`);

export default function ContributionGraph({ data }: { data: ContributionDay[] }) {
  return (
    <div
      role="region"
      aria-label="GitHub contribution calendar"
      tabIndex={0}
      className="min-h-[178px] overflow-x-auto rounded-md pb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-[162px]"
    >
      <ActivityCalendar
        data={data}
        blockSize={12}
        blockMargin={4}
        fontSize={12}
        theme={{ light: SCALE, dark: SCALE }}
        labels={{ totalCount: "{{count}} contributions in the last year" }}
      />
    </div>
  );
}
