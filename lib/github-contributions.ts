export type ContributionDay = { date: string; count: number; level: number };

const USERNAME = "yaboidimsum";

// Reads GitHub's own public contributions calendar (the HTML behind the profile
// graph) instead of a third-party API, cached for 12 hours. Returns null when
// GitHub is unreachable or the markup changes, so the caller can fall back.
export async function getContributions(): Promise<ContributionDay[] | null> {
  try {
    const res = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
      next: { revalidate: 43200 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const counts = new Map<string, number>();
    for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>([^<]+)</g)) {
      const n = m[2].match(/^(\d[\d,]*) contribution/);
      counts.set(m[1], n ? Number(n[1].replace(/,/g, "")) : 0);
    }

    const days: ContributionDay[] = [];
    for (const m of html.matchAll(/<td\b[^>]*>/g)) {
      const tag = m[0];
      const date = tag.match(/data-date="([\d-]+)"/)?.[1];
      const id = tag.match(/id="(contribution-day-component-[\d-]+)"/)?.[1];
      const level = tag.match(/data-level="(\d)"/)?.[1];
      if (!date || !id || !level) continue;
      days.push({ date, level: Number(level), count: counts.get(id) ?? 0 });
    }

    if (days.length === 0) return null;
    return days.sort((a, b) => a.date.localeCompare(b.date));
  } catch {
    return null;
  }
}

export const GITHUB_PROFILE_URL = `https://github.com/${USERNAME}`;
