import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  transpilePackages: ["@bitzzdev/devshowoff"],
  images: { unoptimized: true },
};

export default nextConfig;
