import type { NextConfig } from "next";

// One codebase, two deployments with their own links:
//   NEXT_PUBLIC_EXPERIENCE=professional  -> "/" is the professional portfolio
//   NEXT_PUBLIC_EXPERIENCE=world         -> "/" is the Living World
// Unset (local dev) keeps both routes: "/" and "/world".
// NEXT_PUBLIC_PRO_URL / NEXT_PUBLIC_WORLD_URL are the public addresses the
// switcher links to; see docs/PORTFOLIO-DESIGN-SPEC.md.
const experience = process.env.NEXT_PUBLIC_EXPERIENCE;
const worldUrl = process.env.NEXT_PUBLIC_WORLD_URL;

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
  async rewrites() {
    return {
      beforeFiles:
        experience === "world" ? [{ source: "/", destination: "/world" }] : [],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    // The professional deployment hands "/world" over to the world's own link.
    return experience === "professional" && worldUrl
      ? [{ source: "/world", destination: worldUrl, permanent: false }]
      : [];
  },
};

export default nextConfig;
