import manifestData from "../../../data/uploadthing-images.json";
import type { UploadThingManifest } from "@/types/media";

const manifest = manifestData as unknown as UploadThingManifest;
const images: Record<string, string> = manifest.images || {};

export function uploadedAssetUrl(src: string): string {
  if (!src || !src.startsWith("/")) return src;

  const cleanPath = decodeURIComponent(src.split("?")[0]);
  const publicKey = `public${cleanPath}`;
  const srcKey = `src${cleanPath}`;

  return images[publicKey] ?? images[srcKey] ?? src;
}

