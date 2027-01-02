import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/ascii/", "/ascii-posters/"],
      },
      {
        userAgent: "Googlebot-Image",
        allow: ["/favicon.webp", "/gallery/"],
        disallow: ["/ascii/", "/ascii-posters/"],
      },
    ],
    sitemap: "https://bitz.is-a.dev/sitemap.xml",
  };
}
