import type { Metadata } from "next";
import WorldPortfolio from "@/components/world/WorldPortfolio";

export const metadata: Metadata = {
  title: "Zainul Arkaan | The Living World",
  description:
    "An interactive miniature world: Zainul Arkaan's projects, skills and journey as an island you can explore.",
};

export default function WorldPage() {
  return <WorldPortfolio />;
}
