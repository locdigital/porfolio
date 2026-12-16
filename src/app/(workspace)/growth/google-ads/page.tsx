import GrowthPillarPage from "@/components/growth/GrowthPillarPage";
import { getGrowthPillarBySlug } from "@/data/growth-pillars";

export default function Page() {
  const pillar = getGrowthPillarBySlug("google-ads");
  if (!pillar) throw new Error("Missing growth pillar config for google-ads");
  return <GrowthPillarPage pillar={pillar} currentPath="/growth/google-ads" />;
}
