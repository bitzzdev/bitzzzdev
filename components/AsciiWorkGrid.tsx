"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AsciiScene from "@/components/AsciiScene";
import { PROJECT_BANNER_CONFIGS } from "@/lib/ascii-pieces";
import type { GithubRepo } from "@/lib/github";

export default function AsciiWorkGrid({ initialRepos }: { initialRepos: GithubRepo[] }) {
  const [repos, setRepos] = useState<GithubRepo[]>(initialRepos);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchRepos = async () => {
      try {
        const res = await fetch("/api/repos/curated");
        if (!res.ok) {
          setError(true);
          return;
        }
        const data: { repos: GithubRepo[] } = await res.json();
        if (active) {
          setRepos(data.repos);
          setError(false);
        }
      } catch {
        setError(true);
      }
    };

    fetchRepos();
    const interval = setInterval(fetchRepos, 300000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (repos.length === 0 && error) {
    return (
      <p style={{ margin: "1.5rem 0", color: "var(--text-50)" }}>
        [unable to reach the repository sources right now, please browse the mirrors directly]
      </p>
    );
  }

  return (
    <div>
      <div className="work-grid" role="list" aria-label="Selected projects">
        {repos.map((repo, idx) => {
          const sceneConfig =
            idx < PROJECT_BANNER_CONFIGS.length
              ? PROJECT_BANNER_CONFIGS[idx]
              : PROJECT_BANNER_CONFIGS[idx % PROJECT_BANNER_CONFIGS.length];

          return (
            <Link
              key={repo.id}
              href={`https://github.com/bitzzdev/${repo.name}`}
              target="_blank"
              rel="noreferrer"
              className="work-row"
              role="listitem"
            >
              <div className="work-row__ascii">
                <AsciiScene config={sceneConfig} label={sceneConfig.name} />
              </div>
              <div className="work-row__body">
                <div className="work-row__title">
                  <span>{repo.name.replace(/-/g, " ")}</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </div>
                <p className="work-row__desc">
                  {repo.description || repo.language || "Public repository"}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="work-viewall">
        <Link
          href="https://github.com/bitzzdev"
          target="_blank"
          rel="noreferrer"
          className="work-viewall-btn"
        >
          <span>browse all repositories</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17L17 7M7 7h10v10" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
