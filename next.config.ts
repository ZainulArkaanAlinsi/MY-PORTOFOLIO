import type { NextConfig } from "next";

// One codebase, two deployments with their own links:
//   NEXT_PUBLIC_EXPERIENCE=professional  -> "/" is the professional portfolio
//   NEXT_PUBLIC_EXPERIENCE=world         -> "/" is the Living World
// Unset (local dev) keeps both routes: "/" and "/world".
// NEXT_PUBLIC_PRO_URL / NEXT_PUBLIC_WORLD_URL are the public addresses the
// switcher links to; see docs/PORTFOLIO-DESIGN-SPEC.md.
const experience = process.env.NEXT_PUBLIC_EXPERIENCE;
const worldUrl = process.env.NEXT_PUBLIC_WORLD_URL;
const proUrl = process.env.NEXT_PUBLIC_PRO_URL;

// Old Vercel addresses that people and search engines may still have. Every
// request to them moves permanently to the custom domain of the same site.
const OLD_HOSTS: Record<string, string[]> = {
  professional: [
    "my-zainaril-portofolio-one\\.vercel\\.app",
    "my-portofolio-ivory-one\\.vercel\\.app",
  ],
  world: ["my-portofolio-world\\.vercel\\.app"],
};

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
    const home = experience === "world" ? worldUrl : experience === "professional" ? proUrl : undefined;
    const fromOldHosts = home?.startsWith("https://")
      ? (OLD_HOSTS[experience ?? ""] ?? []).map((host) => ({
          source: "/:path*",
          has: [{ type: "host" as const, value: host }],
          destination: `${home}/:path*`,
          permanent: true,
        }))
      : [];
    // The professional deployment hands "/world" over to the world's own link.
    const worldHandOff =
      experience === "professional" && worldUrl
        ? [{ source: "/world", destination: worldUrl, permanent: false }]
        : [];
    return [...fromOldHosts, ...worldHandOff];
  },
};

export default nextConfig;
