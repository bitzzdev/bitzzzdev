export const sections = {
  notifications: ["Notifications", "Post announcements, availability and social updates", "Updates"],
  home: ["Dev Borah", "Software developer in Assam, India", "Portfolio"],
  about: ["About Dev Borah", "My background, interests and work", "Profile"],
  gallery: ["Gallery", "Photography, diagrams and experiments", "Visual work"],
  writings: ["Writings", "Engineering notes and project postmortems", "Notebook"],
  xeh: ["XEH", "Independent open-source engineering", "Organization"],
  license: ["DPCL-1.0", "Dev Personal & Commercial License", "Licensing"],
  licensepublic: ["DPPL-1.0", "Dev Personal Public License", "Licensing"],
} as const;

const PREVIEW_BASE = "/images/previews";

const STATIC_PREVIEWS: Record<string, string> = {
  "/about": "about",
  "/gallery": "gallery",
  "/license": "license",
  "/licensepublic": "licensepublic",
  "/notifications": "notifications",
  "/writings": "writings",
  "/xeh": "xeh",
};

// Preview filename mirrors the dynamic route param exactly, matching what
// scripts/generate-link-previews.mjs writes to public/images/previews/.
export function shareImage(path: string, title: string): { url: string; width: number; height: number; alt: string }[] {
  const p = path.replace(/\/$/, "");

  // Home page uses its own portrait (me.jpg), not a generated preview.
  if (p === "/" || p === "") return [{ url: "/me.jpg", width: 1200, height: 630, alt: title }];

  const name = STATIC_PREVIEWS[p];
  if (name) {
    return [{ url: `${PREVIEW_BASE}/${name}.png`, width: 1200, height: 630, alt: title }];
  }

  // Dynamic sub-pages each get their own committed preview PNG.
  const galleryMatch = p.match(/^\/gallery\/(.+)$/);
  if (galleryMatch) {
    return [{ url: `${PREVIEW_BASE}/gallery-${galleryMatch[1]}.png`, width: 1200, height: 630, alt: title }];
  }

  const writingsMatch = p.match(/^\/writings\/(.+)$/);
  if (writingsMatch) {
    return [{ url: `${PREVIEW_BASE}/writings-${writingsMatch[1]}.png`, width: 1200, height: 630, alt: title }];
  }

  // Fallback for any unanticipated path.
  return [{ url: "/me.png", width: 1200, height: 630, alt: title }];
}
