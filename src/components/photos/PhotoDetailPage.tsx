import PhotosPage from "@/components/shell/PhotosPage";
import { getPhotoLocations } from "../../lib/content";
import { optimizePhotos } from "../../lib/photo-assets";
import { resolveAssetUrl } from "../../lib/assets";
import { getLocationEditorial } from "../../data/location-stories";
import { Camera, PhosphorIcon } from "../icons/phosphor";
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
  previewWidth: 960,
  previewWidths: [320, 360, 480, 640, 720, 960, 1280],
  previewSizes:
    "(max-width: 640px) calc(100vw - 32px), (max-width: 768px) calc((100vw - 48px) / 2), (max-width: 1023px) calc((100vw - 64px) / 2), (max-width: 1279px) calc((94vw - 334px) / 2), (max-width: 1376px) calc((94vw - 350px) / 2), 472px",
});

const seoTitle = location.seoTitle
  ? `${location.seoTitle} — Phuc Loc Nguyen`
  : `${locationTitle} — Travel Journal & Photography | Phuc Loc Nguyen`;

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

    {location.introduction && (
      <p style={{"fontSize":"var(--text-body-sm)","lineHeight":"var(--leading-body)","color":"var(--dash-text)","margin":"0 0 var(--space-4)"} as React.CSSProperties} data-scope-rtn5n72f="">
        {location.introduction}
      </p>
    )}

    
    <div className="photo-props-grid" data-scope-rtn5n72f="">
      {(location.region || location.country) && (
        <div data-scope-rtn5n72f="">
          <span style={{"color":"var(--dash-muted)","display":"block","marginBottom":"2px"} as React.CSSProperties} data-scope-rtn5n72f="">{detailUi.region}</span>
          <span style={{"fontWeight":"500","color":"var(--dash-text)"} as React.CSSProperties} data-scope-rtn5n72f="">
            {location.region && location.country && location.region !== location.country
              ? `${location.region}, ${location.country}`
              : location.region || location.country}
          </span>
        </div>
      )}
      {location.bestMonths && (
        <div data-scope-rtn5n72f="">
          <span style={{"color":"var(--dash-muted)","display":"block","marginBottom":"2px"} as React.CSSProperties} data-scope-rtn5n72f="">{detailUi.bestSeason}</span>
          <span style={{"fontWeight":"500","color":"var(--dash-text)"} as React.CSSProperties} data-scope-rtn5n72f="">{location.bestMonths}</span>
        </div>
      )}
      <div data-scope-rtn5n72f="">
        <span style={{"color":"var(--dash-muted)","display":"block","marginBottom":"2px"} as React.CSSProperties} data-scope-rtn5n72f="">{detailUi.gallery}</span>
        <span style={{"color":"var(--dash-text)"} as React.CSSProperties} data-scope-rtn5n72f="">{photosUi.photoCount(photos.length)}</span>
      </div>
    </div>
  </header>

  
  <section className="page-section" aria-label="Photo stream" data-scope-rtn5n72f="">
    <div id="photo-stream-gallery" className="dash-gallery photo-stream-gallery" data-scope-rtn5n72f="">
      {photos.map((p, index) => (
        <PixelFlipPhoto key={index} id={`photo-${location.slug}-${index + 1}`} imageUrl={p.previewSrc} srcset={p.previewSrcSet} avifSrcSet={p.avifSrcSet} sizes={p.previewSizes} alt={p.alt} width={p.w} height={p.h} eager={index < 4} photoNumber={index + 1} />
      ))}
    </div>
  </section>

  
  {hasPlanningDetails && (
    <section className="page-section page-section--divided editorial-section" aria-labelledby="heading-field-notes" data-scope-rtn5n72f="">
      <div className="editorial-label-row" data-scope-rtn5n72f="">
        <span className="editorial-kicker" data-scope-rtn5n72f="">{detailUi.fieldNotesKicker}</span>
      </div>
      <h2 id="heading-field-notes" className="section-title" style={{"margin":"0"} as React.CSSProperties} data-scope-rtn5n72f="">
        {detailUi.fieldNotesHeading(locationTitle)}
      </h2>

      {location.overview && (
        <div className="editorial-prose" data-scope-rtn5n72f="">
          {location.overview.split(/\n{2,}/).map((para: string, __key: number) => (
            <p key={__key} data-scope-rtn5n72f="">{para.trim()}</p>
          ))}
        </div>
      )}

      {(location.favoriteThings || location.whatIWouldDoAgain) && (
        <div className="editorial-columns-grid" data-scope-rtn5n72f="">
          {location.favoriteThings && (
            <div className="editorial-col" data-scope-rtn5n72f="">
              <h3 className="item-title editorial-col-title" data-scope-rtn5n72f="">{detailUi.favoriteDetails}</h3>
              <p className="field-note-text" data-scope-rtn5n72f="">{location.favoriteThings}</p>
            </div>
          )}
          {location.whatIWouldDoAgain && (
            <div className="editorial-col" data-scope-rtn5n72f="">
              <h3 className="item-title editorial-col-title" data-scope-rtn5n72f="">{detailUi.whatIWouldDoAgain}</h3>
              <p className="field-note-text" data-scope-rtn5n72f="">{location.whatIWouldDoAgain}</p>
            </div>
          )}
        </div>
      )}

      <div className="editorial-columns-grid" data-scope-rtn5n72f="">
        {((location.suitableFor && location.suitableFor.length > 0) ||
          (location.notFor && location.notFor.length > 0)) && (
          <div className="editorial-col" data-scope-rtn5n72f="">
            <h3 className="item-title editorial-col-title" data-scope-rtn5n72f="">{detailUi.whoItSuits}</h3>
            {location.suitableFor && location.suitableFor.length > 0 && (
              <div className="field-tags-row" aria-label={detailUi.whoItSuits} data-scope-rtn5n72f="">
                {location.suitableFor.map((tag: string, __key: number) => (
                  <span key={__key} className="dash-tag" data-scope-rtn5n72f="">{tag}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {((location.travelTips && location.travelTips.length > 0) ||
          location.weatherNote ||
          (location.transportation && location.transportation.length > 0) ||
          (location.localTransport && location.localTransport.length > 0) ||
          location.crowdLevel ||
          location.travelDifficulty) && (
          <div className="editorial-col" data-scope-rtn5n72f="">
            <h3 className="item-title editorial-col-title" data-scope-rtn5n72f="">{detailUi.practicalLogistics}</h3>
            <ul className="editorial-list" data-scope-rtn5n72f="">
              {location.transportation && location.transportation.length > 0 && (
                <li data-scope-rtn5n72f="">
                  <span className="dash-bullet" aria-hidden="true" data-scope-rtn5n72f="" />
                  <span data-scope-rtn5n72f=""><strong data-scope-rtn5n72f="">{detailUi.gettingThere}</strong> {location.transportation.join(", ")}</span>
                </li>
              )}
              {location.localTransport && location.localTransport.length > 0 && (
                <li data-scope-rtn5n72f="">
                  <span className="dash-bullet" aria-hidden="true" data-scope-rtn5n72f="" />
                  <span data-scope-rtn5n72f=""><strong data-scope-rtn5n72f="">{detailUi.gettingAround}</strong> {location.localTransport.join(", ")}</span>
                </li>
              )}
              {location.bestTimeOfDay && location.bestTimeOfDay.length > 0 && (
                <li data-scope-rtn5n72f="">
                  <span className="dash-bullet" aria-hidden="true" data-scope-rtn5n72f="" />
                  <span data-scope-rtn5n72f=""><strong data-scope-rtn5n72f="">{detailUi.bestLightTiming}</strong> {location.bestTimeOfDay.join(", ")}</span>
                </li>
              )}
              {location.travelTips && location.travelTips.map((tip: string, __key: number) => (
                <li key={__key} data-scope-rtn5n72f="">
                  <span className="dash-bullet" aria-hidden="true" data-scope-rtn5n72f="" />
                  <span data-scope-rtn5n72f="">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )}

  
  {editorial && (
    <section className="page-section page-section--divided editorial-section" aria-labelledby="heading-story" data-scope-rtn5n72f="">
      
      <article className="editorial-story-block" data-scope-rtn5n72f="">
        <div className="editorial-label-row" data-scope-rtn5n72f="">
          <span className="editorial-kicker" data-scope-rtn5n72f="">{detailUi.journalKicker}</span>
        </div>
        <h2 id="heading-story" className="section-title editorial-story-heading" data-scope-rtn5n72f="">
          {editorial.subtitle}
        </h2>
        <div className="editorial-prose" data-scope-rtn5n72f="">
          {editorial.story.split("\n\n").map((para, __key: number) => (
            <p key={__key} data-scope-rtn5n72f="">{para}</p>
          ))}
        </div>
      </article>

      
      

      
      <div className="editorial-columns-grid" data-scope-rtn5n72f="">
        {editorial.highlights && editorial.highlights.length > 0 && (
          <div className="editorial-col" data-scope-rtn5n72f="">
            <h3 className="item-title editorial-col-title" data-scope-rtn5n72f="">
              <PhosphorIcon name="compass" size={16} weight="light" className="editorial-col-icon" aria-hidden="true" />
              <span data-scope-rtn5n72f="">{detailUi.highlightsHeading}</span>
            </h3>
            <ul className="editorial-list" data-scope-rtn5n72f="">
              {editorial.highlights.map((item, __key: number) => (
                <li key={__key} data-scope-rtn5n72f="">
                  <span className="dash-bullet" aria-hidden="true" data-scope-rtn5n72f="" />
                  <span data-scope-rtn5n72f="">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {editorial.photographyTips && editorial.photographyTips.length > 0 && (
          <div className="editorial-col" data-scope-rtn5n72f="">
            <h3 className="item-title editorial-col-title" data-scope-rtn5n72f="">
              <Camera size={16} weight="light" className="editorial-col-icon" aria-hidden="true" />
              <span data-scope-rtn5n72f="">{detailUi.photoTipsHeading}</span>
            </h3>
            <ul className="editorial-list" data-scope-rtn5n72f="">
              {editorial.photographyTips.map((tip, __key: number) => (
                <li key={__key} data-scope-rtn5n72f="">
                  <span className="dash-bullet" aria-hidden="true" data-scope-rtn5n72f="" />
                  <span data-scope-rtn5n72f="">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      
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
