import type { NextConfig } from "next";

/**
 * GitHub Pages build: a fully static export served from https://<account>.github.io/gradly/
 * basePath/assetPrefix put every route and every Next asset under /gradly.
 * trailingSlash writes out/shop/index.html so GitHub Pages can serve /gradly/shop/.
 */
const basePath = "/gradly";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath,
  images: { unoptimized: true },
};

export default config;
