import type { NextConfig } from "next";

// Static export: `npm run build` produces an `out/` folder you can drag into Netlify.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
