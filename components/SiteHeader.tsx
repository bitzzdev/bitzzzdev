import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

/**
 * Shared site header matching the portfolio homepage.
 * `base` prefixes in-page anchor links, so the header works from subpages
 * ("/#work") as well as from the homepage itself ("" or "#work").
 */
export default function SiteHeader({ base = "/" }: { base?: string }) {
  const anchor = (id: string) => (base === "" ? `#${id}` : `${base}#${id}`);

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link className="nav__brand" href="/" aria-label="bitz.is-a.dev, home">
          bitz.is-a.dev
        </Link>

        <nav className="nav__links" aria-label="Primary">
          <a href={anchor("work")}>Work</a>
          <a href={anchor("about")}>About</a>
          <Link href="/repos">Repos</Link>
          <Link href="/xeh">XEH</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/writings">Writings</Link>
          <a href={anchor("contact")}>Contact</a>
        </nav>

        <div className="nav__actions">
          <Link className="nav__notice-btn" href="/notifications" aria-label="Notifications" title="Notifications">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.75" strokeLinejoin="miter" aria-hidden="true">
              <path d="M10 5V3h4v2h3l2 2v8l2 2v2H3v-2l2-2V7l2-2h3Z" />
              <path d="M10 22h4" />
            </svg>
          </Link>
          <ThemeToggle />
          <div className="nav__cta">
            <span className="nav__cta-tab" aria-hidden="true" />
            <a className="nav__cta-btn" href={anchor("contact")}>
              Transmit
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
