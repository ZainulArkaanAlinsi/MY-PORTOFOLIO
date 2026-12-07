import type { Metadata } from "next";
import WorldPortfolio from "@/components/world/WorldPortfolio";

const TITLE = "Zainul Arkaan | The Living World";
const DESCRIPTION =
  "An interactive miniature world: Zainul Arkaan's projects, skills and journey as an island you can explore.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/world" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/world",
    images: [{ url: "/world/scene-golden-1920.webp", width: 1920, height: 1080, alt: "The island studio at golden hour" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/world/scene-golden-1920.webp"] },
};

export default function WorldPage() {
  return <WorldPortfolio />;
}
