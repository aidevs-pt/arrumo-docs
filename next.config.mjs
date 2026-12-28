import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

/**
 * Exported to the paths arrumo.app serves: `<lang>/docs/…` for pages (arrumo.app drops
 * the `en` prefix) and `/docs/static/…` for everything else.
 * @type {import('next').NextConfig}
 */
const config = {
  output: "export",
  reactStrictMode: true,
  trailingSlash: false,
  assetPrefix: "/docs/static",
  images: { unoptimized: true },
};

export default withMDX(config);
