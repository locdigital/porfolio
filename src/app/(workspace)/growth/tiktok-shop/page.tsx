import GrowthPillarPage from "@/components/growth/GrowthPillarPage";
import { getGrowthPillarBySlug } from "@/data/growth-pillars";

export default function Page() {
  const pillar = getGrowthPillarBySlug("tiktok-shop");
  if (!pillar) throw new Error("Missing growth pillar config for tiktok-shop");
  return <GrowthPillarPage pillar={pillar} currentPath="/growth/tiktok-shop" />;
}
