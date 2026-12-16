import GrowthPillarPage from "@/components/growth/GrowthPillarPage";
import { getGrowthPillarBySlug } from "@/data/growth-pillars";

export default function Page() {
  const pillar = getGrowthPillarBySlug("automation");
  if (!pillar) throw new Error("Missing growth pillar config for automation");
  return <GrowthPillarPage pillar={pillar} currentPath="/growth/automation" />;
}
