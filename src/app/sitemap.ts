import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getPhotoLocations, getProjects } from "@/lib/content";
import { getWritingEntries, writingArchiveCategories, writingCategoryPath } from "@/lib/writing";

export const dynamic = "force-static";

const STATIC_PATHS = [
  "/",
  "/about",
  "/services",
  "/work",
  "/writing",
  "/gear",
  "/privacy",
  "/photos",
  "/growth",
  "/growth/metrics",
  "/growth/meta-ads",
  "/growth/google-ads",
  "/growth/tiktok-shop",
  "/growth/automation",
];

function photoLastModified(): Map<string, string> {
  const map = new Map<string, string>();
  try {
    const raw = JSON.parse(fs.readFileSync(path.resolve("data/photo-updates.json"), "utf8")) as Record<string, { updatedAt?: string }>;
    for (const [slug, meta] of Object.entries(raw)) {
      if (typeof meta?.updatedAt === "string" && !Number.isNaN(Date.parse(meta.updatedAt))) {
        map.set(`/photos/${slug}`, new Date(meta.updatedAt).toISOString());
      }
    }
  } catch {
    // Optional timestamp index.
  }
  return map;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, photos, writing] = await Promise.all([getProjects(), getPhotoLocations(), getWritingEntries()]);
  const linkable = writing.filter((entry) => entry.data.linkable !== false);
  const paths = [
    ...STATIC_PATHS,
    ...projects.map((project) => `/work/${project.slug}`),
    ...photos.map((location) => `/photos/${location.slug}`),
    ...linkable.map((entry) => `/writing/${entry.slug}`),
    ...writingArchiveCategories(writing).map((category) => writingCategoryPath(category)),
  ];
  const lastModified = photoLastModified();
  return [...new Set(paths)].map((pathname) => ({
    url: new URL(pathname, SITE_URL).toString().replace(/(?<=.)\/$/, ""),
    ...(lastModified.has(pathname) ? { lastModified: lastModified.get(pathname) } : {}),
  }));
}
