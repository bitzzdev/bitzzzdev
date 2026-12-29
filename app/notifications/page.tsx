import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { shareImage } from "@/lib/share";
import { getNotifications } from "@/lib/notifications";

const title = "Notifications";
const description = "Latest posts, availability and profile updates from Dev Borah.";
const previews = shareImage("/notifications", title);

// Refresh the build-backed archive so expiration dates still take effect.
export const revalidate = 60;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/notifications", images: previews },
  twitter: { card: "summary_large_image", title, description, images: previews },
  alternates: { canonical: "/notifications" },
};

export default async function NotificationsPage() {
  const notices = await getNotifications();
  return (
    <>
      <SiteHeader />
      <main className="am-section">
        <div className="am-inner">
          <header className="am-section-head">
            <p className="am-eyebrow">/UPDATES</p>
            <h1 className="am-h2">Notifications</h1>
            <p className="am-desc">Post announcements, availability and social updates.</p>
          </header>
          {notices?.length ? (
            <ol className="notice-list">
              {notices.map(notice => (
                <li id={notice.id} key={notice.id}>
                  {notice.date && <time dateTime={notice.date}>{notice.date}</time>}
                  <h2>{notice.name}</h2>
                  <p>{notice.description}</p>
                  {notice.url && <a href={notice.url}>{new URL(notice.url).hostname + new URL(notice.url).pathname}</a>}
                </li>
              ))}
            </ol>
          ) : <p className="am-desc">{notices ? "No active announcements." : "Notifications are temporarily unavailable."}</p>}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
