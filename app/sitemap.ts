import { galleryPath } from "@/lib/gallery-path";
import type { MetadataRoute } from "next";
import { getAllRepos } from "@/lib/repos";
import { dnsUrl, getGalleryImages, getWritingPosts } from "@/lib/content";

const site = "https://bitz.is-a.dev";
export const revalidate = 3600;

function modified(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.getTime() <= Date.now()
    ? { lastModified: date }
    : {};
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: site + "/", images: ["https://ipfhkjeedqyo2rxr.public.blob.vercel-storage.com/me.jpg"] },
    ...["repos", "xeh", "gallery", "writings", "license", "licensepublic", "notifications"]
      .map((path) => ({ url: site + "/" + path })),
  ];

  // A single unavailable feed must not drop the other sections.
  const [repos, images, posts] = await Promise.allSettled([
    getAllRepos(), getGalleryImages(), getWritingPosts(true),
  ]);
  if (repos.status === "fulfilled") {
    const seen = new Set<string>();
    for (const repo of repos.value.repos) {
      if (seen.has(repo.name)) continue;
      seen.add(repo.name);
      const url = site + "/repos/" + encodeURIComponent(repo.name);
      entries.push({ url, ...modified(repo.lastActivity), images: ["https://bitz.is-a.dev/me.png"] });
    }
  }
  if (images.status === "fulfilled") {
    for (const image of images.value) {
      if (image.hidden || image.indexable === false || image.filename.startsWith(".")) continue;
      const url = site + galleryPath(image.filename);
      const source = dnsUrl(image.url);
      const asset = source && URL.canParse(source, site) ? new URL(source, site) : null;
      entries.push({
        url, ...modified(image.date),
        ...(asset && /^https?:$/.test(asset.protocol) && asset.href !== url
          ? { images: [asset.href] } : {}),
      });
    }
  }
  if (posts.status === "fulfilled") {
    for (const post of posts.value) {
      if (post.hidden || post.slug.startsWith(".")) continue;
      entries.push({ url: site + "/writings/" + encodeURIComponent(post.slug), ...modified(post.date) });
    }
  }
  return entries;
}
