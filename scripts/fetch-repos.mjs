/**
 * Build-time repo fetcher.
 *
 * Fetches all public repositories from the GitHub org at build time and writes
 * them to public/content/repos.json so that the repos page reads from a static
 * file at runtime instead of calling the GitHub API on every request.
 * This eliminates runtime serverless CPU fluid for repo listings.
 *
 * Safe to run in CI and locally. Network failures are warned, not fatal —
 * the build continues and pages fall back gracefully.
 */
import fs from 'fs';
import path from 'path';

const GITHUB_USER = process.env.GITHUB_USER || 'bitzzdev';
const OUT_DIR = path.join(process.cwd(), 'public', 'content');
const OUT_FILE = path.join(OUT_DIR, 'repos.json');

const fetchOpts = () => ({
  headers: {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Mozilla/5.0 (compatible; bitz-portfolio/1.0; +https://bitz.is-a.dev)',
    'X-GitHub-Api-Version': '2022-11-28',
  },
  signal: AbortSignal.timeout(30000),
});

function fromGithub(repo, account) {
  return {
    id: repo.id,
    name: repo.name,
    description: repo.description || '',
    webUrl: repo.html_url,
    cloneHttp: repo.clone_url,
    cloneSsh: repo.ssh_url,
    defaultBranch: repo.default_branch,
    topics: repo.topics ?? [],
    language: repo.language ?? null,
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    fork: repo.fork ?? false,
    archived: repo.archived ?? false,
    lastActivity: repo.updated_at,
    source: 'github',
  };
}

async function fetchPage(page) {
  const url = `https://api.github.com/orgs/${GITHUB_USER}/repos?type=public&per_page=100&sort=updated&page=${page}`;
  const res = await fetch(url, fetchOpts());
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const repos = [];
  let page = 1;
  let fetchedAny = false;

  try {
    for (;; page++) {
      const body = await fetchPage(page);
      if (!Array.isArray(body)) throw new Error('GitHub API did not return an array');
      fetchedAny = true;
      repos.push(
        ...body
          .filter((r) => r.name.toLowerCase() !== '.github')
          .map((r) => fromGithub(r, GITHUB_USER))
      );
      if (body.length < 100) break;
    }
    console.log(`✓ repos.json saved (${repos.length} repos from GitHub)`);
  } catch (e) {
    console.warn('✗ repos fetch failed:', e.message);
    if (!fetchedAny) {
      // No cache at all — write empty so build doesn't break
      fs.writeFileSync(OUT_FILE, JSON.stringify({ repos: [] }, null, 2));
      return;
    }
  }

  repos.sort((a, b) => Date.parse(b.lastActivity) - Date.parse(a.lastActivity));
  fs.writeFileSync(OUT_FILE, JSON.stringify({ repos }, null, 2));
  console.log('✓ repos fetch complete');
}

main().catch((e) => { console.error('fetch-repos fatal:', e); process.exit(1); });
