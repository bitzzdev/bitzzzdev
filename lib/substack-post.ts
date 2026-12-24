/**
 * Fetch the full content of a single Substack post via the r.jina.ai reader proxy.
 */
const SUBSTACK_USERNAME = "bitzzdev";

export async function fetchSubstackPost(slug: string): Promise<{
  title: string;
  content: string;
  description?: string;
  date: string;
} | null> {
  // Try the Substack post URL directly through the proxy
  const postUrl = `https://${SUBSTACK_USERNAME}.substack.com/p/${slug}`;
  const headers = {
    "User-Agent": "Mozilla/5.0 (compatible; bitz-portfolio/1.0; +https://bitz.is-a.dev)",
  };

  try {
    const res = await fetch(`https://r.jina.ai/${postUrl}`, {
      headers,
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.warn(`Substack post proxy returned ${res.status} for ${slug}`);
      return null;
    }
    const text = await res.text();
    return parseSubstackPostPage(text, slug);
  } catch (err) {
    console.warn("Failed to fetch Substack post:", err);
    return null;
  }
}

function parseSubstackPostPage(markdown: string, slug: string) {
  // Extract title - first H1 after the title line
  const titleMatch = markdown.match(/^# (.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : slug;

  // Extract date
  const dateMatch = markdown.match(
    /(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}/,
  );
  const date = dateMatch
    ? new Date(dateMatch[0]).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  // The full markdown content is the post body
  // Remove the header lines (title, URL source line, warning)
  const lines = markdown.split("\n");
  const contentLines = lines.filter((line) => {
    if (line.startsWith("URL Source:")) return false;
    if (line.startsWith("Warning:")) return false;
    if (line.startsWith("Markdown Content:")) return false;
    if (line.startsWith("Title:")) return false;
    return true;
  });

  let content = contentLines.join("\n").trim();

  // Extract description from first paragraph
  const descMatch = content.match(/^([^\n]{10,300})$/m);
  const description = descMatch ? descMatch[1].trim() : undefined;

  return { title, content, description, date };
}
