import type { NextConfig } from "next";
import { galleryImageOrigin, galleryImagePath } from "./lib/gallery-images";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/*": ["./public/content/*.json"],
  },
  transpilePackages: ["@bitzzdev/devshowoff"],
  images: {
    remotePatterns: [new URL(`${galleryImageOrigin}${galleryImagePath}**`)],
    qualities: [55, 60, 72, 75],
    maximumRedirects: 0,
  },
};

export default nextConfig;
