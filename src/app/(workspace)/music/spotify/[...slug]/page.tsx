import { notFound } from "next/navigation";
import AppRoutePage from "@/components/shell/AppRoutePage";
import { getSpotifyStaticRouteEntries, SPOTIFY_BASE_PATH } from "@/lib/app-routes";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSpotifyStaticRouteEntries().map((entry) => ({ slug: entry.slug.split("/") }));
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const slug = (await params).slug.join("/");
  const entry = getSpotifyStaticRouteEntries().find((item) => item.slug === slug);
  if (!entry) notFound();
  return <AppRoutePage currentPath={`${SPOTIFY_BASE_PATH}/${slug}`} title={entry.title} description={entry.description} />;
}
