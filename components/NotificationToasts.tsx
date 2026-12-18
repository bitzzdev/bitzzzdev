"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Notice } from "@/lib/notifications";

const key = "portfolio:seen-notifications:v1";
const seen = new Set<string>();
const stackSize = 3;

export default function NotificationToasts() {
  const [visible, setVisible] = useState<Notice[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    function readSeen() {
      try {
        const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
        if (Array.isArray(stored)) for (const id of stored) if (typeof id === "string") seen.add(id);
      } catch { /* Storage may be disabled. Keep this visit's state in memory. */ }
    }

    async function load() {
      try {
        const response = await fetch("/api/notifications", { signal: controller.signal });
        if (!response.ok) return;
        const { notifications }: { notifications: Notice[] } = await response.json();
        function showBatch() {
          readSeen();
          const batch = notifications.filter(notice => !seen.has(notice.id)).slice(0, stackSize);
          setVisible(batch);
          if (!batch.length) return;
          for (const notice of batch) seen.add(notice.id);
          try { localStorage.setItem(key, JSON.stringify([...seen])); } catch { /* Session fallback. */ }
          timer = setTimeout(showBatch, 3250);
        }
        if (!controller.signal.aborted) showBatch();
      } catch { /* The feed can be temporarily unavailable. */ }
    }

    void load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);

  return (
    <div className="notice-stack" role="region" aria-label="New notifications" aria-live="polite">
      {visible.map(notice => (
        <Link href={`/notifications#${notice.id}`} key={notice.id} className="notice-toast">
          <strong>{notice.name}</strong>
          <span>{notice.description}</span>
        </Link>
      ))}
    </div>
  );
}
