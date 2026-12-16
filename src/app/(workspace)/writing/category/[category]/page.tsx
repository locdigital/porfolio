import { notFound } from "next/navigation";
import WritingArchive from "@/components/writing/WritingArchive";
import { getWritingEntries, writingArchiveCategories, writingCategorySlug } from "@/lib/writing";

export const dynamicParams = false;

async function categories() {
  return writingArchiveCategories(await getWritingEntries());
}

export async function generateStaticParams() {
  const list = await categories();
  return list.map((category) => ({ category: writingCategorySlug(category) }));
}

export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = (await categories()).find((item) => writingCategorySlug(item) === slug);
  if (!category) notFound();
  return <WritingArchive category={category} currentPath={`/writing/category/${slug}`} />;
}
