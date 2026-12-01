/**
 * Resolves the cover image for a Writing article, in priority order:
 *   1. `coverImage` in frontmatter (manual, never replaced)
 *   2. Pexels thumbnail persisted in data/writing-thumbnails.json (scripts/thumbnails.mjs)
 *   3. Minimal local fallback image
 *
 * Purely build-time data: no API key or network access is needed to render.
 */
import manifestJson from "../../data/writing-thumbnails.json";
import type { WritingEntry } from "./writing";

export interface ThumbnailVariant {
  width: number;
  height: number;
  src: string;
  bytes?: number;
}

export interface PexelsThumbnail {
  slug: string;
  pexelsId: number;
  photoUrl: string;
  sourceUrl?: string;
  src: string;
  width: number;
  height: number;
  variants: ThumbnailVariant[];
  alt: string;
  avgColor?: string | null;
  objectPosition?: string;
  originalWidth?: number;
  originalHeight?: number;
  photographer: string | null;
  photographerUrl: string | null;
  photographerId?: number | null;
  query: string;
  queries?: string[];
  generatedAt: string;
  locked: boolean;
}

export interface ThumbnailManifest {
  version: number;
  thumbnails: Record<string, PexelsThumbnail>;
}

export interface WritingCoverCredit {
  photographer: string | null;
  photographerUrl: string | null;
  photoUrl: string;
}

export interface WritingCover {
  kind: "manual" | "pexels" | "fallback";
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Pre-built responsive srcset (Pexels variants only). */
  srcset?: string;
  caption?: string;
  credit?: WritingCoverCredit;
  /** Average photo colour, used as a placeholder background while loading. */
  background?: string;
  objectPosition?: string;
}

export const WRITING_FALLBACK_COVER = {
  src: "/images/writing/auto/fallback.webp",
  width: 1200,
  height: 675,
} as const;

const manifest = manifestJson as unknown as ThumbnailManifest;

export function getPexelsThumbnail(slug: string, source: ThumbnailManifest = manifest): PexelsThumbnail | undefined {
  const entry = source.thumbnails?.[slug];
  return entry && entry.variants?.length ? entry : undefined;
}

export function thumbnailSrcset(variants: ThumbnailVariant[]): string {
  return [...variants]
    .sort((a, b) => a.width - b.width)
    .map((variant) => `${variant.src} ${variant.width}w`)
    .join(", ");
}

type CoverInput = Pick<WritingEntry, "slug"> & {
  data: Pick<WritingEntry["data"], "title" | "coverImage" | "thumbnail">;
};

export function resolveWritingCover(entry: CoverInput, source: ThumbnailManifest = manifest): WritingCover {
  const manual = entry.data.coverImage;
  if (manual) {
    return { kind: "manual", ...manual };
  }

  const pexels = entry.data.thumbnail?.disabled ? undefined : getPexelsThumbnail(entry.slug, source);
  if (pexels) {
    return {
      kind: "pexels",
      src: pexels.src,
      alt: pexels.alt,
      width: pexels.width,
      height: pexels.height,
      srcset: thumbnailSrcset(pexels.variants),
      credit: {
        photographer: pexels.photographer,
        photographerUrl: pexels.photographerUrl,
        photoUrl: pexels.photoUrl,
      },
      background: pexels.avgColor ?? undefined,
      objectPosition: pexels.objectPosition,
    };
  }

  return {
    kind: "fallback",
    ...WRITING_FALLBACK_COVER,
    alt: `Cover for "${entry.data.title}"`,
  };
}

/** Inline style for the <img>: average-colour placeholder + focal point. */
export function coverStyle(cover: WritingCover, extra?: string): string | undefined {
  const parts = [
    cover.background ? `background-color: ${cover.background}` : "",
    cover.objectPosition ? `object-position: ${cover.objectPosition}` : "",
    extra ?? "",
  ].filter(Boolean);
  return parts.length ? parts.join("; ") : undefined;
}
