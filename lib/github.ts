import projects from "../repos.json";

export interface GithubRepo {
  id: string;
  name: string;
  full_name: string;
  html_url: string;
  description: string;
}

export async function getPublicRepos(): Promise<GithubRepo[]> {
  return projects.repos.map(({ name, description }) => {
    const fullName = `bitzzdev/${name}`;
    return {
      id: fullName,
      name,
      full_name: fullName,
      html_url: `https://github.com/bitzzdev/${encodeURIComponent(name)}`,
      description,
    };
  });
}
