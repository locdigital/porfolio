import "server-only";
import { getPhotoLocations } from "../../lib/content";
import { optimizePhotos } from "../../lib/photo-assets";
import { parsePhotoCoords, resolvePhotoCoords } from "../../lib/photo-map-coords";
import { readPhotoExifCoordinates } from "../../lib/photo-exif";
import photoUpdates from "../../../data/photo-updates.json";
import { PHOTO_REGION_ORDER, resolvePhotoRegion } from "@/constants/regions";
import { getUiCopy } from "../../i18n/ui";

type ViewerSource = {
  sourceSrc?: string;
  capturedTimeZone?: string;
  camera?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: number | string;
};

/** Photo-viewer extras for /api/photos-index.json; empty fields are left out to keep it small. */
function compactViewerFields(source: ViewerSource | undefined) {
  if (!source) return {};
  const fileMatch = /([^/]+?)\.([a-z0-9]+)(?:[?#].*)?$/i.exec(source.sourceSrc || "");
  const entries: [string, string | number | undefined][] = [
    ["fn", fileMatch?.[1]],
    ["fx", fileMatch?.[2]?.toUpperCase()],
    ["tz", source.capturedTimeZone],
    ["cm", source.camera],
    ["ln", source.lens],
    ["fl", source.focalLength],
    ["ap", source.aperture],
    ["sh", source.shutterSpeed],
    ["is", source.iso],
  ];
  return Object.fromEntries(entries.filter(([, value]) => value !== undefined && value !== "")) as Record<string, string | number>;
}

/** Album and grid data for the Photos library, shared by the page and /api/photos-index.json. */
async function build() {
  const photosUi = getUiCopy().photosUi;
  const photosBasePath = "/photos";
  const regionLabel = (region: string) => photosUi.regionLabels[region] ?? region;

  const normalizeSearchServer = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase()
      .replace(/[-_/]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const updates = photoUpdates as Record<string, { updatedAt: string }>;
  const updatedTime = (slug: string) => Date.parse(updates[slug]?.updatedAt ?? "") || 0;
  const locations = (await getPhotoLocations()).sort(
    (a, b) => updatedTime(b.slug) - updatedTime(a.slug) || a.order - b.order,
  );

  const enhancedLocations = await Promise.all(
    locations.map(async (loc) => {
      const name = loc.name || loc.location;
      const region = resolvePhotoRegion(loc.country, loc.region);
      const displayRegion = regionLabel(region);
      const displayCountry = loc.country || "Vietnam";
      const displayHeadline = loc.headline || "";
      const displaySeoDescription = loc.seoDescription || displayHeadline;

      const photos = loc.photos || [];
      const photoCount = photos.length;
      const images = loc.images || [];
      const rawHero = loc.heroImage?.src || images[0]?.src || photos[0]?.src || "";
      const rawLeft = images[1]?.src || photos[1]?.src || rawHero;
      const rawRight = images[2]?.src || photos[2]?.src || rawHero;

      const previews = await optimizePhotos(
        [rawHero, rawLeft, rawRight].filter(Boolean).map((src) => ({
          src,
          alt: name,
          w: 320,
          h: 240,
        })),
        { previewWidth: 320, previewWidths: [320, 480] },
      );
      const previewImages = previews.map((photo) => photo.previewSrc);
      const heroPhoto = previewImages[0] || "";

      const sampleSource = photos.map((p, idx) => ({
        src: p.src,
        alt: p.alt || `${name} — frame ${idx + 1}`,
        w: p.w || 4,
        h: p.h || 5,
        title: p.title,
        caption: p.caption,
        location: p.location || name,
        capturedAt: p.capturedAt,
        capturedTimeZone: p.capturedTimeZone,
        sourceSrc: p.sourceSrc,
        camera: p.camera,
        lens: p.lens,
        focalLength: p.focalLength,
        aperture: p.aperture,
        shutterSpeed: p.shutterSpeed,
        iso: p.iso,
      }));

      // Representative image = the album's cover (heroImage / isCover), not simply the lowest-order photo.
      const coverSrc = loc.heroImage?.src || rawHero;
      const coverIndex = Math.max(0, sampleSource.findIndex((p) => p.src === coverSrc));

      const optimizedSample = await optimizePhotos(sampleSource, {
        previewWidth: 480,
        previewWidths: [320, 480, 768, 1200],
        previewSizes: "(max-width: 640px) 48vw, (max-width: 820px) 32vw, 20vw",
        fullWidth: 2560,
      });

      const dateLocale = "en-GB";
      const archiveFallbackLabel = "Archive";

      const formatMonthLabel = (timestamp: number) =>
        new Intl.DateTimeFormat(dateLocale, {
          month: "short",
          year: "numeric",
          timeZone: "Asia/Ho_Chi_Minh",
        }).format(new Date(timestamp));

      const formatDayLabel = (timestamp: number) =>
        new Intl.DateTimeFormat(dateLocale, {
          day: "numeric",
          timeZone: "Asia/Ho_Chi_Minh",
        }).format(new Date(timestamp));

      const getMonthSortKey = (timestamp: number) => {
        const parts = new Intl.DateTimeFormat("en-GB", {
          year: "numeric",
          month: "2-digit",
          timeZone: "Asia/Ho_Chi_Minh",
        }).formatToParts(new Date(timestamp));
        const y = Number(parts.find((p) => p.type === "year")?.value || 0);
        const m = Number(parts.find((p) => p.type === "month")?.value || 0);
        return y * 100 + m;
      };

      const ARCHIVE_YEAR_LABEL = "2026";
      const fallbackTs = updatedTime(loc.slug);
      const firstCapturedTs = Date.parse(sampleSource[0]?.capturedAt || "") || fallbackTs;
      const locDateLabel = firstCapturedTs ? formatMonthLabel(firstCapturedTs) : archiveFallbackLabel;
      const locYearLabel = ARCHIVE_YEAR_LABEL;

      return {
        ...loc,
        displayName: name,
        region,
        displayRegion,
        displayCountry,
        displayHeadline,
        displaySeoDescription,
        photoCount,
        coverIndex,
        updatedTimestamp: fallbackTs,
        capturedTimestamp: firstCapturedTs,
        dateLabel: locDateLabel,
        yearLabel: locYearLabel,
        previewImages,
        heroPhoto,
        samplePhotos: optimizedSample.map((photo, idx) => {
          const photoTs = Date.parse(sampleSource[idx]?.capturedAt || "") || firstCapturedTs;
          const rawSearch = `${name} ${region} ${displayRegion} ${displayCountry} ${sampleSource[idx]?.title || ""} ${sampleSource[idx]?.location || ""} ${loc.slug}`;
          const source = sampleSource[idx];
          return {
            ...photo,
            capturedAt: source?.capturedAt,
            viewer: compactViewerFields(source),
            id: `${loc.slug}-${idx}`,
            detailId: `photo-${loc.slug}-${idx + 1}`,
            slug: loc.slug,
            albumName: name,
            region,
            displayRegion,
            country: displayCountry,
            albumCount: photoCount,
            title: sampleSource[idx]?.title || name,
            location: sampleSource[idx]?.location || name,
            capturedTimestamp: photoTs,
            monthSortKey: photoTs ? getMonthSortKey(photoTs) : 0,
            dateLabel: photoTs ? formatMonthLabel(photoTs) : archiveFallbackLabel,
            yearLabel: ARCHIVE_YEAR_LABEL,
            dayLabel: photoTs ? formatDayLabel(photoTs) : "",
            featured: idx === coverIndex,
            normSearch: normalizeSearchServer(rawSearch),
          };
        }),
      };
    }),
  );
  type GridPhoto = (typeof enhancedLocations)[number]["samplePhotos"][number];


  const allGridPhotos: GridPhoto[] = [];
  const maxAlbumPhotos = Math.max(0, ...enhancedLocations.map((loc) => loc.samplePhotos.length));
  // Lead with one representative (cover) photo per location, then round-robin the rest.
  for (const loc of enhancedLocations) {
    const cover = loc.samplePhotos[loc.coverIndex] ?? loc.samplePhotos[0];
    if (cover) allGridPhotos.push(cover);
  }
  for (let i = 0; i < maxAlbumPhotos; i++) {
    for (const loc of enhancedLocations) {
      if (i === loc.coverIndex) continue;
      const p = loc.samplePhotos[i];
      if (p) allGridPhotos.push(p);
    }
  }

  // Render first 36 photos in SSR HTML (round-robin covers all 25 destinations for fast paint & SEO).
  // Remaining photos stream into shortest masonry columns via IntersectionObserver.
  const INITIAL_SSR_COUNT = 36;
  const initialGridPhotos = allGridPhotos.slice(0, INITIAL_SSR_COUNT);

  const compactPhotosPayload = allGridPhotos.map((photo) => ({
    h: `${photosBasePath}/${photo.slug}#${photo.detailId}`,
    s: photo.slug,
    r: photo.region,
    a: photo.albumName,
    f: photo.featured ? 1 : 0,
    y: photo.yearLabel,
    d: photo.dateLabel,
    dy: photo.dayLabel,
    ts: photo.capturedTimestamp,
    ms: photo.monthSortKey,
    p: photo.previewSrc,
    ss: photo.previewSrcSet || "",
    w: photo.previewWidth,
    ht: photo.previewHeight,
    al: photo.alt,
    q: photo.normSearch,
    fs: photo.fullSrc,
    fw: photo.fullWidth,
    fh: photo.fullHeight,
    ...(photo.title && photo.title !== photo.albumName ? { t: photo.title } : {}),
    ...(photo.location && photo.location !== photo.albumName ? { l: photo.location } : {}),
    ...(photo.capturedAt ? { c: photo.capturedAt } : {}),
    ...photo.viewer,
  }));

  const availableRegions = PHOTO_REGION_ORDER.filter((r) =>
    enhancedLocations.some((l) => l.region === r),
  );

  const mapDestinations = (
    await Promise.all(
      enhancedLocations.map(async (loc) => {
        const photoLocations = (
          await Promise.all(
            (loc.photos || []).map(async (photo, index) => {
              const photoCoords =
                parsePhotoCoords(photo.latitude, photo.longitude) ||
                (await readPhotoExifCoordinates(photo.sourceSrc));
              if (!photoCoords) return null;
              const localizedPhoto = loc.samplePhotos[index];
              return {
                id: photo.id || `${loc.slug}-${index + 1}`,
                src: localizedPhoto?.previewSrc || photo.src,
                alt: localizedPhoto?.title || localizedPhoto?.alt || loc.displayName,
                lat: photoCoords.lat,
                lng: photoCoords.lng,
              };
            }),
          )
        ).filter((photo): photo is NonNullable<typeof photo> => photo !== null);
        const coords = resolvePhotoCoords(
          loc.slug,
          loc.latitude || photoLocations[0]?.lat,
          loc.longitude || photoLocations[0]?.lng,
        );
        if (!coords) return null;
        const pinThumb = loc.samplePhotos[0]?.previewSrc || loc.heroPhoto;
        return {
          slug: loc.slug,
          name: loc.displayName,
          region: loc.region,
          country: loc.displayCountry,
          headline: loc.displayHeadline,
          photoCount: loc.photoCount,
          heroPhoto: loc.heroPhoto,
          pinThumb,
          lat: coords.lat,
          lng: coords.lng,
          search: `${loc.displayName} ${loc.region} ${loc.displayRegion} ${loc.displayCountry} ${loc.displayHeadline} ${loc.slug}`,
          photoLocations,
        };
      }),
    )
  ).filter((item): item is NonNullable<typeof item> => item !== null);

  return { photosUi, photosBasePath, regionLabel, normalizeSearchServer, locations, enhancedLocations, initialGridPhotos, compactPhotosPayload, availableRegions, mapDestinations };
}

let pending: ReturnType<typeof build> | undefined;
export function getPhotosIndexData() {
  pending ??= build();
  return pending;
}
