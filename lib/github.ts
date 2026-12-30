import fs from "fs";
import path from "path";

export interface GithubRepo {
  id: string;
  name: string;
  full_name: string;
  html_url: string;
  description: string;
}

const REPOS_FILE = path.join(process.cwd(), "public", "content", "repos.json");

function readProjects(): { repos: { name: string; url?: string; description: string }[] } {
  try {
    return JSON.parse(fs.readFileSync(REPOS_FILE, "utf8"));
  } catch {
    return { repos: [] };
  }
}

export async function getPublicRepos(): Promise<GithubRepo[]> {
  const { repos } = readProjects();
  return repos.map(({ name, url, description }) => {
    const fullName = `bitzzdev/${name}`;
    return {
      id: fullName,
      name,
      full_name: fullName,
      html_url: url ?? `https://github.com/bitzzdev/${encodeURIComponent(name)}`,
      description: description ?? "",
    };
  });
}
