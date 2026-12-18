import { headers } from "next/headers";

export interface Notice {
  id: string;
  name: string;
  description: string;
  date?: string;
  url?: string;
}

function publicLink(value: unknown) {
  if (typeof value !== "string" || !URL.canParse(value)) return undefined;
  const url = new URL(value);
  return url.protocol === "https:" ? url.href : undefined;
}

export async function getNotifications(): Promise<Notice[] | null> {
  // The public development alias follows GitHub dev, independently of DNS production.
  const host = (await headers()).get("host")?.split(":")[0];
  const stagingAlias = host === "bitzzzdev.vercel.app";
  const source = process.env.DNS_DEPLOYMENT_URL;
  const preview = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
  const options = { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) };
  try {
    let response = source && !stagingAlias
      ? await fetch(new URL("notifications.json", source.replace(/\/$/, "") + "/"), options)
      : undefined;
    if ((preview || stagingAlias) && (!response || response.status === 404)) {
      response = await fetch(
        "https://raw.githubusercontent.com/bitzzzdev/dns/dev/notifications.json",
        { ...options, signal: AbortSignal.timeout(5000) },
      );
    }
    if (!response) return [];
    if (response.status === 404) return [];
    if (!response.ok) return null;
    const payload = await response.json();
    if (!Array.isArray(payload.notifications)) return null;
    const notices = new Map<string, Notice>();
    const today = new Date().toISOString().slice(0, 10);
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
    return [...notices.values()];
  } catch {
    return null;
  }
}
