import { headers } from "next/headers";
import previewSnapshot from "./notifications-preview.json";
import { getWritingPosts } from "./content";

export interface Notice {
  id: string;
  name: string;
  description: string;
  date?: string;
  url?: string;
}

function publicLink(value: unknown) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Add 3 days to a YYYY-MM-DD date string.
 */
function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Build an auto-notice for a writing post.
 * Notifications auto-expire 3 days after publication.
 */
function writingToNotice(post: { title: string; description?: string; slug: string; date: string; category?: string; url?: string }): Notice {
  return {
    id: `writing-${post.slug}`,
    name: post.title,
    description: post.description ?? `New writing published: ${post.title}`,
    date: post.date,
    url: post.url,
  };
}

export async function getNotifications(): Promise<Notice[] | null> {
  // The public development alias follows GitHub dev, independently of DNS production.
  const requestHeaders = await headers();
  const stagingAlias = [requestHeaders.get("host"), requestHeaders.get("x-forwarded-host")].includes("bitzzzdev.vercel.app");
  const source = process.env.DNS_DEPLOYMENT_URL;
  const preview = process.env.VERCEL_GIT_COMMIT_REF === "dev" || process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
  const options = { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) };
  try {
    let response = source && !stagingAlias
      ? await fetch(new URL("notifications.json", source.replace(/\/$/, "") + "/"), options)
      : undefined;
    if ((preview || stagingAlias) && (!response || !response.ok)) {
      response = await fetch(
        "https://raw.githubusercontent.com/bitzzdev/dns/dev/notifications.json",
        { cache: "no-store", signal: AbortSignal.timeout(5000) },
      ).catch(() => undefined);
    }
    if ((!response || !response.ok) && !preview && !stagingAlias) {
      return !response || response.status === 404 ? [] : null;
    }
    const payload = response?.ok ? await response.json() : previewSnapshot;
    if (!Array.isArray(payload.notifications)) return null;

    const notices = new Map<string, Notice>();
    const today = new Date().toISOString().slice(0, 10);

    // Load static notifications from JSON
    for (const item of payload.notifications) {
      if (!item || item.active !== true || typeof item.id !== "string" ||
          !/^[\w-]{1,120}$/.test(item.id) || typeof item.name !== "string" ||
          typeof item.description !== "string" || !item.name.trim() || !item.description.trim()) continue;
      if (item.expiresOn !== undefined &&
          (typeof item.expiresOn !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.expiresOn) ||
           item.expiresOn <= today)) continue;
      notices.set(item.id, {
        id: item.id, name: item.name, description: item.description,
        url: publicLink(item.url),
        date: typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : undefined,
      });
    }

    // Auto-generate notifications for new writings not already covered
    // Writings come from the DNS deployment (which aggregates Substack + local writings)
    try {
      const writings = await getWritingPosts(true);
      for (const post of writings) {
        const noticeId = `writing-${post.slug}`;
        if (notices.has(noticeId)) continue; // already covered by static notification

        const pubDate = post.date;
        const expiresOn = addDays(pubDate, 3);
        if (expiresOn <= today) continue; // already expired

        notices.set(noticeId, writingToNotice({
          title: post.title,
          description: post.description,
          slug: post.slug,
          date: pubDate,
          category: post.category,
          url: post.url,
        }));
      }
    } catch {
      // If writings fetch fails, just return static notifications
    }

    return [...notices.values()];
  } catch {
    return null;
  }
}
