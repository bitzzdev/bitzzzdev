"use client";

import Link from "next/link";
import { useNotificationStatus } from "@/components/NotificationToasts";

export default function NotificationBell() {
  const { unread, markRead } = useNotificationStatus();
  return (
    <Link className="nav__notice-btn" href="/notifications" aria-label={unread ? "Notifications, unread updates" : "Notifications"} onNavigate={markRead} title="Notifications">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.75" strokeLinejoin="miter" aria-hidden="true">
        <path d="M10 5V3h4v2h3l2 2v8l2 2v2H3v-2l2-2V7l2-2h3Z" />
        <path d="M10 22h4" />
      </svg>
      {unread && <span className="nav__notice-dot" aria-hidden="true" />}
    </Link>
  );
}
