"use client";

import { ActivityCalendar } from "react-activity-calendar";
import type { ContributionDay } from "@/lib/github-contributions";

// CSS variables (app/globals.css) so the graph follows the theme class without
// re-rendering, and the server-rendered HTML is already the right colours.
const SCALE = [0, 1, 2, 3, 4].map((i) => `var(--contrib-${i})`);

// 53 weeks at 13px fit the 688px column. On phones the graph scrolls, and a right-to-left
// scroller starts at its end: the newest weeks. The drawing itself stays left to right.
const fromNewest = "[&_[class*=scroll-container]]:[direction:rtl] [&_svg]:[direction:ltr]";

export default function ContributionGraph({ data }: { data: ContributionDay[] }) {
  return (
    <div
      role="region"
      aria-label="GitHub contribution calendar"
      tabIndex={0}
      className={`${fromNewest} min-h-[174px] overflow-x-auto overscroll-x-contain rounded-md pb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-[152px]`}
    >
      <ActivityCalendar
        data={data}
        blockSize={10}
        blockMargin={3}
        fontSize={12}
        theme={{ light: SCALE, dark: SCALE }}
        labels={{ totalCount: "{{count}} contributions in the last year" }}
      />
    </div>
  );
}
