import { notFound } from "next/navigation";
import GrowthPlaybookPage from "@/components/growth/GrowthPlaybookPage";
import { getGrowthPlaybooks } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  const playbooks = await getGrowthPlaybooks();
  return playbooks.map((entry) => ({ slug: entry.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = (await getGrowthPlaybooks()).find((item) => item.slug === slug);
  if (!entry) notFound();
  return <GrowthPlaybookPage entry={entry} currentPath={`/growth/${slug}`} />;
}
