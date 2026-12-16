import { redirect } from "next/navigation";
import PhotoDetailPage from "@/components/photos/PhotoDetailPage";
import { getPhotoLocations } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPhotoLocations()).map((location) => ({ slug: location.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const allLocations = await getPhotoLocations();
  const location = allLocations.find((item) => item.slug === slug);
  if (!location) redirect("/photos");
  return <PhotoDetailPage location={location} allLocations={allLocations} currentPath={`/photos/${slug}`} />;
}
