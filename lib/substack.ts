/**
 * Substack integration for bitzzdev writings.
 *
 * Substack is behind Cloudflare protection and may block direct server-to-server
 * requests. This module provides the fetching logic; callers should handle
 * failures gracefully and fall back to the DNS deployment writings.json.
 *
 * Endpoints tried (in order):
 *   1. https://bitzzdev.substack.com/feed          (RSS)
 *   2. https://bitzzdev.substack.com/api/v1/archive (JSON archive)
 */

const SUBSTACK_USERNAME = "bitzzdev";
const SUBSTACK_BASE = `https://${SUBSTACK_USERNAME}.substack.com`;

interface SubstackPost {
  id: string;
  title: string;
  subtitle?: string;
  post_date: string;
  canonical_url: string;
  cover_image?: string;
}

export async function fetchSubstackPosts(): Promise<SubstackPost[]> {
  const headers = {
    "User-Agent": "Mozilla/5.0 (compatible; bitz-portfolio/1.0; +https://bitz.is-a.dev)",
    Accept: "application/rss+xml, application/json, text/plain, */*",
  };

  // Try JSON archive first
  try {
    const res = await fetch(`${SUBSTACK_BASE}/api/v1/archive`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        return data.map((p: any) => ({
          id: String(p.id ?? p.slug ?? ""),
          title: p.title ?? "",
          subtitle: p.subtitle ?? undefined,
          post_date: p.post_date ?? p.published_at ?? "",
          canonical_url: p.canonical_url ?? `${SUBSTACK_BASE}/p/${p.slug}`,
        }));
      }
    }
  } catch {
    // fall through to RSS
  }

  // Try RSS feed
  try {
    const res = await fetch(`${SUBSTACK_BASE}/feed`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const text = await res.text();
      return parseRssFeed(text);
    }
  } catch {
    // Substack may be behind Cloudflare; return empty
  }

  return [];
}

function parseRssFeed(xml: string): SubstackPost[] {
  const posts: SubstackPost[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const item = match[1];
    const title = item.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? "";
    const link = item.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() ?? "";
    const pubDate = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim() ?? "";
    const description = item.match(/<description>([\s\S]*?)<\/description>/)?.[1]?.trim() ?? "";
    const guid = item.match(/<guid[^>]*>([\s\S]*?)<\/guid>/)?.[1]?.trim() ?? link;

    posts.push({
      id: guid,
      title: title.replace(/<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1"),
      subtitle: description,
      post_date: new Date(pubDate).toISOString().slice(0, 10),
      canonical_url: link,
    });
  }
  return posts;
}
