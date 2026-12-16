import { DitherSkeleton } from "@/components/dither/dither-skeleton";
import HomeView from "./home-view";

// Never read, only measured: each row's text is one truncated line, so any length works.
const ROWS = Array.from({ length: 4 }, (_, i) => ({
  slug: `loading-${i}`,
  title: "A project title",
  abstract: "One line about what the project does and who it is for",
  publishedOn: "2026-01-01",
}));

// In its own route group so pages without a loading file don't fall back to Home's skeleton.
export default function HomeLoading() {
  return (
    <DitherSkeleton ghost className="pt-10 pb-16">
      <HomeView
        work={ROWS}
        // The height ContributionGraph renders at.
        activity={<div className="dither-block h-[194px] rounded-md bg-muted sm:h-[172px]" />}
      />
    </DitherSkeleton>
  );
}
