import { headers } from "next/headers";
import previewSnapshot from "./notifications-preview.json";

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
        "https://raw.githubusercontent.com/bitzzzdev/dns/dev/notifications.json",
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
