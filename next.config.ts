import type { NextConfig } from "next";

// Full-stack Next.js server: Route Handlers (/api/*), dynamic Server Components,
// and the /admin CMS dashboard read and write live data without rebuilding.
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
