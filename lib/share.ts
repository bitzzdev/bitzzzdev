export const sections = {
  notifications: ["Notifications", "Post announcements, availability and social updates", "Updates"],
  home: ["Dev Borah", "Software developer in Assam, India", "Portfolio"],
  about: ["About Dev Borah", "My background, interests and work", "Profile"],
  gallery: ["Gallery", "Photography, diagrams and experiments", "Visual work"],
  writings: ["Writings", "Engineering notes and project postmortems", "Notebook"],
  repos: ["Public repositories", "Code, commits and documentation", "Open source"],
  xeh: ["XEH", "Independent open-source engineering", "Organization"],
  license: ["DPCL-1.0", "Dev Personal & Commercial License", "Licensing"],
  licensepublic: ["DPPL-1.0", "Dev Personal Public License", "Licensing"],
} as const;

export function shareImage(path: string, title: string) {
  const route = path === "/repos" || path.startsWith("/repos/")
    ? path + "/opengraph-image"
    : "/share" + (path === "/" ? "/home" : path);
  return [{ url: "https://bitz.is-a.dev" + route, width: 1200, height: 630, alt: title }];
}
