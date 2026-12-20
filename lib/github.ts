import { getAllRepos, type RepoSummary } from "./repos";

export interface GithubRepo {
  id: string;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
  topics: string[];
}

export const CURATED_REPO_NAMES = [
  "devos",
  "quickshelf",
  "devsubstrate",
  "devlauncher",
  "bitzdots",
  "oha",
];

function toGithubRepo(r: RepoSummary): GithubRepo {
  return {
    id: r.id,
    name: r.name,
    full_name: `bitzzdev/${r.name}`,
    description: r.description || null,
    html_url: r.webUrl,
    language: r.language,
    stargazers_count: r.stars,
    forks_count: r.forks,
    fork: r.fork,
    archived: r.archived,
    pushed_at: r.lastActivity,
    topics: r.topics,
  };
}

function selectCurated(repos: RepoSummary[]): GithubRepo[] {
  const byName = new Map(repos.map((r) => [r.name.toLowerCase(), r]));
  const picked: RepoSummary[] = [];
  for (const wanted of CURATED_REPO_NAMES) {
    const hit = byName.get(wanted);
    if (hit) picked.push(hit);
  }
  const chosen =
    picked.length > 0
      ? picked
      : [...repos]
          .sort((a, b) => Date.parse(b.lastActivity) - Date.parse(a.lastActivity))
          .slice(0, 6);
  return chosen.map(toGithubRepo);
}

export async function getPublicRepos(): Promise<GithubRepo[]> {
  const { repos } = await getAllRepos();
  return selectCurated(repos);
}
