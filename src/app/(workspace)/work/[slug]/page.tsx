import { redirect } from "next/navigation";
import WorkDetailPage from "@/components/pages/WorkDetailPage";
import { getProjects } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = (await getProjects()).find((item) => item.slug === slug);
  if (!project) redirect("/work");
  return <WorkDetailPage project={project} currentPath={`/work/${slug}`} />;
}
