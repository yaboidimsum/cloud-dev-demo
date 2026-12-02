"use client";

import GitHubCalendar from "react-github-calendar";
import { useTheme } from "@/context/theme-context";

const CALENDAR_THEME = {
  light: ["#e5e5e0", "#c4c4bd", "#8f8f8a", "#52524f", "#22221f"],
  dark: ["#1c1c1a", "#3a3a37", "#62625e", "#a1a19e", "#e5e5e0"],
};

export default function ContributionGraph() {
  const { theme } = useTheme();
  const themeMode = theme === "dark" ? "dark" : "light";

  return (
    <div className="min-h-[194px] w-full pb-4 sm:min-h-[178px]">
      <div
        role="region"
        aria-label="GitHub contribution calendar"
        tabIndex={0}
        className="min-h-[178px] overflow-x-auto rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-[162px]"
      >
        <GitHubCalendar
          username="yaboidimsum"
          blockSize={12}
          blockMargin={4}
          fontSize={12}
          colorScheme={themeMode}
          theme={CALENDAR_THEME}
          labels={{
            totalCount: "{{count}} contributions in the last year",
          }}
        />
      </div>
    </div>
  );
}
