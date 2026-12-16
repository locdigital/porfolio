import { notFound } from "next/navigation";
import WritingDetailPage from "@/components/writing/WritingDetailPage";
import { getWritingEntries } from "@/lib/writing";

export const dynamicParams = false;

async function linkableEntries() {
  return (await getWritingEntries()).filter((entry) => entry.data.linkable !== false);
}

export async function generateStaticParams() {
  const entries = await linkableEntries();
  return entries.map((entry) => ({ slug: entry.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = (await linkableEntries()).find((item) => item.slug === slug);
  if (!entry) notFound();
  return <WritingDetailPage entry={entry} currentPath={`/writing/${slug}`} />;
}
