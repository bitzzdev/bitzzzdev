/**
 * Substack integration for bitzzdev writings.
 *
 * Substack is behind Cloudflare protection and blocks direct server-to-server
 * requests. This module fetches Substack content through the r.jina.ai reader
 * proxy, which renders the feed as readable markdown.
 */

const SUBSTACK_USERNAME = "bitzzdev";
const SUBSTACK_BASE = `https://${SUBSTACK_USERNAME}.substack.com`;

interface SubstackPost {
  id: string;
  title: string;
  description?: string;
  date: string;
  url: string;
}

export async function fetchSubstackPosts(): Promise<SubstackPost[]> {
  const headers = {
    "User-Agent": "Mozilla/5.0 (compatible; bitz-portfolio/1.0; +https://bitz.is-a.dev)",
  };

  try {
    const res = await fetch(
      `https://r.jina.ai/${SUBSTACK_BASE}/feed`,
      { headers, signal: AbortSignal.timeout(15000), next: { revalidate: 3600, tags: ['substack'] } },
    );
    if (!res.ok) {
      console.warn(`Substack feed proxy returned ${res.status}`);
      return [];
    }
    const text = await res.text();
    return parseSubstackFeed(text);
  } catch (err) {
    console.warn("Failed to fetch Substack posts:", err);
    return [];
  }
}

/**
 * Parse the r.jina.ai rendered Substack feed markdown.
 *
 * Format per post:
 *   ### [Title](url)
 *   description text
 *   [url]
 *   Day, DD Mon YYYY HH:MM:SS GMT
 */
function parseSubstackFeed(markdown: string): SubstackPost[] {
  const posts: SubstackPost[] = [];

  // Split on "### " headers to get individual post blocks
  const postBlocks = markdown.split(/\n(?=### \[)/);

  for (const block of postBlocks) {
    if (!block.trim()) continue;

    const titleMatch = block.match(/### \[([^\]]+)\]\(([^)]+)\)/);
    if (!titleMatch) continue;

    const title = titleMatch[1].trim();
    const url = titleMatch[2].trim();

    // Extract description (text between title header and the URL link line)
    const descMatch = block.match(
      /\]\([^)]+\)\n\n([\s\S]*?)\n\n\[https?/,
    );
    const description = descMatch ? descMatch[1].trim() : undefined;

    // Extract date (last line in the block)
    const dateMatch = block.match(
      /(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT/,
    );
    const rawDate = dateMatch ? dateMatch[0] : "";
    const date = rawDate
      ? new Date(rawDate).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    // Generate a clean slug from the URL (remove /p/ prefix)
    const id = url.replace(/^https?:\/\/[^/]+\//, "").replace(/^p\//, "").replace(/\/$/, "") || url;

    posts.push({
      id,
      title,
      description,
      date,
      url,
    });
  }

  return posts;
}
