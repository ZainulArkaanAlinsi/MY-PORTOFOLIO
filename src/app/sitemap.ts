import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Each deployment lists only its own home page. Locally (no experience set)
// both routes live in one app, so both are listed.
export default function sitemap(): MetadataRoute.Sitemap {
  const experience = process.env.NEXT_PUBLIC_EXPERIENCE;
  if (experience === "professional" || experience === "world") {
    return [{ url: SITE_URL, changeFrequency: "monthly", priority: 1 }];
  }
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/world`, changeFrequency: "monthly", priority: 0.9 },
  ];
}
