"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Notice } from "@/lib/notifications";

const key = "portfolio:seen-notifications:v1";
const seen = new Set<string>();
const stackSize = 3;
const readKey = "portfolio:read-notifications:v1";
const read = new Set<string>();
const NotificationContext = createContext({ unread: false, markRead: () => {} });

export function useNotificationStatus() {
  return useContext(NotificationContext);
}

function rememberRead(notices: Notice[]) {
  for (const notice of notices) read.add(notice.id);
  try { localStorage.setItem(readKey, JSON.stringify([...read])); } catch { /* Session fallback. */ }
}

export default function NotificationToasts({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(false);

  function markRead() {
    rememberRead(notices);
    setUnread(false);
  }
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
        if (controller.signal.aborted) return;
        try {
          const stored: unknown = JSON.parse(localStorage.getItem(readKey) ?? "[]");
          if (Array.isArray(stored)) for (const id of stored) if (typeof id === "string") read.add(id);
        } catch { /* Storage may be disabled. */ }
        if (window.location.pathname.replace(/\/$/, "") === "/notifications") rememberRead(notifications);
        setNotices(notifications);
        setUnread(notifications.some(notice => !read.has(notice.id)));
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
    <NotificationContext.Provider value={{ unread, markRead }}>
      {children}
      <div className="notice-stack" role="region" aria-label="New notifications" aria-live="polite">
        {visible.map(notice => (
          <NoticeToast key={notice.id} notice={notice} markRead={markRead}
            dismiss={() => setVisible(current => current.filter(item => item.id !== notice.id))} />
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

function NoticeToast({ notice, markRead, dismiss }: {
  notice: Notice; markRead: () => void; dismiss: () => void;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const [offset, setOffset] = useState(0);

  return (
    <div className="notice-toast" style={{ translate: offset ? offset + "px 0" : undefined }}
      onPointerDown={event => {
        swiped.current = false;
        if (!event.isPrimary || event.pointerType === "mouse") return;
        start.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerMove={event => {
        if (!start.current) return;
        const dx = event.clientX - start.current.x;
        const dy = event.clientY - start.current.y;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
          swiped.current = true;
          setOffset(dx);
        }
      }}
      onPointerUp={event => {
        if (start.current && swiped.current && Math.abs(event.clientX - start.current.x) >= 56) dismiss();
        start.current = null;
        setOffset(0);
      }}
      onPointerCancel={() => { start.current = null; setOffset(0); }}>
      <Link href={`/notifications#${notice.id}`} className="notice-toast-link" onNavigate={markRead}
        onClick={event => { if (swiped.current && event.detail !== 0) event.preventDefault(); }}>
        <strong>{notice.name}</strong>
        <span>{notice.description}</span>
      </Link>
      <button type="button" className="notice-toast-close" aria-label={`Dismiss ${notice.name}`} onClick={dismiss}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
