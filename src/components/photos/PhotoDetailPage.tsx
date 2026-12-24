import PhotosPage from "@/components/shell/PhotosPage";
import { getPhotoLocations } from "../../lib/content";
import { optimizePhotos } from "../../lib/photo-assets";
import { resolveAssetUrl } from "../../lib/assets";
import { getLocationEditorial } from "../../data/location-stories";
import Heroicon from "../icons/Heroicon";
import PixelFlipPhoto from "../ui/PixelFlipPhoto";
import FinderFolderIcon from "./FinderFolderIcon";
import { canonicalUrl, imageGallerySchema } from "../../lib/seo";
import { formatDate } from "../../lib/i18n";
import { getUiCopy } from "../../i18n/ui";
import photoUpdates from "../../../data/photo-updates.json";
interface Props {
  location: PhotoLocationItem;
  allLocations: PhotoLocationItem[];
}
import A from "@/components/next/A";
import "./PhotoDetailPage.styles.css";
import "../../styles/photo-viewer.css";
import type { ViewerPhoto } from "../../scripts/photo-viewer";
import PhotoDetailPageScript from "./PhotoDetailPage.script";

type PhotoLocationItem = Awaited<ReturnType<typeof getPhotoLocations>>[number];

type GalleryPhoto = PhotoLocationItem["photos"][number];

