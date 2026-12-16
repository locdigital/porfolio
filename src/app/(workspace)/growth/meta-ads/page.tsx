import GrowthPillarPage from "@/components/growth/GrowthPillarPage";
import { getGrowthPillarBySlug } from "@/data/growth-pillars";

export default function Page() {
  const pillar = getGrowthPillarBySlug("meta-ads");
  if (!pillar) throw new Error("Missing growth pillar config for meta-ads");
  return <GrowthPillarPage pillar={pillar} currentPath="/growth/meta-ads" />;
}
