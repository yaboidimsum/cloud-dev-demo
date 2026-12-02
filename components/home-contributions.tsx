import { ArrowUpRight } from "lucide-react";
import ContributionGraph from "@/components/contribution-graph";
import { getContributions, GITHUB_PROFILE_URL } from "@/lib/github-contributions";

export default async function HomeContributions() {
  const data = await getContributions();

  if (!data) {
    return (
      <a
        href={GITHUB_PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        View activity on GitHub
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(opens in new tab)</span>
      </a>
    );
  }

  return <ContributionGraph data={data} />;
}
