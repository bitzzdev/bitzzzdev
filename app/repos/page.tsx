import fs from 'fs';
import path from 'path';
import { shareImage, sections } from "@/lib/share";
import type { Metadata } from "next";
import { getAllRepos, allTopics, nowMs, GITHUB_USER } from "@/lib/repos";
import ReposExplorer from "@/components/ReposExplorer";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Public repositories",
  description:
    "Public repositories from the bitzzdev GitHub organization: name, description, tags, languages, and full in-browser code browsing.",
  alternates: { canonical: "https://bitz.is-a.dev/repos" },
  openGraph: {
    images: shareImage("/repos", sections["repos"][0]),
    type: "website",
    url: "https://bitz.is-a.dev/repos",
    siteName: "Bitz: Dev Borah",
    title: "Public repositories | Dev Borah",
    description:
      "Browse every public repository by Dev Borah (bitzzdev): filter by tags, read the README, and explore the code in your browser.",
  },
  twitter: {
    images: shareImage("/repos", sections["repos"][0]),
    card: "summary_large_image",
    title: "Public repositories | Dev Borah",
    description:
      "Browse every public repository by Dev Borah (bitzzdev): filter by tags, read the README, and explore the code in your browser.",
  },
};

export default async function ReposPage() {
  // Read from build-time cached file first (zero runtime fetch / CPU fluid)
  let reposData: Awaited<ReturnType<typeof getAllRepos>>;
  const cachePath = path.join(process.cwd(), 'public', 'content', 'repos.json');
  try {
    if (fs.existsSync(cachePath)) {
      const cached = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
      reposData = {
        repos: cached.repos || [],
        source: 'github',
        githubOk: true,
        githubLiveAccounts: [GITHUB_USER],
        degraded: false,
      };
    } else {
      throw new Error('no cache');
    }
  } catch {
    reposData = await getAllRepos();
  }
  const { repos, githubOk, degraded } = reposData;
  const topics = allTopics(repos);
  const now = nowMs();

  const canonicalNames = [...new Set(repos.map((repo) => repo.name))];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://bitz.is-a.dev/repos#page",
        url: "https://bitz.is-a.dev/repos",
        name: "Public repositories | Dev Borah",
        description:
          "Public repositories from the bitzzdev GitHub organization.",
        isPartOf: { "@id": "https://bitz.is-a.dev/#website" },
        about: { "@id": "https://bitz.is-a.dev/#person" },
        mainEntity: { "@id": "https://bitz.is-a.dev/repos#list" }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://bitz.is-a.dev" },
          { "@type": "ListItem", position: 2, name: "Repositories", item: "https://bitz.is-a.dev/repos" }
        ]
      },
      {
        "@type": "ItemList",
        "@id": "https://bitz.is-a.dev/repos#list",
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        numberOfItems: canonicalNames.length,
        itemListElement: canonicalNames.map((name, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `https://bitz.is-a.dev/repos/${encodeURIComponent(name)}`,
          name
        }))
      }
    ]
  };

  return (
    <>
      <div className="rails" aria-hidden="true" />
      <SiteHeader base="/" />

      <main>
        <JsonLd data={jsonLd} />
        <section className="am-section repos-page" aria-labelledby="repos-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/SOURCE</span>
              <h1 className="am-h2" id="repos-heading">
                Public repositories ({repos.length})
              </h1>
              <p className="am-desc">
                Repositories from the bitzzdev GitHub organization. Open any repository to browse its code,
                README, commits, branches, and tags right here.
              </p>
              <span className="am-section-updated">Last updated {new Date(now).toLocaleDateString()}</span>
              <div className="repos-source-links">
                <span className="repos-source-item">
                  <span className={`repos-dot${githubOk ? " is-live" : ""}`} aria-hidden="true" />
                  <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">
                    github.com/{GITHUB_USER}
                  </a>
                </span>
                <span className="repos-source-item">
                  <a href="https://gitlab.com/bitzzdev" target="_blank" rel="noreferrer">
                    gitlab.com/bitzzdev
                  </a>
                </span>
              </div>
            </div>

            <ReposExplorer
              repos={repos}
              topics={topics}
              degraded={degraded}
              now={now}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