export default async function PhotoDetailPage(props: Props & { children?: React.ReactNode; currentPath?: string }) {


const { location, allLocations } = props;
const photosUi = getUiCopy().photosUi;
const detailUi = photosUi.detail;
const photosBasePath = "/photos";

const editorial = getLocationEditorial(location.slug);

const updates = photoUpdates as Record<string, { updatedAt: string }>;
const realUpdatedAt = location.updatedAt || updates[location.slug]?.updatedAt;
const formattedUpdatedDate =
  realUpdatedAt && !Number.isNaN(Date.parse(realUpdatedAt))
    ? formatDate(new Date(realUpdatedAt), "short")
    : undefined;

const locationTitle = location.name || location.location;

const sourcePhotos = (location.photos as GalleryPhoto[]).map((photo, index) => ({
  ...photo,
  location: photo.location || locationTitle,
  alt: photo.alt || `${locationTitle} — ${index + 1}`,
}));

const photos = await optimizePhotos(sourcePhotos, {
  previewWidth: 1200,
  previewWidths: [320, 480, 768, 1200, 1920, 2560],
  previewSizes:
    "(max-width: 640px) calc((100vw - 40px) / 3), (max-width: 900px) calc((100vw - 80px) / 4), 200px",
});

const viewerPhotos: ViewerPhoto[] = photos.map((p, idx) => {
  const source = sourcePhotos[idx];
  const file = /([^/]+?)\.([a-z0-9]+)(?:[?#].*)?$/i.exec(source?.sourceSrc || "");
  return {
    src: p.fullSrc || p.previewSrc,
    thumb: p.previewSrc,
    alt: p.alt,
    w: p.fullWidth || p.w,
    h: p.fullHeight || p.h,
    title: source?.title,
    story: source?.story || source?.caption,
    capturedAt: source?.capturedAt,
    timeZone: source?.capturedTimeZone,
    location: source?.location,
    album: locationTitle,
    fileName: file?.[1],
    format: file?.[2]?.toUpperCase(),
    camera: source?.camera,
    lens: source?.lens,
    focalLength: source?.focalLength,
    aperture: source?.aperture,
    shutterSpeed: source?.shutterSpeed,
    iso: source?.iso,
  };
});
const viewerJson = JSON.stringify(viewerPhotos)
  .replace(/</g, "\\u003c")
  .replace(/\u2028/g, "\\u2028")
  .replace(/\u2029/g, "\\u2029");

const seoTitle = location.seoTitle
  ? `${location.seoTitle} — Phuc Loc Nguyen`
  : `${locationTitle} Travel Journal & Photography — Phuc Loc Nguyen`;

const seoDescription =
  location.seoDescription ||
  editorial?.seoDescription ||
  location.shortDescription ||
  location.introduction ||
  location.headline ||
  `First-hand photographs and travel notes from ${locationTitle} by Phuc Loc Nguyen.`;

const rawOgImage = location.seoImage || location.heroImage?.src || photos[0]?.fullSrc || photos[0]?.previewSrc;
const ogImage = rawOgImage ? resolveAssetUrl(rawOgImage) : undefined;
const ogImageAlt =
  location.heroImage?.alt ||
  photos[0]?.alt ||
  `${locationTitle} travel photograph by Phuc Loc Nguyen`;

const detailPath = `${photosBasePath}/${location.slug}`;
const pageUrl = canonicalUrl(detailPath);
const gallerySchema = imageGallerySchema({
  url: pageUrl,
  title: seoTitle,
  description: seoDescription,
  locationName: locationTitle,
  alternateNames: location.alternateNames,
  country: location.country,
  region: location.region,
  latitude: location.latitude,
  longitude: location.longitude,
  dateModified: realUpdatedAt,
  breadcrumbId: `${pageUrl}#breadcrumbs`,
  images: photos.map((p, idx) => ({
    url: p.fullSrc || p.previewSrc,
    name: sourcePhotos[idx]?.title || p.alt,
    caption: sourcePhotos[idx]?.story || sourcePhotos[idx]?.caption || p.alt,
    width: p.w,
    height: p.h,
    dateCreated: sourcePhotos[idx]?.capturedAt,
    locationName: sourcePhotos[idx]?.location || locationTitle,
  })),
});

const formattedBudget =
  location.budgetCurrency && (location.budgetMin || location.budgetMax)
    ? `${location.budgetMin ?? ""}${location.budgetMin && location.budgetMax ? "–" : ""}${location.budgetMax ?? ""} ${location.budgetCurrency}${location.budgetNote ? ` (${location.budgetNote})` : ""}`
    : location.budgetNote && !location.budgetNote.toLowerCase().startsWith("per ")
      ? location.budgetNote
      : undefined;

const hasPlanningDetails = Boolean(
  location.overview ||
    location.favoriteThings ||
    location.whatIWouldDoAgain ||
    (location.suitableFor && location.suitableFor.length > 0) ||
    (location.notFor && location.notFor.length > 0) ||
    (location.transportation && location.transportation.length > 0) ||
    (location.localTransport && location.localTransport.length > 0) ||
    (location.bestTimeOfDay && location.bestTimeOfDay.length > 0) ||
    location.weatherNote ||
    (location.travelTips && location.travelTips.length > 0) ||
    location.crowdLevel ||
    location.travelDifficulty,
);

const publishedBySlug = new Map(allLocations.map((loc) => [loc.slug, loc]));
const mapTarget = (target: PhotoLocationItem) => ({
  slug: target.slug,
  name: target.name || target.location,
  region: target.region,
  country: target.country,
  headline: target.headline,
});

const RELATED_LIMIT = 6;
const explicitRelated = (location.relatedLocations ?? [])
  .map((rel) => {
    const target = publishedBySlug.get(rel.slug);
    if (!target) return null;
    const locTarget = mapTarget(target);
    return {
      slug: target.slug,
      distance: rel.distance,
      category: rel.category,
      target: locTarget,
    };
  })
  .filter((item): item is NonNullable<typeof item> => Boolean(item))
  .slice(0, RELATED_LIMIT);

const usedRelatedSlugs = new Set([location.slug, ...explicitRelated.map((item) => item.target.slug)]);
const fallbackCandidates = [
  ...allLocations.filter(
    (other) =>
      !usedRelatedSlugs.has(other.slug) &&
      (other.region === location.region || other.country === location.country),
  ),
  ...allLocations.filter(
    (other) =>
      !usedRelatedSlugs.has(other.slug) &&
      other.region !== location.region &&
      other.country !== location.country,
  ),
];

const siblingRelated = fallbackCandidates
  .slice(0, Math.max(0, RELATED_LIMIT - explicitRelated.length))
  .map((target) => {
    const locTarget = mapTarget(target);
    return {
      slug: target.slug,
      distance: locTarget.region || locTarget.country,
      category: locTarget.headline,
      target: locTarget,
    };
  });

const relatedDestinations = [...explicitRelated, ...siblingRelated].slice(0, 6);
const fallbackIntroParts = detailUi.fallbackIntro(
  photos.length,
  locationTitle,
  location.country || "Vietnam",
  allLocations.length,
);
const wouldReturnDisplay = location.wouldReturn
  ? detailUi.wouldReturnLabels[location.wouldReturn.toLowerCase()] ?? location.wouldReturn
  : undefined;

  return (
    <><PhotosPage title={seoTitle} pageTitle={locationTitle} description={seoDescription} ogImage={ogImage} ogImageAlt={ogImageAlt} ogType="article" dateModified={realUpdatedAt} breadcrumbs={[
    { label: detailUi.breadcrumbPhotos, href: photosBasePath },
    { label: locationTitle },
  ]} maxWidthVariant="default" currentPath={detailPath} schema={gallerySchema}>
  
  <header className="page-header photo-introduction" data-scope-rtn5n72f="">
    <div style={{"marginBottom":"4px"} as React.CSSProperties} data-scope-rtn5n72f="">
      <h1 className="page-title" style={{"margin":"0"} as React.CSSProperties} data-scope-rtn5n72f=""><span data-motion-share={`album-${location.slug}`} data-scope-rtn5n72f="">{locationTitle}</span></h1>
    </div>

    <p className="page-lead" style={{"marginBottom":"var(--space-2)"} as React.CSSProperties} data-scope-rtn5n72f="">{location.headline}</p>
    <div className="photo-meta-row" data-scope-rtn5n72f="">
      <p className="photo-meta-line" data-scope-rtn5n72f="">
        {[
          location.region && location.country && location.region !== location.country
            ? `${location.region}, ${location.country}`
            : location.region || location.country,
          location.bestMonths && detailUi.visited(location.bestMonths),
          photosUi.photoCount(photos.length),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <button type="button" id="photo-grid-toggle" className="photo-grid-toggle" aria-pressed="true" aria-label={detailUi.gridToggle} title={detailUi.gridToggle} data-scope-rtn5n72f="">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" data-scope-rtn5n72f="">
          <rect x="2.25" y="4.75" width="11.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" data-scope-rtn5n72f="" />
          <path d="M5.5 0.75h5L8 3.25 5.5 0.75ZM5.5 15.25h5L8 12.75l-2.5 2.5Z" fill="currentColor" data-scope-rtn5n72f="" />
        </svg>
      </button>
    </div>
  </header>

  
  <section className="page-section" aria-label="Photo stream" data-scope-rtn5n72f="">
    <script id="photo-viewer-data" type="application/json" dangerouslySetInnerHTML={{ __html: viewerJson }} />
    <div id="photo-stream-gallery" className="dash-gallery photo-stream-gallery" data-scope-rtn5n72f="">
      {photos.map((p, index) => (
        <div key={index} className="photo-stream-cell" data-orientation={p.h > p.w ? "portrait" : "landscape"} style={{ "--ar": `${p.w} / ${p.h}` } as React.CSSProperties} data-scope-rtn5n72f="">
          <PixelFlipPhoto id={`photo-${location.slug}-${index + 1}`} imageUrl={p.previewSrc} srcset={p.previewSrcSet} avifSrcSet={p.avifSrcSet} sizes={p.previewSizes} alt={p.alt} width={p.w} height={p.h} eager={index < 10} photoNumber={index + 1} />
        </div>
      ))}
    </div>
  </section>

  
  {(hasPlanningDetails || editorial) && (
    <section className="page-section page-section--divided editorial-section" aria-label="Field notes" data-scope-rtn5n72f="">
      {location.overview && (
        <div className="editorial-prose" data-scope-rtn5n72f="">
          {location.overview.split(/\n{2,}/).map((para: string, __key: number) => (
            <p key={__key} data-scope-rtn5n72f="">{para.trim()}</p>
          ))}
        </div>
      )}

      {(location.favoriteThings || location.whatIWouldDoAgain) && (
        <dl className="field-notes-list" data-scope-rtn5n72f="">
          {location.favoriteThings && (
            <div data-scope-rtn5n72f="">
              <dt data-scope-rtn5n72f="">{detailUi.favoriteDetails}</dt>
              <dd data-scope-rtn5n72f="">{location.favoriteThings}</dd>
            </div>
          )}
          {location.whatIWouldDoAgain && (
            <div data-scope-rtn5n72f="">
              <dt data-scope-rtn5n72f="">{detailUi.whatIWouldDoAgain}</dt>
              <dd data-scope-rtn5n72f="">{location.whatIWouldDoAgain}</dd>
            </div>
          )}
        </dl>
      )}

      {editorial && (
        <details className="editorial-story" data-scope-rtn5n72f="">
          <summary className="editorial-story-summary" data-scope-rtn5n72f="">
            <span className="editorial-kicker" data-scope-rtn5n72f="">{detailUi.journalKicker}</span>
            <span id="heading-story" className="editorial-story-title" data-scope-rtn5n72f="">{editorial.subtitle}</span>
          </summary>
          <div className="editorial-prose" data-scope-rtn5n72f="">
            {editorial.story.split("\n\n").map((para, __key: number) => (
              <p key={__key} data-scope-rtn5n72f="">{para}</p>
            ))}
          </div>
        </details>
      )}
    </section>
  )}

  
  {relatedDestinations.length > 0 && (
    <section className="page-section page-section--divided" aria-labelledby="heading-related-destinations" data-scope-rtn5n72f="">
      <div style={{"display":"flex","alignItems":"baseline","justifyContent":"space-between","gap":"12px","marginBottom":"var(--space-4)"} as React.CSSProperties} data-scope-rtn5n72f="">
        <h2 id="heading-related-destinations" className="section-title" style={{"margin":"0"} as React.CSSProperties} data-scope-rtn5n72f="">
          {detailUi.relatedHeading}
        </h2>
        <A href={photosBasePath} className="dash-link" style={{"fontSize":"var(--text-body-sm)"} as React.CSSProperties} data-scope-rtn5n72f="">
          {detailUi.allGalleries(allLocations.length)}
        </A>
      </div>
      <div className="related-destinations-grid" data-scope-rtn5n72f="">
        {relatedDestinations.map(({ target }, __key: number) => (
          <A key={__key} href={`${photosBasePath}/${target.slug}`} className="related-destination-card" data-scope-rtn5n72f="">
            <FinderFolderIcon className="related-destination-icon" />
            <span className="related-destination-name" data-motion-share={`album-${target.slug}`} data-scope-rtn5n72f="">
              {target.name}
            </span>
          </A>
        ))}
      </div>
    </section>
  )}
</PhotosPage><PhotoDetailPageScript /></>
  );
}
