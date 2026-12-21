import snapshot from "./bitzzzdev.json";

const GITHUB_USERNAME = "bitzzzdev";

const GRAPHQL_QUERY = `
query ContributionGraph($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}
`;

interface ContributionDay {
  date: string;
  contributionCount: number;
}

const dayMs = 86400000;

function daily(days: ContributionDay[], archived: boolean) {
  return {
    data: days.map(({ date, contributionCount }) => ({ date, value: contributionCount })),
    archived,
  };
}

async function getPublicCalendar(today: string): Promise<ContributionDay[]> {
  const response = await fetch(
    `https://github.com/users/${GITHUB_USERNAME}/contributions?date=${today}`,
    { signal: AbortSignal.timeout(5000), next: { revalidate: 3600 } },
  );
  if (!response.ok) throw new Error("Public contribution calendar unavailable");

  const html = await response.text();
  const dates = new Map<string, string>();
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(cell)?.[1];
    const id = /\bid="([^"]+)"/.exec(cell)?.[1];
    if (date && id) dates.set(id, date);
  }

  const days: ContributionDay[] = [];
  for (const [, id, count] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on\b/g,
  )) {
    const date = dates.get(id);
    if (date) {
      days.push({
        date,
        contributionCount: count === "No" ? 0 : Number(count.replaceAll(",", "")),
      });
    }
  }
  return days;
}

export async function getContributionGraphData() {
  const today = new Date().toISOString().slice(0, 10);
  const start = Date.parse(today) - 364 * dayMs;
  const dates = Array.from({ length: 365 }, (_, index) =>
    new Date(start + index * dayMs).toISOString().slice(0, 10),
  );
  function completeCalendar(days: ContributionDay[]) {
    const counts = new Map(days.map((day) => [day.date, day.contributionCount]));
    const calendar = dates.map((date) => ({ date, contributionCount: counts.get(date) }));
    if (calendar.every((day): day is ContributionDay =>
      typeof day.contributionCount === "number" &&
      Number.isSafeInteger(day.contributionCount) && day.contributionCount >= 0
    )) return daily(calendar, false);
  }

  const token =
    process.env.GITHUB_CONTRIBUTIONS_TOKEN || process.env.GITHUB_TOKEN;
  if (token) {
    const from = new Date(start).toISOString();
    const to = today + "T23:59:59Z";
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          query: GRAPHQL_QUERY,
          variables: { login: GITHUB_USERNAME, from, to },
        }),
        signal: AbortSignal.timeout(5000),
        next: { revalidate: 3600 },
      });
      if (!res.ok) throw new Error();
      const json = await res.json();
      const calendar =
        json.data.user.contributionsCollection.contributionCalendar;
      const days: ContributionDay[] = calendar.weeks.flatMap(
        (week: { contributionDays: ContributionDay[] }) =>
          week.contributionDays,
      );
      if (!json.errors?.length) {
        const current = completeCalendar(days);
        if (current) return current;
      }
    } catch {
      // Keep the verified public snapshot available during API outages.
    }
  }
  try {
    const current = completeCalendar(await getPublicCalendar(today));
    if (current) return current;
  } catch {
    // Use the last known counts if GitHub's public calendar is unavailable too.
  }

  const saved: Readonly<Record<string, number>> = snapshot;
  return daily(
    dates.map((date) => ({ date, contributionCount: saved[date] ?? 0 })),
    true,
  );
}
