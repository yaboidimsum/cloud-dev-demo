import { getBlogPostList } from "@/app/helpers/file-helpers";
import HomeContributions from "@/components/home-contributions";
import SeasonalSnowfall from "@/components/seasonal-snowfall";
import HomeView from "./home-view";

export default async function Home() {
  const projects = await getBlogPostList("projects");
  const featured = projects
    .filter((p) => typeof p.featured === "number")
    .toSorted((a, b) => (a.featured ?? 0) - (b.featured ?? 0))
    .slice(0, 4);
  // Newest first, as the list comes.
  const games = projects.filter((p) => p.category === "game");

  return (
    // On phones the notch hangs over the profile links, so the page starts below it.
    <div className="relative pt-10 pb-16 max-sm:pt-16">
      <SeasonalSnowfall />
      <div className="relative z-10">
        <HomeView work={featured} games={games} activity={<HomeContributions />} />
      </div>
    </div>
  );
}
