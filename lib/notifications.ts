export interface Notice {
  id: string;
  name: string;
  description: string;
  date?: string;
}

export async function getNotifications(): Promise<Notice[] | null> {
  const source = process.env.DNS_DEPLOYMENT_URL;
  if (!source) return [];
  try {
    const response = await fetch(new URL("notifications.json", source.replace(/\/$/, "") + "/"), {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 404) return [];
    if (!response.ok) return null;
    const payload = await response.json();
    if (!Array.isArray(payload.notifications)) return null;
    const notices = new Map<string, Notice>();
    for (const item of payload.notifications) {
      if (!item || item.active !== true || typeof item.id !== "string" ||
          !/^[\w-]{1,120}$/.test(item.id) || typeof item.name !== "string" ||
          typeof item.description !== "string" || !item.name.trim() || !item.description.trim()) continue;
      notices.set(item.id, {
        id: item.id, name: item.name, description: item.description,
        date: typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : undefined,
      });
    }
    return [...notices.values()];
  } catch {
    return null;
  }
}
