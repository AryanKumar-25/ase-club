import type { NextConfig } from "next";

// Static export: the whole site builds to /out and can be hosted anywhere
// (Vercel, Netlify, GitHub Pages, college server). The Join form talks to Supabase from the browser.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
